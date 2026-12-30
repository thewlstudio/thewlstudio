import { externalHttpUrl, youTubeVideoId } from "@/lib/content-urls";
import { PRESERVED_LABELS, type BlockState } from "@/lib/work-blocks";

const filled = (v: string) => v.trim().length > 0;

/** 줄바꿈 규칙은 공개 화면(works/[slug]/WorkDetailClient.tsx)과 같다 */
function Lines({ text }: { text: string }) {
    return text.split(/\n|\\n|\/n/).map((line, i) => <span key={i}>{line}<br /></span>);
}

function Note({ children }: { children: React.ReactNode }) {
    return <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-center text-sm text-neutral-600">{children}</p>;
}

/** 저장하면 빠지는 빈 블록·항목은 미리보기에서도 보이지 않는다 (규칙은 lib/work-blocks-server.ts) */
function PreviewBlock({ b, photo }: { b: BlockState; photo: string | null }) {
    switch (b.type) {
        case "descriptionBlock":
        case "signatureMessageBlock": {
            const paras = b.paragraphs.filter((p) => filled(p.text));
            const signature = b.type === "signatureMessageBlock" ? b.signature.trim() : "";
            if (paras.length === 0 && !signature) return null;
            return (
                <div className={`space-y-5 text-center text-sm leading-relaxed text-neutral-600 break-keep ${b.type === "signatureMessageBlock" ? "border-t border-neutral-200 pt-8" : ""}`}>
                    {paras.map((p) => <p key={p.key}><Lines text={p.text} /></p>)}
                    {signature && <p className="pt-3 text-sm font-bold tracking-widest text-neutral-500">{signature}</p>}
                </div>
            );
        }
        case "tracklistBlock": {
            const tracks = b.tracks.filter((t) => filled(t.title) || filled(t.description));
            if (tracks.length === 0) return null;
            return (
                <div className="space-y-8 text-center text-sm">
                    {tracks.map((t) => (
                        <div key={t.key}>
                            <p className="inline-block border-b border-neutral-200 px-4 pb-2 font-bold tracking-widest text-neutral-900">{t.title}</p>
                            {filled(t.description) && <p className="mt-3 leading-relaxed text-neutral-500"><Lines text={t.description} /></p>}
                        </div>
                    ))}
                </div>
            );
        }
        case "creditGridBlock": {
            const sections = b.sections
                .map((sec) => ({ ...sec, items: sec.items.filter((it) => filled(it.role) || filled(it.value) || filled(it.linkText)) }))
                .filter((sec) => filled(sec.title) || sec.items.length > 0);
            if (sections.length === 0) return null;
            return (
                <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
                    {sections.map((sec) => (
                        <div key={sec.key} className="min-w-0">
                            {filled(sec.title) && <p className="mb-3 border-b border-neutral-200 pb-2 text-sm font-black uppercase tracking-wider">{sec.title}</p>}
                            <ul className="space-y-2 text-sm leading-relaxed">
                                {sec.items.map((it) => (
                                    <li key={it.key} className="flex gap-2">
                                        {filled(it.role) && <span className="w-28 shrink-0 pt-0.5 text-xs font-bold uppercase tracking-wider text-neutral-500">{it.role}</span>}
                                        <span className="min-w-0 flex-1 text-neutral-800 break-keep">
                                            {it.value}
                                            {filled(it.linkText) && filled(it.linkUrl) && <span className="block text-neutral-500">{it.linkText}{externalHttpUrl(it.linkUrl) ? " ↗" : " (주소를 확인해 주세요)"}</span>}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            );
        }
        case "imageBlock": {
            const src = photo ?? b.imageUrl;
            if (!src) return null;
            return (
                <div className="text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={b.caption || "본문 이미지"} loading="lazy" className="mx-auto h-auto w-full rounded-sm" />
                    {filled(b.caption) && <p className="mt-3 text-sm tracking-widest text-neutral-500">{b.caption}</p>}
                </div>
            );
        }
        case "videoEmbedBlock":
            if (!filled(b.url)) return null;
            return <Note>{youTubeVideoId(b.url.trim()) ? "유튜브 영상이 여기에 나와요." : "유튜브 주소가 올바르지 않아요. 작성에서 확인해 주세요."}</Note>;
        case "audioBlock":
            return <Note>오디오 재생 바 · {[b.title, b.artist].filter(filled).join(" — ") || "제목 없음"}</Note>;
        case "preserved":
            return <Note>{Object.hasOwn(PRESERVED_LABELS, b.rawType) ? PRESERVED_LABELS[b.rawType] : b.rawType} 블록은 /admin에서 고치는 내용이라 여기서는 보이지 않아요.</Note>;
    }
}

/** 저장하기 전 본문을 글·순서 위주로 확인하는 간단한 미리보기. 공개 화면 전체를 복제하지 않는다. */
export default function BlocksPreview({ blocks, photos }: { blocks: BlockState[]; photos: Record<string, string | null> }) {
    // 블록마다 PreviewBlock이 비었는지 알 수 있도록 함수로 부른다 (훅을 쓰지 않는 순수 함수)
    const shown = blocks.map((b) => ({ key: b.key, node: PreviewBlock({ b, photo: photos[b.key] ?? null }) })).filter((x) => x.node);
    return (
        <div id="blocks-preview" role="region" aria-label="본문 미리보기" className="space-y-10 rounded-xl border border-neutral-300 bg-white px-4 py-8 [overflow-wrap:anywhere] md:px-8">
            {shown.length === 0 ? <p className="text-center text-sm text-neutral-600">아직 보여 줄 본문이 없어요.</p> : shown.map((x) => <div key={x.key}>{x.node}</div>)}
        </div>
    );
}
