"use server";

import { randomUUID } from "crypto";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { commitRevisionPatch, openedRevision, revisionConflict } from "@/lib/manage-revision";
import { requireAuth } from "@/lib/manage-auth";
import { getWriteClient } from "@/sanity/lib/writeClient";
import { labelsEulReul } from "@/lib/josa";
import { applyOrder, moveOrder, type OrderRow } from "@/lib/manage-reorder";
import { CONTENT_ORDER } from "@/lib/content-order";
import { managedSaveFailure, managedWriteError, requireManagedDocument, requireManagedTrashDocument } from "@/lib/manage-target";
import { isManagedDocumentId } from "@/lib/manage-document-id";
import { externalHttpUrl } from "@/lib/content-urls";
import { uploadImageIfPresent, validateManageUploadForm } from "@/lib/manage-upload";
import { reportError } from "@/lib/error-reporting";
import { manageScalarIssue, instructorPositionIssue } from "@/lib/manage-scalar-input";
import { nextManagedOrder } from "@/lib/manage-create-preflight";
import { createManagedDocument, CREATED_REFRESH_FAILED, UNKNOWN_CREATE_RESULT } from "@/lib/manage-create-result";
import { commitManagedPatch } from "@/lib/manage-patch-result";

/** 오류가 난 필드의 DOM id와 사람이 읽을 이름 — 상단 오류 요약에서 해당 칸으로 이동할 때 쓴다 */
export type FieldError = { id: string; label: string };
export type SaveResult = { ok: true; updatedFrom?: string } | { ok: false; error: string; fields?: FieldError[]; committed?: true };
export type DuplicateResult = { ok: true; newId: string } | { ok: false; error: string };

/** 여러 줄 텍스트 → 문자열 배열 (빈 줄 제거) */
function linesToArray(value: string): string[] {
    return value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
}

/**
 * 스키마상 필수인 `id` slug를 새로 만든다. 프론트엔드는 이 필드를 렌더링에
 * 쓰지 않지만(_id만 사용), Studio에서 필수값 누락 경고가 뜨지 않도록 하고
 * 복제 시 원본과 slug가 겹치지 않도록 항상 고유하게 생성한다.
 */
function generateInstructorSlug(instructorName: string): string {
    const base =
        instructorName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-+|-+$)/g, "") || "instructor";
    return `${base}-${randomUUID().slice(0, 8)}`;
}

/** 텍스트류 공통 필드를 파싱하고 필수값을 검증한다 (생성/수정 공용) */
function parseAndValidateFields(
    formData: FormData,
): { fields: Record<string, unknown> } | { error: string; missingFields: FieldError[] } {
    const instructorName = String(formData.get("instructorName") ?? "").trim();
    const category = String(formData.get("category") ?? "").trim();
    const subtitle = String(formData.get("subtitle") ?? "").trim();
    const lessonInfo = String(formData.get("lessonInfo") ?? "").trim();
    for (const [id, label] of [["about", "레슨 소개"], ["process", "커리큘럼"]] as const) {
        const values = formData.getAll(id);
        if (values.length > 1 || values.some((value) => typeof value !== "string")) return {
            error: `${label}: 입력 형식을 읽지 못해 저장하지 않았어요. 입력 내용을 따로 보관한 뒤 새로고침해 주세요.`,
            missingFields: [{ id, label }],
        };
    }
    const about = linesToArray((formData.get("about") as string | null) ?? "");
    const process = linesToArray((formData.get("process") as string | null) ?? "");

    const missing: FieldError[] = [];
    if (!instructorName) missing.push({ id: "instructorName", label: "강사 이름" });
    if (!category) missing.push({ id: "category", label: "클래스 이름" });
    if (!subtitle) missing.push({ id: "subtitle", label: "한 줄 소개" });
    if (about.length === 0) missing.push({ id: "about", label: "레슨 소개" });
    if (process.length === 0) missing.push({ id: "process", label: "커리큘럼" });
    if (missing.length > 0) {
        return {
            error: `${labelsEulReul(missing)} 입력해 주세요.`,
            missingFields: missing,
        };
    }

    const isActive = String(formData.get("isActive") ?? "true") === "true";
    const portfolioUrl = String(formData.get("portfolioUrl") ?? "").trim();
    if (portfolioUrl && !externalHttpUrl(portfolioUrl)) return {
        error: "포트폴리오 주소가 올바르지 않아요. http:// 또는 https://로 시작하는 주소를 입력해 주세요.",
        missingFields: [{ id: "portfolioUrl", label: "포트폴리오 주소" }],
    };

    return {
        fields: {
            isActive,
            instructorName,
            category,
            subtitle,
            lessonInfo: lessonInfo || undefined,
            about,
            process,
            // order는 여기서 다루지 않는다 — 목록 페이지의 위/아래 버튼(moveInstructorOrder)
            // 으로만 바뀌며, 저장/생성 폼에서는 손대지 않는다 (중복 순서 값 방지).
            imagePosition: String(formData.get("imagePosition") ?? "object-top"),
            portfolioUrl: portfolioUrl || undefined,
            portfolioText: String(formData.get("portfolioText") ?? "").trim() || undefined,
            portfolioBtn: String(formData.get("portfolioBtn") ?? "").trim() || "작업물 보기",
        },
    };
}

