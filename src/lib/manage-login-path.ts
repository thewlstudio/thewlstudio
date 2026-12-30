/** 로그인 뒤 돌아갈 주소. 주소창에서 오는 값이므로 관리 화면 안의 경로만 허용한다. */
const MANAGE_PATH = /^\/manage(?:\/[A-Za-z0-9._~%-]+)*$/;

/** 안전한 내부 관리 화면 경로면 그대로, 아니면 null. 외부 주소·로그인 화면·상위 경로 이동은 거부한다. */
export function safeManageNext(value: unknown): string | null {
    if (typeof value !== "string" || value.length > 300 || !MANAGE_PATH.test(value)) return null;
    const segments: string[] = [];
    for (const segment of value.split("/").slice(1)) {
        let decoded: string;
        try { decoded = decodeURIComponent(segment); } catch { return null; }
        // 부호화된 슬래시·점·제어문자로 다른 주소가 되는 경우를 막는다.
        if (decoded === "." || decoded === ".." || /[/\\%\u0000-\u001f\u007f]/.test(decoded)) return null;
        segments.push(decoded.toLowerCase());
    }
    // 로그인 화면으로 되돌아가거나, 화면이 아닌 미리보기 주소로 가지 않는다. (부호화한 표기도 같은 주소로 본다)
    return segments[1] === "login" || segments[1] === "preview" ? null : value;
}

/** 로그인이 필요한 화면에서 보낼 로그인 주소. 허브는 기본 도착지라 붙이지 않는다. */
export function manageLoginHref(path: string): string {
    const next = safeManageNext(path);
    return next && next !== "/manage" ? `/manage/login?next=${encodeURIComponent(next)}` : "/manage/login";
}
