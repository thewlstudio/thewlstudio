import "server-only";
import type { getWriteClient } from "@/sanity/lib/writeClient";
import { EMPTY_MANAGE_IMAGE, manageImageSizeError, MAX_MANAGE_IMAGE_BYTES } from "./manage-image-policy";
import { formPayloadError } from "./manage-form-payload";

function imageFile(value: unknown): File | null {
    if (value === null || value === undefined) return null;
    if (!(value instanceof File)) throw new Error("사진 파일을 확인하지 못했어요. 다시 선택해 주세요.");
    // 미선택 file input은 내용이 빈 File이다. 이름은 브라우저에서는 ""이지만, Next 서버 액션의
    // 멀티파트 해석기는 `new File([], undefined)`로 만들어 "undefined"가 된다. 둘 다 "선택 안 함"이다.
    // 선택한 빈 파일은 이름이 있으므로 오류로 처리한다.
    if (value.size === 0 && (value.name === "" || value.name === "undefined")) return null;
    if (value.size === 0) throw new Error(EMPTY_MANAGE_IMAGE);
    if (!value.type.startsWith("image/")) throw new Error("이미지 파일만 올릴 수 있어요. 사진을 다시 골라 주세요.");
    if (value.size > MAX_MANAGE_IMAGE_BYTES) throw new Error(manageImageSizeError(value.size));
    return value;
}

/** 바이트를 읽지 않고 명시적인 새 파일 선택 여부만 확인한다. */
export function hasManageImageFile(value: unknown): boolean {
    return imageFile(value) !== null;
}

/** 인증 이후·업로드 이전에 전체 요청과 모든 이미지 입력을 검사한다. 바이트를 읽지는 않는다. */
export function validateManageUploadForm(data: FormData): void {
    const error = formPayloadError(data);
    if (error) throw new Error(error);
    const seen = new Set<string>();
    for (const [name, value] of data) {
        if (["imageFile", "bgImageFile", "modalImageFile"].includes(name) ||
            ["linkIconFile_", "blockImage_", "spaceImage_"].some((prefix) => name.startsWith(prefix))) {
            if (seen.has(name)) throw new Error("사진 입력이 중복되어 저장하지 않았어요. 입력 내용을 따로 보관한 뒤 파일을 다시 선택해 주세요.");
            seen.add(name);
            imageFile(value);
        }
    }
}

// 확장자에서 추정한 MIME이 실제 사진과 다를 수 있다. 바이트로만 형식을 확인한다.
// 오디오 파일은 Sanity Studio에서 관리한다. 전체 이미지 디코딩은 Sanity가 담당한다.
function hasImageSignature(bytes: Buffer): boolean {
    const starts = (hex: string) => bytes.subarray(0, hex.length / 2).equals(Buffer.from(hex, "hex"));
    if (starts("ffd8ff") || starts("89504e470d0a1a0a")) return true; // JPEG, PNG/APNG
    if (/^GIF8[79]a/.test(bytes.toString("latin1", 0, 6))) return true;
    if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return true;
    if (starts("49492a00") || starts("4d4d002a") || starts("49492b00") || starts("4d4d002b")) return true; // TIFF
    if (starts("424d") || starts("00000100")) return true; // BMP, ICO
    if (starts("ff0a") || starts("0000000c4a584c200d0a870a")) return true; // JPEG XL

    // AVIF·HEIF·HEIC의 주 브랜드와 호환 브랜드만 확인한다. 일반 동영상의 ftyp은 제외한다.
    if (bytes.length >= 16 && bytes.toString("latin1", 4, 8) === "ftyp") {
        const end = bytes.readUInt32BE(0);
        if (end < 16 || end > bytes.length || end % 4 !== 0) return false;
        for (let offset = 8; offset < end; offset += 4) {
            if (offset === 12) continue; // minor_version
            const brand = bytes.toString("latin1", offset, offset + 4);
            if (/^(avif|avis|heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1)$/.test(brand)) return true;
        }
        return false;
    }

    // XML 선언·주석·DOCTYPE 뒤 첫 루트가 svg여야 한다.
    const encoding = starts("fffe") ? "utf-16le" : starts("feff") ? "utf-16be" : "utf-8";
    let text = new TextDecoder(encoding).decode(bytes).trimStart();
    while (text.startsWith("<?") || text.startsWith("<!--") || text.startsWith("<!DOCTYPE svg")) {
        const close = text.startsWith("<?") ? "?>" : text.startsWith("<!--") ? "-->" : ">";
        const end = text.indexOf(close);
        if (end < 0) return false;
        text = text.slice(end + close.length).trimStart();
    }
    return /^<svg(?=[\s/>])/.test(text);
}

/** 업로드된 이미지가 있으면 Sanity 에셋으로 올리고 image 참조 객체를 돌려준다 (없으면 null) */
export async function uploadImageIfPresent(
    client: ReturnType<typeof getWriteClient>,
    value: unknown,
) {
    const file = imageFile(value);
    if (!file) return null;
    let asset: { _id: string };
    try {
        const bytes = Buffer.from(await file.arrayBuffer());
        if (!hasImageSignature(bytes)) throw new Error("Invalid image signature");
        asset = await client.assets.upload("image", bytes, { filename: file.name });
        if (!asset || typeof asset._id !== "string" || !/^image-[A-Za-z0-9][A-Za-z0-9-]*$/.test(asset._id)) throw new Error("Invalid image upload response");
    } catch (error) {
        // 파일·요청 헤더·API 오류 원문은 운영자 화면이나 로그에 그대로 남기지 않는다.
        const statusCode = error && typeof error === "object" && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : undefined;
        console.error("[manage-upload] image upload failed", { statusCode });
        throw new Error("사진을 올리지 못했어요. 파일 형식과 연결 상태를 확인한 뒤 다시 시도해 주세요.");
    }
    return {
        _type: "image" as const,
        asset: { _type: "reference" as const, _ref: asset._id },
    };
}