export async function saveInstructor(
    _prevState: SaveResult | null,
    formData: FormData,
): Promise<SaveResult> {
    try {
        await requireAuth();
        validateManageUploadForm(formData);
        const inputIssue = manageScalarIssue(formData, "instructor");
        if (inputIssue) return { ok: false, ...inputIssue };
        const client = getWriteClient();

        const documentId = String(formData.get("documentId") ?? "").trim();
        if (!documentId) {
            return { ok: false, error: "수정할 강사를 찾지 못했어요. 목록에서 다시 골라 주세요." };
        }

        const parsed = parseAndValidateFields(formData);
        if ("error" in parsed) return { ok: false, error: parsed.error, fields: parsed.missingFields };
        const opened = openedRevision(formData, "instructor");
        if (typeof opened !== "string") return opened;
        const current = await requireManagedDocument(client, documentId, "instructor");
        if (opened !== current._rev) return revisionConflict;
        const positionIssue = instructorPositionIssue(formData, current.imagePosition);
        if (positionIssue) return { ok: false, ...positionIssue };
        for (const [id, label] of [["about", "레슨 소개"], ["process", "커리큘럼"]] as const) {
            const source = current[id];
            if (source != null && (!Array.isArray(source) || Array.from(source).some((value) => typeof value !== "string"))) return {
                ok: false,
                error: `${label}: 원본 형식을 읽지 못해 저장하지 않았어요. 입력을 따로 보관한 뒤 /admin에서 확인해 주세요.`,
                fields: [{ id, label }],
            };
        }

        const patch: Record<string, unknown> = { ...parsed.fields };
        for (const field of ["isActive", "imagePosition", "portfolioUrl", "portfolioText", "portfolioBtn", "lessonInfo"]) {
            if (!formData.has(field)) delete patch[field];
        }

        // 사진은 새로 올린 경우에만 교체한다 (비워두면 기존 사진 유지)
        const imageFields: Array<["image" | "modalImage" | "bgImage", string]> = [
            ["image", "imageFile"],
            ["modalImage", "modalImageFile"],
            ["bgImage", "bgImageFile"],
        ];
        for (const [field, formKey] of imageFields) {
            const uploaded = await uploadImageIfPresent(client, formData.get(formKey));
            if (uploaded) patch[field] = uploaded;
        }

        // portfolioUrl/portfolioText처럼 선택 항목을 비워서 undefined가 된 필드는
        // set()에 그대로 넘기면 직렬화 과정에서 통째로 빠져 기존 값이 안 지워진다.
        // Sanity에서 필드를 실제로 지우려면 unset()을 따로 호출해야 한다.
        const unsetFields = Object.keys(patch).filter((key) => patch[key] === undefined);
        for (const key of unsetFields) delete patch[key];

        let mutation = client.patch(documentId).ifRevisionId(current._rev).set(patch);
        if (unsetFields.length > 0) mutation = mutation.unset(unsetFields);
        return await commitRevisionPatch(() => mutation.commit(), current, () => {
            updateTag("instructor");
            revalidatePath("/class");
            revalidatePath("/manage/instructors");
        });
    } catch (err) {
        reportError("saveInstructor", err);
        return managedSaveFailure(err);
    }
}

/**
 * 새 강사 생성. 폼 액션(<form action={...}>)으로만 호출된다는 전제 하에
 * 성공 시 redirect()를 던진다 — 이 패턴은 try/catch 바깥에서만 안전하다.
 */
