import Link from "../_components/GuardedLink";
import Image from "@/components/CmsImage";
import { redirect } from "next/navigation";
import { client } from "@/sanity/lib/client";
import { isAuthenticated } from "@/lib/manage-auth";
import { manageLoginHref } from "@/lib/manage-login-path";
import { isWriteConfigured } from "@/sanity/lib/writeClient";
import ManageNav from "../ManageNav";
import RestoreButton from "../_components/RestoreButton";
import ManagedList from "../_components/ManagedList";
import { restoreWork } from "./actions";
import { listReadIssue } from "@/lib/manage-list-read";
import { publicDetailPath } from "@/lib/public-routes";
import { manageThumbnail } from "@/lib/manage-thumbnail";
import ListReadFailure from "../_components/ListReadFailure";
import { formatUpdated, formatAbsolute } from "@/lib/format-updated";
import EmptyState from "../_components/EmptyState";

export const metadata = { title: "작업물 관리" };
export const dynamic = "force-dynamic";

type Row = { _id: string; _updatedAt?: string; title?: string; artist?: string; releaseDate?: string; coverImage?: unknown; isActive?: boolean; slug?: unknown };

// 공개 목록(worksQuery)과 같은 정렬 — 발매일 최신순
const listQuery = `*[_type == "work" && !(trashed == true)] | order(releaseDate desc) { _id, _type, "slug": slug.current, _updatedAt, trashed, isActive, title, artist, releaseDate, coverImage }`;
const trashedQuery = `*[_type == "work" && trashed == true] | order(_updatedAt desc) { _id, _type, _updatedAt, trashed, isActive, title, artist, releaseDate, coverImage }`;

