/** 접어 둔 칸(details) 안에 있는 요소를 보여 주기 전에, 그 요소를 감싼 접힘을 모두 펼친다. */
export function openFolds(el: Element | null | undefined) {
    let fold = el?.closest("details") ?? null;
    while (fold) {
        fold.open = true;
        fold = fold.parentElement?.closest("details") ?? null;
    }
}