export async function createInstructor(
    _prevState: SaveResult | null,
    formData: FormData,
): Promise<SaveResult> {
    let documentId: string;
    try {
        await requireAuth();
        validateManageUploadForm(formData);
        const inputIssue = manageScalarIssue(formData, "instructor") ?? instructorPositionIssue(formData);
        if (inputIssue) return { ok: false, ...inputIssue };
        const client = getWriteClient();

        const parsed = parseAndValidateFields(formData);
        if ("error" in parsed) return { ok: false, error: parsed.error, fields: parsed.missingFields };

        const imageFile = formData.get("imageFile") as File | null;
        const bgImageFile = formData.get("bgImageFile") as File | null;
        const modalImageFile = formData.get("modalImageFile") as File | null;

        // 목록 사진만 필수다. 이전 디자인의 배경 사진은 선택한 경우에만 저장한다.
        const missingImages: FieldError[] = [];
        if (!imageFile || imageFile.size === 0) missingImages.push({ id: "imageFile", label: "목록에 보이는 사진" });
        if (missingImages.length > 0) {
            return {
                ok: false,
                error: `${labelsEulReul(missingImages)} 선택해 주세요.`,
                fields: missingImages,
            };
        }

        // 조회한 목록의 뒤에 추가한다. 순서 조정은 목록 화면에서만 하며 기존 문서는 건드리지 않는다.
        const order = nextManagedOrder(await client.fetch<unknown>(`*[_type == "instructor"].order`));
        const [image, bgImage, modalImage] = await Promise.all([
            uploadImageIfPresent(client, imageFile),
            uploadImageIfPresent(client, bgImageFile),
            uploadImageIfPresent(client, modalImageFile),
        ]);
        const created = await createManagedDocument(client, {
            _type: "instructor",
            ...Object.fromEntries(Object.entries(parsed.fields).filter(([, value]) => value !== undefined)),
            order,
            id: {
                _type: "slug",
                current: generateInstructorSlug(String(parsed.fields.instructorName ?? "")),
            },
            image,
            ...(bgImage ? { bgImage } : {}),
            ...(modalImage ? { modalImage } : {}),
        });
        documentId = created;
    } catch (err) {
        const message = managedWriteError(err);
        reportError("createInstructor", err);
        return { ok: false, error: message };
    }

    // redirect()는 특수한 예외를 던지는 방식으로 동작하므로,
    // try/catch 블록에 걸리지 않도록 반드시 바깥에서 호출해야 한다.
    try {
        updateTag("instructor");
        revalidatePath("/class");
        revalidatePath("/manage/instructors");
    } catch {
        return { ok: false, error: CREATED_REFRESH_FAILED, committed: true };
    }
    // 방금 만든 강사의 수정 화면으로 이동 — 미리보기로 바로 확인할 수 있도록
    redirect(`/manage/instructors/${documentId}?created=1`);
}

/**
 * 목록에서 강사를 한 칸 위/아래로 옮긴다.
 * 숫자를 손으로 입력하게 하면 언젠가 값이 겹칠 수 있어서,
 * 조회한 목록에서 한 칸 옮긴 뒤 공통 로직으로 중복·누락 순서값도 함께 정리한다.
 */
export async function moveInstructorOrder(
    documentId: string,
    direction: "up" | "down",
): Promise<SaveResult> {
    try {
        await requireAuth();
        if (!isManagedDocumentId(documentId) || (direction !== "up" && direction !== "down")) return { ok: false, error: "옮길 항목과 방향을 확인하지 못했어요. 목록에서 다시 골라 주세요." };
        const client = getWriteClient();

        const all = await client.fetch<OrderRow[]>(
            `*[_type == "instructor" && !(trashed == true)] | order(${CONTENT_ORDER}) { _id, _rev, order }`,
        );
        const result = await moveOrder(client, all, documentId, direction, () => {
            updateTag("instructor");
            revalidatePath("/class");
            revalidatePath("/manage/instructors");
        });
        if (!result.ok) return result;

        return { ok: true };
    } catch (err) {
        const message = managedWriteError(err);
        reportError("moveInstructorOrder", err);
        return { ok: false, error: message };
    }
}

/**
 * 기존 강사를 복제해 새 문서를 만든다. 비슷한 유형의 강사를 추가할 때
 * 글(소개/커리큘럼)과 사진을 그대로 가져오고, 새로 생긴 문서를 바로 편집하며
 * 다른 부분만 바꾸면 되게 한다.
 * 삭제와 마찬가지로 클라이언트 컴포넌트에서 직접 호출되므로 redirect를 쓰지 않는다.
 */
