export type ClassCurriculum = { privateItems: string[]; groupTitle: string; groupNote: string; groupItems: string[] };

export const DEFAULT_CLASS_CURRICULUM: ClassCurriculum = {
    privateItems: ["작사, 작곡, 편곡", "통기타, 일렉기타", "클래식 피아노 & 실용음악 피아노", "플룻", "로직 프로그램"],
    groupTitle: "Group Class",
    groupNote: "2-5인",
    groupItems: ["통기타 기초 단체수업", "싱어송라이터 & 단체수업", "보컬 수업 & 단체수업"],
};

export const CLASS_CURRICULUM_LIMITS = { items: 12, itemLength: 60, titleLength: 40, noteLength: 30 };

export function curriculumNote(value: string) {
    return value.trim().replace(/^\((.*)\)$/, "$1").trim();
}

function text(value: unknown, max: number) {
    return typeof value === "string" && value.trim().length <= max && !/[<>\r\n]/.test(value) ? value.trim() : "";
}

function items(value: unknown, fallback: string[]) {
    const limits = CLASS_CURRICULUM_LIMITS;
    if (!Array.isArray(value) || !value.length || value.length > limits.items) return fallback;
    const lines = Array.from(value, (line) => text(line, limits.itemLength));
    return lines.every(Boolean) ? lines : fallback;
}

export function mergeClassCurriculum(raw: unknown): ClassCurriculum {
    const v = raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
    const d = DEFAULT_CLASS_CURRICULUM;
    return {
        privateItems: items(v.privateItems, d.privateItems),
        groupTitle: text(v.groupTitle, CLASS_CURRICULUM_LIMITS.titleLength) || d.groupTitle,
        groupNote: text(typeof v.groupNote === "string" ? curriculumNote(v.groupNote) : "", CLASS_CURRICULUM_LIMITS.noteLength) || d.groupNote,
        groupItems: items(v.groupItems, d.groupItems),
    };
}
