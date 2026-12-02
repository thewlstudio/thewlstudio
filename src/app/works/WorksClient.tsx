"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";

import { motion } from "motion/react";
import Link from "next/link";
import Image from "@/components/CmsImage";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ChevronUp, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import type { WorkSummary } from "@/types/sanity";
import { WORKS_PER_PAGE, worksPage, worksPageHref } from "@/lib/works-pagination";
import { publicDetailPath } from "@/lib/public-routes";

export default function WorksClient({ initialWorks, currentPage = 1, query = "" }: { initialWorks: WorkSummary[]; currentPage?: number; query?: string }) {
    const { transitionFor } = usePublicMotion();
    const works = initialWorks.filter((work) => publicDetailPath("works", work.slug) !== null);
    const { page: safePage, totalPages } = worksPage(String(currentPage), works.length);
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    const indexOfFirstItem = (safePage - 1) * WORKS_PER_PAGE;
    const currentItems = works.slice(indexOfFirstItem, indexOfFirstItem + WORKS_PER_PAGE);
    const edgeLink = (page: number, disabled: boolean, label: string, className: string, icon: React.ReactNode) => disabled
        ? <button type="button" disabled aria-label={label} className={className}>{icon}</button>
        : <Link href={worksPageHref(query, page)} scroll={false} onNavigate={scrollToTop} aria-label={label} className={className}>{icon}</Link>;

    // Pagination logic (max 5 pages shown)
    const renderPagination = () => {
        if (totalPages <= 1) return null;

        let startPage = Math.max(1, safePage - 2);
        const endPage = Math.min(totalPages, startPage + 4);

        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }

        const pages = [];
        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <Link
                    key={i}
                    href={worksPageHref(query, i)}
                    scroll={false}
                    onNavigate={(event) => {
                        if (i === safePage) event.preventDefault();
                        scrollToTop();
                    }}
                    aria-label={`${i}페이지`}
                    aria-current={safePage === i ? "page" : undefined}
                    className={`w-11 h-11 shrink-0 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${safePage === i
                        ? "bg-black text-white font-bold"
                        : "hover:text-black text-neutral-500"
                        }`}
                >
                    {i}
                </Link>
            );
        }

        return (
            <nav aria-label="페이지 탐색" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 md:gap-x-4 mt-32 text-neutral-500 text-sm font-medium">
                <div className="flex items-center gap-1 sm:gap-3">
                    {edgeLink(1, safePage === 1, "첫 페이지", "w-11 h-11 shrink-0 flex items-center justify-center hover:text-black transition-colors disabled:opacity-30 disabled:hover:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black", <ChevronsLeft size={18} strokeWidth={1.5} />)}
                    {edgeLink(Math.max(1, safePage - 1), safePage === 1, "이전 페이지", "w-11 h-11 shrink-0 flex items-center justify-center hover:text-black transition-colors disabled:opacity-30 disabled:hover:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black", <ChevronLeft size={18} strokeWidth={1.5} />)}
                </div>

                {/* DOM·키보드 순서는 이전 → 번호 → 다음으로 유지하고 좁은 화면에서는 줄만 나눈다. */}
                <div className="flex w-full sm:w-auto items-center justify-center gap-1 sm:gap-3">
                    {pages}
                </div>

                <div className="flex items-center gap-1 sm:gap-3">
                    {edgeLink(Math.min(totalPages, safePage + 1), safePage === totalPages, "다음 페이지", "w-11 h-11 shrink-0 flex items-center justify-center hover:text-black transition-colors disabled:opacity-30 disabled:hover:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black", <ChevronRight size={18} strokeWidth={1.5} />)}
                    {edgeLink(totalPages, safePage === totalPages, "마지막 페이지", "w-11 h-11 shrink-0 flex items-center justify-center hover:text-black transition-colors disabled:opacity-30 disabled:hover:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black", <ChevronsRight size={18} strokeWidth={1.5} />)}
                </div>
            </nav>
        );
    };

    return (
        <main id="main-content" className="relative bg-[#f8f8f6] min-h-screen w-full text-black font-sans">
            <Header />

            {/* Top Section */}
            <section className="pt-32 pb-14 md:pt-44 md:pb-20 px-6 max-w-7xl mx-auto">
                <div className="border-b border-black/15 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <motion.div data-public-motion
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={transitionFor({ duration: 0.6 })}
                    >
                        <p className="text-[11px] font-mono tracking-[0.3em] uppercase text-neutral-500 mb-3">
                            DISCOGRAPHY &amp; PRODUCTION ARCHIVE
                        </p>
                        <h1
                            id="page-title"
                            tabIndex={-1}
                            data-page-path="/works"
                            className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-[#111]"
                        >
                            WORKS
                        </h1>
                    </motion.div>
                    <p className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-500 tabular-nums">
                        {String(works.length).padStart(2, "0")} RELEASES
                    </p>
                </div>
            </section>

            {/* Grid Album List */}
            <section className="max-w-7xl mx-auto px-4 md:px-6 pb-24">
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14 lg:gap-x-10 lg:gap-y-16">
                    {currentItems.length > 0 ? (
                        currentItems.map((album, index) => (
                            <motion.div data-public-motion
                                key={album.slug}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-80px" }}
                                transition={transitionFor({ duration: 0.55, delay: Math.min(index * 0.08, 0.4) })}
                                className="flex flex-col items-start text-left group"
                            >
                                {/* Album Cover Link */}
                                <Link href={publicDetailPath("works", album.slug)!} aria-label={`${album.title} - ${album.artist} 작품 보기`} className="relative block w-full aspect-square overflow-hidden mb-4 bg-white border border-black/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">
                                    {album.imageUrl ? (
                                        <Image
                                            src={album.imageUrl}
                                            alt={album.title}
                                            fill
                                            placeholder={album.lqip ? "blur" : "empty"}
                                            blurDataURL={album.lqip || undefined}
                                            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-neutral-100 transition-transform duration-500 motion-safe:group-hover:scale-105" />
                                    )}
                                    {/* Hover Overlay */}
                                    <div aria-hidden="true" className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3">
                                        <div className="relative w-8 h-8">
                                            <div className="absolute inset-y-0 left-1/2 w-[1.5px] bg-white -translate-x-1/2"></div>
                                            <div className="absolute inset-x-0 top-1/2 h-[1.5px] bg-white -translate-y-1/2"></div>
                                        </div>
                                        <span className="text-[10px] font-mono uppercase tracking-[0.28em] text-white/90">
                                            VIEW CREDITS
                                        </span>
                                    </div>
                                </Link>

                                {/* Info */}
                                <div className="w-full flex items-center justify-between gap-2 text-[10px] md:text-xs text-neutral-500 uppercase tracking-wider mb-1 font-mono">
                                    <span className="truncate font-semibold text-neutral-600">{album.artist}</span>
                                    <span className="shrink-0 tabular-nums">{album.releaseDate}</span>
                                </div>
                                <h2 className="w-full text-sm md:text-lg font-bold text-[#111] group-hover:text-neutral-600 transition-colors truncate break-keep">
                                    {album.title}
                                </h2>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center text-neutral-500">
                            등록된 작업물이 없습니다.
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {renderPagination()}
            </section>

            {/* Scroll To Top Fixed Button */}
            <button
                onClick={scrollToTop}
                aria-label="맨 위로 이동"
                className="fixed bottom-10 right-10 hidden md:flex flex-col items-center justify-center text-neutral-500 hover:text-black transition-colors z-50 text-[11px] font-bold tracking-widest"
            >
                <ChevronUp size={24} strokeWidth={1.5} className="mb-1" />
                TOP
            </button>

            <Footer />
        </main>
    );
}