export default async function WorksListPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
    if (!(await isAuthenticated())) redirect(manageLoginHref("/manage/works"));

    const { view } = await searchParams;
    const isTrashView = view === "trash";
    const writeReady = isWriteConfigured();

    const [result, countResult] = await Promise.all([
        client.fetch<unknown>(isTrashView ? trashedQuery : listQuery),
        isTrashView ? Promise.resolve(0) : client.fetch<unknown>(`count(*[_type == "work" && trashed == true])`),
    ]);
    const issue = listReadIssue("work", result, countResult, isTrashView);
    if (issue) return <ListReadFailure title={isTrashView ? "작업물 휴지통" : "작업물 관리"} fields={issue.fields} />;
    const works = result as Row[];
    const trashedCount = countResult as number;

    return (
        <main id="main-content" className="max-w-2xl mx-auto px-5 py-10 md:py-16">
            <ManageNav title={isTrashView ? "작업물 휴지통" : "작업물 관리"} />

            {!writeReady && (
                <div role="alert" className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed">
                    <p className="font-bold mb-1">아직 저장 기능이 켜지지 않았어요</p>
                    <p className="text-neutral-700">
                        내용은 볼 수 있지만, 저장하려면 Sanity 쓰기 토큰 설정이 필요해요. 개발자에게{" "}
                        <code className="bg-white/70 px-1 rounded">SANITY_API_WRITE_TOKEN</code> 설정을 요청해 주세요.
                    </p>
                </div>
            )}

            {isTrashView ? (
                <>
                    <p className="text-sm text-neutral-600 mb-4">삭제된 작업물 {works.length}개. 복원하면 발매일 순서에 맞춰 목록에 다시 나타나요.</p>
                    <Link href="/manage/works" className="inline-block mb-4 text-sm font-semibold text-neutral-600 hover:text-black underline underline-offset-4">
                        ← 작업물 목록으로
                    </Link>
                </>
            ) : (
                <div className="flex items-center justify-between gap-4 mb-2">
                    <p className="text-sm text-neutral-600">수정할 작업물을 눌러 주세요. 발매일 최신순이며, 총 {works.length}개예요.</p>
                    {writeReady && (
                        <Link data-tour="list-new" href="/manage/works/new" className="shrink-0 h-10 px-4 rounded-xl bg-black text-white text-sm font-bold flex items-center hover:bg-neutral-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
                            + 새 작업물
                        </Link>
                    )}
                </div>
            )}

            {!isTrashView && trashedCount > 0 && (
                <Link data-tour="list-trash" href="/manage/works?view=trash" className="inline-block mb-4 text-sm font-semibold text-neutral-500 hover:text-black underline underline-offset-4">
                    휴지통 보기 ({trashedCount})
                </Link>
            )}
            {isTrashView && works.length === 0 && <p className="text-sm text-neutral-500 py-8 text-center">휴지통이 비어 있어요.</p>}

            {!isTrashView && works.length === 0 && (
                <EmptyState
                    title="아직 등록된 작업물이 없어요"
                    body="작업물을 추가하면 홈페이지 Works 목록에 나와요. 제목, 아티스트, 발매일, 커버 이미지로 시작해요."
                    actionHref={writeReady ? "/manage/works/new" : undefined}
                    actionLabel={writeReady ? "+ 첫 작업물 만들기" : undefined}
                />
            )}

            <ManagedList
                searchPlaceholder="제목·아티스트로 찾기"
                statusFilter
                items={works.map((w) => {
                    const hidden = w.isActive === false;
                    const label = w.title ?? "(제목 없음)";
                    const publicPath = !isTrashView && (w.isActive == null || w.isActive === true)
                        ? publicDetailPath("works", w.slug)
                        : null;
                    const thumbnail = manageThumbnail(w.coverImage);
                    return {
                        id: w._id,
                        search: [w.title, w.artist, w.releaseDate].filter(Boolean).join(" "),
                        status: hidden ? "hidden" as const : "public" as const,
                        node: (
                        <div className="flex items-stretch gap-3 bg-white rounded-2xl border border-neutral-200 hover:border-black hover:shadow-sm transition-all">
                            <Link href={`/manage/works/${encodeURIComponent(w._id)}`} className="flex items-center gap-4 flex-1 min-w-0 p-4 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
                                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                                    {thumbnail && <Image src={thumbnail} alt="" fill sizes="56px" className={hidden ? "object-cover opacity-50" : "object-cover"} />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="font-bold text-base truncate">{label}</p>
                                        {hidden && !isTrashView && <span className="shrink-0 text-xs font-bold text-neutral-600 bg-neutral-100 px-1.5 py-0.5 rounded">숨김</span>}
                                    </div>
                                    <p className="text-sm text-neutral-500 truncate">
                                        {w.artist}
                                        {w.releaseDate ? ` · ${w.releaseDate}` : ""}
                                        {formatUpdated(w._updatedAt) && (<> · <time dateTime={w._updatedAt} title={formatAbsolute(w._updatedAt as string)}>{formatUpdated(w._updatedAt)}</time></>)}
                                    </p>
                                </div>
                                {!isTrashView && <span aria-hidden="true" className="text-neutral-400 text-xl shrink-0">›</span>}
                            </Link>
                            {publicPath && (
                                <a
                                    href={publicPath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${label} 홈페이지에서 보기 (새 탭)`}
                                    className="hidden md:inline-flex min-h-11 shrink-0 items-center self-center mr-4 rounded-sm text-sm font-semibold text-neutral-500 underline underline-offset-4 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                >
                                    홈페이지에서 보기 ↗
                                </a>
                            )}
                            {isTrashView && writeReady && (
                                <div className="flex items-center pr-3">
                                    <RestoreButton documentId={w._id} restore={restoreWork} />
                                </div>
                            )}
                        </div>
                    
                        ),
                    };
                })}
            />

            <p className="text-sm text-neutral-500 mt-8 leading-relaxed border-t border-neutral-200 pt-4">
                잘못 저장했다면 항목을 누른 뒤 ‘변경 이력 보기’에서 직접 되돌릴 수 있어요.
            </p>
        </main>
    );
}
