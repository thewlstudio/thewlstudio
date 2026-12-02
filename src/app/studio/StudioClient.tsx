"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";

import { useId, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import Image from "@/components/CmsImage";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import Lines from "@/components/Lines";
import { SITE_NAME } from "@/config/site";
import type { StudioSpaceData } from "@/lib/studio-spaces";
import type { StudioInfo } from "@/lib/studio-info";

// ─────────────────────────────────────────────────────────────────────────────
// RoomCarousel — single-image carousel with ‹ › navigation
// ─────────────────────────────────────────────────────────────────────────────

export function RoomCarousel({
    images,
    roomName,
}: {
    images: string[];
    roomName: string;
}) {
    const [current, setCurrent] = useState(0);
    const photoId = useId();
    // 공개 중 사진이 줄어도 이전 선택 위치에서 undefined를 전달하지 않는다.
    const selected = Math.min(current, Math.max(0, images.length - 1));
    if (current !== selected) setCurrent(selected);
    if (images.length === 0) return null;
    const move = (delta: number) => setCurrent((c) => (Math.min(c, images.length - 1) + delta + images.length) % images.length);
    const prev = () => move(-1);
    const next = () => move(1);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || images.length < 2) return;
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        move(e.key === "ArrowLeft" ? -1 : 1);
    };

    return (
        <div className="space-y-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black" onKeyDown={handleKeyDown} tabIndex={images.length > 1 ? 0 : undefined} role="region" aria-roledescription="캐러셀" aria-label={`${roomName} 사진`}>
            {/* Photo frame — aspect ratio container */}
            <div className="relative aspect-[4/3] group/photo">
                <div id={photoId} role="group" aria-roledescription="슬라이드" aria-label={`${selected + 1} / ${images.length}`} aria-live="polite" aria-atomic="false" className="relative h-full overflow-hidden border border-black/10 bg-neutral-100">
                    <Image
                        src={images[selected]}
                        alt={`${roomName} 사진 ${selected + 1}`}
                        fill
                        className="object-cover transition-transform duration-700 motion-safe:group-hover/photo:scale-[1.03]"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                </div>

                {/* Navigation arrows */}
                {images.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={prev}
                            aria-label={`${roomName} 이전 사진`}
                            aria-controls={photoId}
                            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-white/90 backdrop-blur-sm hover:bg-black hover:text-white flex items-center justify-center border border-black/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                        >
                            <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <button
                            type="button"
                            onClick={next}
                            aria-label={`${roomName} 다음 사진`}
                            aria-controls={photoId}
                            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 bg-white/90 backdrop-blur-sm hover:bg-black hover:text-white flex items-center justify-center border border-black/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                        >
                            <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>

                        {/* Photo counter */}
                        <div aria-hidden="true" className="absolute bottom-3 right-3 z-20 px-2.5 py-1 bg-black/70 backdrop-blur-sm text-[10px] font-mono font-bold text-white tracking-widest tabular-nums select-none">
                            {selected + 1} / {images.length}
                        </div>
                    </>
                )}
            </div>

            {/* Dot indicators */}
            {images.length > 1 && (
                <div role="group" aria-label={`${roomName} 사진 선택`} className="flex flex-wrap justify-center gap-1">
                    {images.map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => { if (i !== selected) setCurrent(i); }}
                            className="group/dot w-11 h-11 shrink-0 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                            aria-label={`${roomName} 사진 ${i + 1} 보기`}
                            aria-controls={photoId}
                            aria-current={i === selected ? "true" : undefined}
                            aria-disabled={i === selected ? "true" : undefined}
                        ><span aria-hidden="true" className={`rounded-full transition-all duration-300 ${i === selected ? "w-4 h-1.5 bg-black" : "w-1.5 h-1.5 bg-neutral-300 group-hover/dot:bg-neutral-400"}`} /></button>
                    ))}
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// RoomBlock — full room card: gallery left | info right
// Height is determined by the info column — the gallery stretches to match.
// ─────────────────────────────────────────────────────────────────────────────

