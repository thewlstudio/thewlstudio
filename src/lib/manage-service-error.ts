import "server-only";

function property(value: unknown, key: string): unknown {
    return value && typeof value === "object" ? (value as Record<string, unknown>)[key] : undefined;
}

export function serviceStatus(error: unknown) {
    const status = property(error, "statusCode") ?? property(error, "status") ?? property(property(error, "response"), "status");
    return typeof status === "number" ? status : undefined;
}

// 화면에는 이 앱의 안내만 남긴다. 외부 오류에 한국어가 섞여도 원문을 숨기고 보고한다.
export function isManagedNotice(error: unknown): error is Error {
    return serviceStatus(error) === undefined && error instanceof Error && /^[가-힣]/.test(error.message)
        && !/[a-z]/i.test(error.message.replace(/Sanity Studio|\/admin|MB/g, ""));
}

/** 원문은 보고용으로만 쓴다. 저장 요청 이전과 응답을 기다리다 끊긴 경우를 구분한다. */
export function serviceMessage(error: unknown, uncertain?: string): string | null {
    const status = serviceStatus(error);
    if (status === 401 || status === 403) return "저장소에 접근할 권한이 없어요. 관리자에게 저장 권한과 연결 설정을 확인해 달라고 해 주세요.";
    if (status === 402) return "저장소 이용 한도나 결제 상태를 확인해야 해요. 관리자에게 사용량과 결제 설정을 확인해 달라고 해 주세요.";
    if (status === 429) return "요청이 너무 많아요. 잠시 기다린 뒤 다시 시도해 주세요.";
    const cause = property(error, "cause");
    const detail = [property(error, "name"), property(error, "message"), property(error, "code"), property(cause, "code"), property(cause, "message")]
        .filter((value) => typeof value === "string").join(" ");
    let reason: string;
    if (status === 408 || status === 504 || /time(?:d?\s*out)|ETIMEDOUT|AbortError/i.test(detail)) reason = "저장소 응답 시간이 너무 길어졌어요.";
    else if (status && status >= 500) reason = "저장소가 잠시 응답하지 않아요.";
    else if (/network|fetch failed|failed to fetch|socket|ECONN|ENOTFOUND|EAI_AGAIN|offline/i.test(detail)) reason = "저장소와 연결이 끊겼어요. 인터넷 연결을 확인해 주세요.";
    else return null;
    return `${reason} ${uncertain ?? "잠시 뒤 다시 시도해 주세요."}`;
}
