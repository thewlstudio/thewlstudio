/** 서버 액션 테스트에 사용하는 1×1 PNG. 텍스트로 MIME만 흉내 내면 업로드 단계까지 도달하지 않는다. */
export function pngFile(name = "photo.png") {
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
    return new File([png], name, { type: "image/png" });
}