function RoomBlock({ room }: { room: StudioSpaceData }) {
    const { transitionFor } = usePublicMotion();
    // Parse "W.L Studio [B Room]" → brand: "W.L STUDIO", title: "B ROOM"
    const match = room.name.match(/^(.*?)\s*\[(.+)\]$/);
    const brand = (match ? match[1] : "").toUpperCase();
    const title = (match ? match[2] : room.name).toUpperCase();

    return (
        <motion.div data-public-motion
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={transitionFor({ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] })}
            className="flex flex-col border-l-2 border-black pl-6 lg:pl-12"
        >
            {/* Top Section: Title */}
            <div className="border-b-2 border-black/10 pb-5 mb-8">
                <p className="text-[10px] font-bold tracking-[0.35em] text-neutral-500 uppercase mb-1.5">
                    {brand}
                </p>
                <h3 className="text-4xl md:text-5xl font-black tracking-tighter">{title}</h3>
            </div>

            {/* Bottom Section: Gallery & Pricing left | Info right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-start">
                {/* Left Column: Photo carousel */}
                <RoomCarousel images={room.images} roomName={room.name} />

                {/* Right: Info (Pricing + Features) */}
                <div className="flex flex-col h-full">
                    {/* Pricing */}
                    <div className="flex flex-col gap-3 mb-8">
                        {room.prices.map((p, i) => (
                            <div key={i} className="flex items-baseline justify-between border-b border-black/[0.06] pb-3">
                                <span className="text-neutral-500 font-bold tracking-widest uppercase text-xs">
                                    {p.label}
                                </span>
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-2xl md:text-3xl font-black tracking-tight text-black">
                                        {p.value}
                                    </span>
                                    <span className="text-xs font-semibold text-neutral-500">{p.unit}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Features */}
                    <div className="flex-1">
                        <h4 className="text-[10px] font-bold tracking-[0.25em] text-neutral-500 uppercase mb-4 mt-2 lg:mt-0">
                            Equipment &amp; Features
                        </h4>
                        <ul className="space-y-2.5">
                            {room.features.map((feature, i) => (
                                <li
                                    key={i}
                                    className="text-neutral-700 font-medium flex items-start text-sm leading-relaxed break-keep"
                                >
                                    <span className="mr-3 text-neutral-500 mt-0.5 shrink-0 select-none">—</span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Notes */}
                    {room.notes && room.notes.length > 0 && (
                        <div className="mt-8 pt-6 border-t border-neutral-200">
                            {room.notes.map((note, i) => (
                                <p
                                    key={i}
                                    className="text-xs font-semibold text-[#a8504f] leading-relaxed break-keep"
                                >
                                    {note}
                                </p>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function StudioClient({ rooms, lobby, info }: { rooms: StudioSpaceData[]; lobby: StudioSpaceData | null; info: StudioInfo }) {
    const { transitionFor } = usePublicMotion();
    const { naverReservationUrl, blogUrl } = useSiteSettings();
    return (
        <main id="main-content" className="relative bg-black min-h-screen w-full overflow-hidden text-white font-sans">
            <Header />

            {/* ── Hero ── */}
            <section className="relative min-h-[68vh] w-full flex flex-col items-center justify-center overflow-hidden pt-28 pb-16 px-6">
                <div className="absolute inset-0">
                    <Image
                        src="/images/room_b_3.jpg"
                        alt=""
                        fill
                        className="object-cover grayscale opacity-30"
                        sizes="100vw"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/65 to-black" />
                </div>
                <motion.div data-public-motion
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={transitionFor({ duration: 0.85 })}
                    className="relative z-10 text-center max-w-3xl mx-auto"
                >
                    <p className="text-[11px] font-mono tracking-[0.35em] text-neutral-400 uppercase mb-4">
                        {SITE_NAME}
                    </p>
                    <h1 id="page-title" tabIndex={-1} data-page-path="/studio" className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-5">
                        STUDIO
                    </h1>
                    <p className="text-xs md:text-sm font-mono text-neutral-300 tracking-[0.25em] uppercase">
                        Recording • Mixing • Mastering • 24H Practice Space
                    </p>

                    {/* Quick Section Anchors */}
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400">
                        <a href="#equipment" className="hover:text-white border-b border-transparent hover:border-white/50 pb-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                            Equipment
                        </a>
                        <a href="#membership" className="hover:text-white border-b border-transparent hover:border-white/50 pb-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                            Membership
                        </a>
                        <a href="#spaces" className="hover:text-white border-b border-transparent hover:border-white/50 pb-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                            Spaces
                        </a>
                        <a href="#guidelines" className="hover:text-white border-b border-transparent hover:border-white/50 pb-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                            Guidelines
                        </a>
                    </div>
                </motion.div>
            </section>

            {/* ── Services ── */}
            <section className="py-32 bg-black border-t border-white/10">
                <div className="max-w-7xl mx-auto px-4 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-8">
                    {info.services.map((svc, i) => (
                        <motion.div data-public-motion
                            key={`${svc.title}-${i}`}
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={transitionFor({ duration: 0.8, delay: i * 0.2 })}
                            className="flex flex-col border-l border-white/20 pl-8"
                        >
                            <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">{svc.title}</h2>
                            <p className={`text-2xl font-light text-neutral-400 mb-8 font-mono`}>
                                {svc.price}
                                {svc.priceUnit && (
                                    <>
                                        {" "}
                                        <span className="text-sm">{svc.priceUnit}</span>
                                    </>
                                )}
                            </p>
                            <ul className="text-neutral-400 space-y-4 text-sm md:text-base font-light leading-relaxed">
                                {svc.points.map((pt, j) => (
                                    <li key={j}>{`• ${pt}`}</li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ── Equipment ── */}
            <section id="equipment" className="scroll-mt-20 py-32 bg-white text-black border-b border-black/10">
                <div className="max-w-7xl mx-auto px-4 md:px-12">
                    <motion.div transition={transitionFor({})} data-public-motion
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-16 md:mb-24"
                    >
                        <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">EQUIPMENT</h2>
                    </motion.div>

                    <div className="space-y-12 md:space-y-16 text-sm md:text-base">
                        {info.equipment.map((group, i) => (
                            <div
                                key={`${group.title}-${i}`}
                                className={`grid grid-cols-1 md:grid-cols-4 pb-8 md:pb-12 items-start ${i < info.equipment.length - 1 ? "border-b border-black/10" : ""}`}
                            >
                                <h3 className="font-bold uppercase tracking-widest text-neutral-500 mb-4 md:mb-0">
                                    <Lines text={group.title} />
                                </h3>
                                <div className="col-span-1 md:col-span-3 space-y-3 font-medium text-base md:text-lg">
                                    {group.items.map((item, j) => (
                                        <p key={j}>{item}</p>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Membership ── */}
            <section id="membership" className="scroll-mt-20 py-28 md:py-32 bg-[#080808] text-white relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 md:px-12 relative z-10">
                    <motion.div transition={transitionFor({})} data-public-motion
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16 md:mb-20"
                    >
                        <p className="text-xs font-mono font-bold tracking-[0.3em] text-neutral-400 uppercase mb-4">
                            Exclusive Benefits
                        </p>
                        <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">MEMBERSHIP</h2>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
                        {info.memberships.map((item, i) => {
                            const isFeatured = i === 1;
                            return (
                                <motion.div data-public-motion
                                    key={i}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={transitionFor({ duration: 0.6, delay: i * 0.1 })}
                                    className={`p-8 md:p-10 flex flex-col justify-between transition-colors h-full border ${isFeatured
                                        ? "bg-neutral-900 border-white/40"
                                        : "bg-neutral-950 border-white/15 hover:border-white/30"
                                        }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between pb-6 mb-8 border-b border-white/10">
                                            <span className="font-mono text-xs tracking-[0.25em] text-neutral-400 uppercase">
                                                PASS {String(item.num).padStart(2, "0")}
                                            </span>
                                            {isFeatured && (
                                                <span className="px-2.5 py-1 bg-white text-black text-[10px] font-bold tracking-[0.2em] uppercase">
                                                    POPULAR
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-2xl font-black tracking-tight mb-2">{item.label}</h3>
                                        <p className="text-neutral-400 font-mono uppercase tracking-[0.2em] text-xs mb-12">
                                            {item.sub}
                                        </p>
                                    </div>
                                    <div className="pt-6 border-t border-white/10 flex items-baseline justify-between">
                                        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
                                            PRICE
                                        </span>
                                        <p className="text-3xl font-black tracking-tight tabular-nums">
                                            {item.price}
                                            <span className="text-sm font-semibold text-neutral-400 ml-1 font-sans">원</span>
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    <motion.div data-public-motion
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={transitionFor({ duration: 0.8, delay: 0.3 })}
                        className="mt-16 text-center"
                    >
                        <p className="text-neutral-400 font-normal text-sm md:text-base leading-relaxed mb-8 max-w-xl mx-auto break-keep text-pretty">
                            <Lines text={info.membershipNote} />
                        </p>
                        <a
                            href={naverReservationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-3 px-10 py-4 bg-white text-black font-bold tracking-[0.22em] uppercase text-xs hover:bg-neutral-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                        >
                            멤버십 가입하기
                            <span aria-hidden="true">↗</span>
                        </a>
                    </motion.div>
                </div>
            </section>
            {/* ── Spaces ── */}
            <section id="spaces" className="scroll-mt-20 py-28 md:py-32 bg-[#f8f8f6] text-black border-t border-black/10">
                <div className="max-w-7xl mx-auto px-4 md:px-12">
                    {/* Section header */}
                    <motion.div transition={transitionFor({})} data-public-motion
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-16 flex flex-col md:flex-row items-start md:items-end justify-between gap-6 md:gap-8"
                    >
                        <div>
                            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-left">
                                SPACES
                            </h2>
                            <p className="mt-3 text-xs text-neutral-600 tracking-wide">
                                화살표 또는 하단 버튼으로 각 공간의 사진을 확인하세요.
                            </p>
                        </div>
                        <a
                            href={naverReservationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-black text-white font-bold tracking-[0.2em] uppercase text-xs border border-black hover:bg-transparent hover:text-black transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
                        >
                            SPACE 공간 예약
                            <span aria-hidden="true">↗</span>
                        </a>
                    </motion.div>

                    {/* Room cards — separated by space; each has a left vertical accent */}
                    <div className="flex flex-col space-y-16 md:space-y-20">
                        {rooms.map((room, i) => (
                            <RoomBlock key={`${room.name}-${i}`} room={room} />
                        ))}

                        {/* ── Lobby Block ── */}
                        {lobby && (
                        <motion.div data-public-motion
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.05 }}
                            transition={transitionFor({ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] })}
                            className="flex flex-col border-l-2 border-black pl-6 lg:pl-12"
                        >
                            {/* Top Section: Title */}
                            <div className="border-b-2 border-black/10 pb-5 mb-8">
                                {lobby.subtitle && (
                                    <p className="text-[10px] font-bold tracking-[0.35em] text-neutral-500 uppercase mb-1.5">
                                        {lobby.subtitle}
                                    </p>
                                )}
                                <h3 className="text-4xl md:text-5xl font-black tracking-tighter leading-snug">
                                    {lobby.name}
                                </h3>
                            </div>

                            {/* Bottom Section: Carousel & Pricing | Info */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-start">
                                {/* Left Column: Carousel */}
                                <div className="flex flex-col gap-6">
                                    <RoomCarousel images={lobby.images} roomName="Lobby" />
                                </div>

                                {/* Right: Info (Pricing + Features) */}
                                <div className="flex flex-col h-full">
                                    {/* Pricing */}
                                    <div className="flex flex-col gap-3 mb-6">
                                        {lobby.prices.map((p, i) => (
                                            <div key={i} className="flex items-baseline justify-between border-b border-black/[0.06] pb-3">
                                                <span className="font-bold tracking-widest uppercase text-xs text-neutral-500">
                                                    {p.label}
                                                </span>
                                                <div className="flex items-baseline gap-1.5">
                                                    <span className="text-2xl md:text-3xl font-black tracking-tight text-black">
                                                        {p.value}
                                                    </span>
                                                    <span className="text-xs font-semibold text-neutral-500">{p.unit}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {lobby.description && (
                                    <p className="text-sm leading-relaxed text-neutral-500 mb-8 font-light italic border-l-2 border-black/20 pl-4 mt-2 lg:mt-0">
                                            &quot;{lobby.description}&quot;
                                        </p>
                                    )}

                                    <div className="flex-1">
                                        <h4 className="text-[10px] font-bold tracking-[0.25em] text-neutral-500 uppercase mb-4">
                                            Space Rules &amp; Features
                                        </h4>
                                        <ul className="space-y-2.5">
                                            {lobby.features.map((feature, i) => (
                                                <li
                                                    key={i}
                                                    className="text-neutral-700 font-medium flex items-start text-sm leading-relaxed break-keep"
                                                >
                                                    <span className="mr-3 text-neutral-300 mt-0.5 shrink-0 select-none">
                                                        —
                                                    </span>
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {lobby.notes && lobby.notes.length > 0 && (
                                        <div className="mt-8 pt-6 border-t border-neutral-200">
                                            {lobby.notes.map((note, i) => (
                                                <p
                                                    key={i}
                                                    className="text-xs font-semibold text-[#a8504f] leading-relaxed break-keep"
                                                >
                                                    {note}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Guidelines ── */}
            <section id="guidelines" className="scroll-mt-20 py-28 md:py-32 bg-white text-black border-t border-black/10">
                <div className="max-w-7xl mx-auto px-4 md:px-12 space-y-16">
                    <motion.div transition={transitionFor({})} data-public-motion
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-left border-b-2 border-black pb-12"
                    >
                        <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">
                            GUIDELINES &amp; AMENITIES
                        </h2>
                        <p className="mt-8 text-neutral-600 md:text-lg font-medium leading-relaxed break-keep max-w-4xl text-pretty">
                            <Lines text={info.guidelinesIntro} />
                        </p>
                    </motion.div>

                    <motion.div data-public-motion
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={transitionFor({ duration: 0.8, delay: 0.2 })}
                        className="grid grid-cols-1 md:grid-cols-3 gap-12 text-sm md:text-base pt-4"
                    >
                        <div className="space-y-4">
                            <h3 className="font-bold uppercase tracking-widest text-neutral-500 border-b border-black/10 pb-2">
                                Parking
                            </h3>
                            <div className="font-medium space-y-2">
                                <p className="text-[#a8504f] font-bold">{info.parkingWarning}</p>
                                <p className="text-sm text-neutral-600">
                                    <Lines text={info.parkingDetail} always />
                                </p>
                                <p className="text-neutral-500 font-mono text-xs pt-1 flex items-center gap-2">
                                    <span className="text-[10px] bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-600 font-sans tracking-widest leading-none">
                                        {info.parkingFeeLabel}
                                    </span>
                                    <span>{info.parkingFee}</span>
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-bold uppercase tracking-widest text-neutral-500 border-b border-black/10 pb-2">
                                Amenities
                            </h3>
                            <div className="font-medium space-y-2 text-neutral-600">
                                {info.amenities.map((a, i) => (
                                    <p key={i}>{a}</p>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-bold uppercase tracking-widest text-neutral-500 border-b border-black/10 pb-2">
                                Security & Duty
                            </h3>
                            <div className="font-medium space-y-4">
                                <div>
                                    <p className="text-[#a8504f] text-xs font-bold mb-1 flex items-center">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#a8504f] mr-1.5 animate-pulse" />
                                        {info.cctvTitle}
                                    </p>
                                    <p className="text-neutral-500 text-[11px] md:text-xs break-keep leading-relaxed">
                                        {info.cctvDetail}
                                    </p>
                                </div>
                                <div className="border-t border-dashed border-black/10 pt-4">
                                    <p className="text-xs break-keep text-neutral-600">
                                        {info.dutyText}
                                    </p>
                                    <p className="text-xs text-[#a8504f] mt-1.5 font-bold">{info.dutyWarning}</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="py-28 md:py-32 bg-[#080808] text-center px-4">
                <h2 className="text-3xl md:text-5xl font-black text-white mb-8 tracking-tighter">READY TO RECORD?</h2>
                <Link
                    href="/contact"
                    className="inline-block px-12 py-4 border border-white text-white font-bold tracking-[0.22em] hover:bg-white hover:text-black transition-colors uppercase text-xs mb-16 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                    Contact Us
                </Link>

                <div className="pt-16 border-t border-white/10 max-w-4xl mx-auto flex flex-col items-center">
                    <p className="text-neutral-400 text-sm md:text-base mb-6 font-medium break-keep">
                        음악 제작 팁부터 스튜디오 비하인드까지, 화이트 라이트 스튜디오의 이야기를 만나보세요.
                    </p>
                    <a
                        href={blogUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white hover:text-neutral-400 font-bold uppercase tracking-widest text-sm inline-flex items-center gap-2 transition-colors border-b border-transparent hover:border-neutral-400 pb-1"
                    >
                        Read Our Educational Blog
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M14 5l7 7m0 0l-7 7m7-7H3"
                            />
                        </svg>
                    </a>
                </div>
            </section>

            <Footer />
        </main>
    );
}
