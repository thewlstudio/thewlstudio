import "server-only";
import { commitManagedPatch } from "./manage-patch-result";

const labels = {
    work: "작품을", crew: "크루를", instructor: "강사를", studioSpace: "공간을",
    siteSettings: "연락처를", studioInfo: "스튜디오 안내를",
};

export const revisionConflict = {
    ok: false,
    error: "다른 창에서 먼저 수정되었어요. 입력한 내용을 따로 보관한 뒤 새로고침해 최신 내용을 확인해 주세요.",
} as const;

/** 빈 문자열은 아직 생성되지 않은 고정 문서를 열었다는 표시다. 누락과 구분한다. */
export function openedRevision(formData: FormData, type: keyof typeof labels) {
    const revisions = formData.getAll("_rev");
    const opened = revisions[0];
    const initial = (type === "siteSettings" || type === "studioInfo") && opened === "";
    if (revisions.length !== 1 || typeof opened !== "string" || (!initial && !/^[a-zA-Z0-9_-]{1,128}$/.test(opened))) {
        return { ok: false, error: `${labels[type]} 열었을 때의 버전을 확인하지 못했어요. 입력한 내용을 따로 보관한 뒤 새로고침해 주세요.` } as const;
    }
    return opened;
}

/** 실제로 버전이 바뀌었을 때만 폼에서 새 문서 도착을 기다린다. */
export async function commitRevisionPatch(
    request: () => Promise<{ _rev: string }>,
    { _id, _type, _rev }: { _id: string; _type: string; _rev: string },
    refresh?: () => void,
) {
    let changed = false;
    await commitManagedPatch(async () => {
        const saved = await request();
        changed = saved?._rev !== _rev;
        return saved;
    }, _id, _type, refresh);
    return changed ? { ok: true as const, updatedFrom: _rev } : { ok: true as const };
}