export async function duplicateInstructor(documentId: string): Promise<DuplicateResult> {
    let newId: string | undefined;
    try {
        await requireAuth();
        const client = getWriteClient();

        const original = await requireManagedDocument(client, documentId, "instructor");

        const order = nextManagedOrder(await client.fetch<unknown>(`*[_type == "instructor"].order`));

        // _id, _rev 등 시스템 필드는 제외하고 나머지만 그대로 복제한다.
        // 이미지 필드는 Sanity 이미지 참조라 여러 문서가 같이 가리켜도 안전하다.
        // trashed는 절대 복제하지 않는다 — 휴지통에 있던 것을 복제해도 새 문서는 정상이어야 한다.
        const { _id, _rev, _type, _createdAt, _updatedAt, instructorName, trashed, ...rest } = original;
        void _id;
        void _rev;
        void _createdAt;
        void _updatedAt;
        void trashed;

        const newName = `${String(instructorName ?? "")} (복사본)`.trim();

        const createdId = await createManagedDocument(client, {
            _type: (_type as string) ?? "instructor",
            ...rest,
            instructorName: newName,
            // 복제 직후 원본 내용을 다 확인하기 전엔 홈페이지에 노출되면 안 되므로
            // 원본의 공개 상태와 무관하게 항상 홈페이지에서 숨긴다. id도 원본과 겹치지
            // 않도록 새로 발급한다 (스키마 필수 slug).
            isActive: false,
            id: { _type: "slug", current: generateInstructorSlug(newName) },
            order,
        });
        if (createdId === documentId) throw new Error(UNKNOWN_CREATE_RESULT);
        newId = createdId;

        updateTag("instructor");
        revalidatePath("/class");
        revalidatePath("/manage/instructors");

        return { ok: true, newId };
    } catch (err) {
        const message = managedWriteError(err);
        reportError("duplicateInstructor", err);
        return { ok: false, error: newId ? CREATED_REFRESH_FAILED : message };
    }
}

/**
 * 강사를 휴지통으로 이동한다 (소프트 삭제 — 문서를 실제로 지우지 않고
 * trashed: true만 세운다). 목록·공개 사이트에서는 즉시 안 보이게 되지만
 * 휴지통에서 언제든 복원할 수 있다.
 * 클라이언트 컴포넌트에서 직접 호출되므로(폼 액션이 아님)
 * redirect()를 쓰지 않고 결과만 돌려준다 — 이동은 호출부에서 router로 처리한다.
 */
export async function deleteInstructor(documentId: string): Promise<SaveResult> {
    try {
        await requireAuth();
        if (!documentId) {
            return { ok: false, error: "삭제할 강사를 찾지 못했어요. 목록에서 다시 골라 주세요." };
        }
        const client = getWriteClient();
        const current = await requireManagedTrashDocument(client, documentId, "instructor");
        await commitManagedPatch(() => client.patch(documentId).ifRevisionId(current._rev).set({ trashed: true }).commit(), documentId, "instructor", () => {
            updateTag("instructor");
            revalidatePath("/class");
            revalidatePath("/manage/instructors");
        }, (document) => document.trashed === true);

        return { ok: true };
    } catch (err) {
        const message = managedWriteError(err);
        reportError("deleteInstructor", err);
        return { ok: false, error: message };
    }
}

/** 휴지통에서 강사를 복원한다 (trashed: false). */
export async function restoreInstructor(documentId: string): Promise<SaveResult> {
    try {
        await requireAuth();
        if (!documentId) {
            return { ok: false, error: "복원할 강사를 찾지 못했어요. 목록에서 다시 골라 주세요." };
        }
        const client = getWriteClient();
        const current = await requireManagedTrashDocument(client, documentId, "instructor");
        await commitManagedPatch(() => client.patch(documentId).ifRevisionId(current._rev).set({ trashed: false }).commit(), documentId, "instructor", () => {
            updateTag("instructor");
            revalidatePath("/class");
            revalidatePath("/manage/instructors");
        }, (document) => document.trashed === false);

        return { ok: true };
    } catch (err) {
        const message = managedWriteError(err);
        reportError("restoreInstructor", err);
        return { ok: false, error: message };
    }
}

/** 목록에서 끌어서 정한 새 순서를 저장한다 */
export async function reorderInstructors(ids: string[]): Promise<SaveResult> {
    try {
        await requireAuth();
        const result = await applyOrder(getWriteClient(), `*[_type == "instructor" && !(trashed == true)]{ _id, _rev, order }`, {}, ids, false, () => {
            updateTag("instructor");
            revalidatePath("/class");
            revalidatePath("/manage/instructors");
        });
        return result;
    } catch (err) {
        reportError("reorderInstructors", err);
        return { ok: false, error: managedWriteError(err) };
    }
}
