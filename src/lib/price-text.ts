// 회원권 화면에서 붙이는 통화 단위만 제거한다. '지원' 같은 단어는 보존한다.
export function stripWon(value: string): string {
    return value.replace(/(\d)(?:\s*원)+\s*$/, "$1");
}
