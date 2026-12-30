/** 접힘이 details가 아닌 편집기(본문 미리보기 등)가 듣고 스스로 작성 화면으로 돌아온다 */
export const REVEAL_EVENT = "manage:reveal";

/**
 * 접어 둔 칸 안에 있는 요소를 보여 주기 전에, 그 요소를 감싼 접힘을 모두 펼친다.
 * 서버 오류를 처리하는 effect에서는 notify를 끈다. 편집기가 저장 실패를 직접 받아 이미 펼쳤다.
 */
export function openFolds(el: Element | null | undefined, notify = true) {
    if (notify) el?.dispatchEvent(new Event(REVEAL_EVENT, { bubbles: true }));
    let fold = el?.closest("details") ?? null;
    while (fold) {
        fold.open = true;
        fold = fold.parentElement?.closest("details") ?? null;
    }
}
