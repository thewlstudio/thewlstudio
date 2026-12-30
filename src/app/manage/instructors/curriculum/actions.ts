"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CLASS_CURRICULUM_LIMITS as limits, curriculumNote, mergeClassCurriculum } from "@/lib/class-curriculum";
import { requireAuth } from "@/lib/manage-auth";
import { openedRevision } from "@/lib/manage-revision";
import { manageScalarIssue } from "@/lib/manage-scalar-input";
import { managedSaveFailure, saveManagedSingleton } from "@/lib/manage-target";
import { reportError } from "@/lib/error-reporting";
import { getWriteClient } from "@/sanity/lib/writeClient";

export type FieldError = { id: string; label: string };
export type SaveResult = { ok: true; updatedFrom?: string } | { ok: false; error: string; fields?: FieldError[]; committed?: true };

const labels = {
    privateItems: "개인 수업", groupTitle: "단체 수업 제목", groupNote: "단체 수업 안내", groupItems: "단체 수업",
};

export async function saveCurriculum(_prev: SaveResult | null, formData: FormData): Promise<SaveResult> {
    try {
        await requireAuth();
        const issue = manageScalarIssue(formData, "curriculum");
        if (issue) return { ok: false, ...issue };
        const values: Record<string, string | string[]> = {};
        for (const [id, label] of Object.entries(labels)) {
            const bad = (error: string): SaveResult => ({ ok: false, error: `${label}: ${error}`, fields: [{ id, label }] });
            const raw = formData.get(id);
            if (typeof raw !== "string") return bad("입력 내용을 확인하지 못했어요. 새로고침한 뒤 다시 시도해 주세요.");
            if (/[<>]/.test(raw)) return bad("< > 기호를 빼고 입력해 주세요.");
            if (id === "privateItems" || id === "groupItems") {
                const lines = raw.split(/[\r\n]+/).map((line) => line.trim()).filter(Boolean);
                if (lines.length > limits.items) return bad(`${limits.items}개까지 입력해 주세요.`);
                if (lines.some((line) => line.length > limits.itemLength)) return bad(`한 줄에 ${limits.itemLength}자 이내로 입력해 주세요.`);
                values[id] = lines;
            } else {
                const max = id === "groupTitle" ? limits.titleLength : limits.noteLength;
                const value = id === "groupNote" ? curriculumNote(raw) : raw.trim();
                if (/[\r\n]/.test(value) || value.length > max) return bad(`한 줄로 ${max}자 이내로 입력해 주세요.`);
                values[id] = value;
            }
        }
        const opened = openedRevision(formData, "siteSettings");
        if (typeof opened !== "string") return opened;
        const classCurriculum = { _type: "classCurriculum", ...mergeClassCurriculum(values) };
        return await saveManagedSingleton(getWriteClient(), "siteSettings", opened, { classCurriculum }, undefined, () => {
            updateTag("siteSettings");
            revalidatePath("/class");
            revalidatePath("/manage/instructors/curriculum");
            revalidatePath("/manage/contact");
        });
    } catch (err) {
        reportError("saveCurriculum", err);
        return managedSaveFailure(err);
    }
}
