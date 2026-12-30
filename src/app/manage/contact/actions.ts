"use server";

import { revalidatePath, updateTag } from "next/cache";
import { openedRevision } from "@/lib/manage-revision";
import { requireAuth } from "@/lib/manage-auth";
import { getWriteClient } from "@/sanity/lib/writeClient";
import { labelsEulReul } from "@/lib/josa";
import { HOME_INTRO_SLOTS } from "@/lib/home-intro-images";
import { formPayloadError } from "@/lib/manage-form-payload";
import { hasManageImageFile, uploadImageIfPresent } from "@/lib/manage-upload";
import { managedSaveFailure, saveManagedSingleton } from "@/lib/manage-target";
import { externalHttpUrl } from "@/lib/content-urls";
import { SITE_SETTINGS_LINK_HOSTS, siteSettingsLinkUrl, siteSettingsPhone, type SiteSettingsLinkKey } from "@/lib/site-settings";
import { reportError } from "@/lib/error-reporting";
import { manageScalarIssue } from "@/lib/manage-scalar-input";

export type FieldError = { id: string; label: string };
export type SaveResult = { ok: true; updatedFrom?: string } | { ok: false; error: string; fields?: FieldError[]; committed?: true };

type Rule = { id: string; label: string; kind: "text" | "phone"; max: number } | { id: SiteSettingsLinkKey; label: string; kind: "url"; max: number };

// 모든 항목은 필수 — 비워두면 화면이 예전 기본값으로 돌아가 혼동되므로 비우지 못하게 한다.
const RULES: Rule[] = [
    { id: "phone", label: "전화번호", kind: "phone", max: 30 },
    { id: "addressKo", label: "한글 주소", kind: "text", max: 200 },
    { id: "addressEn", label: "영문 주소", kind: "text", max: 300 },
    { id: "mapQuery", label: "지도 검색어", kind: "text", max: 200 },
    { id: "naverMapPlaceUrl", label: "네이버 지도 장소 주소", kind: "url", max: 1000 },
    { id: "naverReservationUrl", label: "네이버 예약 주소", kind: "url", max: 1000 },
    { id: "instagramUrl", label: "인스타그램 주소", kind: "url", max: 500 },
    { id: "blogUrl", label: "블로그 주소", kind: "url", max: 500 },
    { id: "homeHeadline", label: "홈페이지 소개 제목", kind: "text", max: 100 },
    { id: "homeIntro", label: "홈페이지 소개 본문", kind: "text", max: 2000 },
];

export async function saveSettings(_prev: SaveResult | null, formData: FormData): Promise<SaveResult> {
    let photo: FieldError | undefined;
    try {
        await requireAuth();
        const inputIssue = manageScalarIssue(formData, "settings");
        if (inputIssue) return { ok: false, ...inputIssue };
        const client = getWriteClient();

        const values: Record<string, string> = {};
        const missing: FieldError[] = [];
        for (const r of RULES) {
            const v = String(formData.get(r.id) ?? "").replace(/\r\n/g, "\n").trim();
            if (!v) missing.push({ id: r.id, label: r.label });
            values[r.id] = v;
        }
        if (missing.length > 0) {
            return { ok: false, error: `${labelsEulReul(missing)} 입력해 주세요.`, fields: missing };
        }

        for (const r of RULES) {
            const v = values[r.id];
            const bad = (msg: string): SaveResult => ({ ok: false, error: `${r.label}: ${msg}`, fields: [{ id: r.id, label: r.label }] });
            if (v.length > r.max) return bad(`너무 길어요. (${r.max}자 이내)`);
            // 지도 iframe 같은 코드는 받지 않는다
            if (/[<>]/.test(v)) return bad("글자와 주소만 입력해 주세요. < > 기호가 들어 있으면 저장되지 않아요.");
            if (r.kind === "phone" && !siteSettingsPhone(v)) return bad("숫자를 포함한 전화번호를 입력해 주세요. 줄바꿈은 쓸 수 없어요. (예: 0507-1331-7285)");
            if (r.kind === "url") {
                if (!externalHttpUrl(v)) {
                    return bad("올바른 주소가 아니에요. 브라우저 주소창의 주소를 복사해 붙여넣어 주세요.");
                }
                const u = new URL(v);
                if (u.protocol !== "https:") return bad("안전한 주소(https://…)만 쓸 수 있어요.");
                if (!siteSettingsLinkUrl(r.id, v)) return bad(`${SITE_SETTINGS_LINK_HOSTS[r.id].join(" 또는 ")} 주소만 쓸 수 있어요.`);
            }
        }

        const opened = openedRevision(formData, "siteSettings");
        if (typeof opened !== "string") return opened;
        const changes = new Map<string, File | null>();
        for (const { key, label } of HOME_INTRO_SLOTS) {
            const id = `homeIntroImage_${key}`;
            const modes = formData.getAll(`homeIntroMode_${key}`);
            const files = formData.getAll(id);
            const mode = modes[0] ?? "keep";
            photo = { id, label };
            if (modes.length > 1 || files.length > 1 || typeof mode !== "string" || !["keep", "default", "new"].includes(mode)) {
                return { ok: false, error: "사진 선택을 확인하지 못했어요. 사진을 다시 골라 주세요.", fields: [photo] };
            }
            if (mode === "new") {
                if (!hasManageImageFile(files[0])) return { ok: false, error: "교체할 사진을 골라 주세요.", fields: [photo] };
                changes.set(key, files[0] as File);
            } else if (mode === "default") changes.set(key, null);
        }
        photo = undefined;
        const sizeError = formPayloadError(formData);
        if (sizeError) {
            const fields = HOME_INTRO_SLOTS.filter(({ key }) => changes.get(key)).map(({ key, label }) => ({ id: `homeIntroImage_${key}`, label }));
            return { ok: false, error: sizeError, fields };
        }
        // saveManagedSingleton이 문서 종류와 열었을 때의 버전을 확인한 뒤에만 업로드한다.
        return await saveManagedSingleton(client, "siteSettings", opened, async (existing) => {
            if (!changes.size) return values;
            const original = existing?.homeIntroImages;
            if (original != null && (typeof original !== "object" || Array.isArray(original))) {
                throw new Error("소개 사진 원본을 읽지 못했어요. 관리자에게 확인을 요청해 주세요.");
            }
            const images: Record<string, unknown> = { _type: "homeIntroImages", ...original };
            for (const { key, label } of HOME_INTRO_SLOTS) {
                const file = changes.get(key);
                if (file === undefined) continue;
                if (file === null) delete images[key];
                else {
                    photo = { id: `homeIntroImage_${key}`, label };
                    images[key] = await uploadImageIfPresent(client, file);
                    photo = undefined;
                }
            }
            return { ...values, homeIntroImages: images };
        }, undefined, () => {
            updateTag("siteSettings");
            revalidatePath("/", "layout");
        });
    } catch (err) {
        reportError("saveSettings", err);
        return { ...managedSaveFailure(err), ...(photo ? { fields: [photo] } : {}) };
    }
}
