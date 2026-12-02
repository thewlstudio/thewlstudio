"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePrefersReducedMotion } from "./SmoothScroll";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { SITE_NAME, SITE_NAME_KO } from "@/config/site";

export default function Hero() {
    const { transitionFor } = usePublicMotion();
    const prefersReducedMotion = usePrefersReducedMotion();
    const { naverReservationUrl } = useSiteSettings();

    const scrollIndicatorAnimation = prefersReducedMotion
        ? { scaleY: 1 }
        : { scaleY: [0, 1, 0], transformOrigin: ["top", "top", "bottom"] };
    const scrollIndicatorTransition = prefersReducedMotion
        ? { duration: 0 }
        : { duration: 2, repeat: Infinity, ease: "easeInOut" as const };

    return (
        <section
            id="page-title"
            tabIndex={-1}
            data-page-path="/"
            aria-label={SITE_NAME}
            style={{ outlineOffset: "-4px" }}
            className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#080808] text-white pt-28 pb-10 px-6 lg:px-12"
        >
            {/* Atmospheric Architectural Backdrop */}
            <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
                <Image
                    src="/images/room_b_3.jpg"
                    alt=""
                    fill
                    className="object-cover grayscale opacity-25 scale-105"
                    sizes="100vw"
                    priority
                    fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/70 to-[#080808]" />
                <div
                    className="absolute inset-0 opacity-40"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle at 50% 38%, rgba(255,255,255,0.12), transparent 55%)",
                    }}
                />
            </div>

            {/* Subtle Top Spacer */}
            <div className="relative z-10 max-w-7xl mx-auto w-full flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.28em] text-neutral-400 border-b border-white/10 pb-4">
                <span>SEOUL · GWANGJIN-GU</span>
                <span className="hidden sm:inline">RECORDING • MIXING • MASTERING • CLASS</span>
            </div>

            {/* Center Editorial Statement */}
            <div className="relative max-w-7xl mx-auto w-full my-auto py-14 md:py-20 flex flex-col items-center text-center">
                {/* Brand Emblem */}
                <motion.div
                    data-public-motion
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={transitionFor({ duration: 0.7, ease: "easeOut" })}
                    className="relative w-44 h-20 sm:w-56 sm:h-24 mb-6 mix-blend-screen"
                >
                    <Image
                        src="/images/studio_logo_2.png"
                        alt={`${SITE_NAME_KO} 로고`}
                        fill
                        className="object-contain"
                        sizes="(min-width: 640px) 224px, 176px"
                        priority
                    />
                </motion.div>

                <motion.div
                    data-public-motion
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={transitionFor({ duration: 0.85, delay: 0.1, ease: "easeOut" })}
                    className="max-w-5xl"
                >
                    <h1 className="text-[clamp(2.5rem,7.2vw,6.25rem)] font-black tracking-tighter text-white uppercase leading-[0.96] text-balance mb-6">
                        Record Your Sound
                    </h1>
                    <p className="text-sm sm:text-base md:text-lg text-neutral-300 font-light tracking-wide max-w-xl mx-auto leading-relaxed break-keep text-pretty">
                        보컬 레코딩·믹싱·마스터링부터 24시간 프라이빗 연습실과 1:1 음악 클래스까지,
                        아티스트의 소리가 작품이 되는 공간.
                    </p>
                </motion.div>

                {/* Primary & Secondary CTAs */}
                <motion.div
                    data-public-motion
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={transitionFor({ duration: 0.8, delay: 0.25, ease: "easeOut" })}
                    className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
                >
                    <Link
                        href="/studio"
                        className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-black text-xs font-bold uppercase tracking-[0.22em] hover:bg-neutral-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        Explore Studio
                        <span aria-hidden="true">→</span>
                    </Link>
                    <Link
                        href="/works"
                        className="inline-flex items-center justify-center gap-3 px-8 py-4 border border-white/30 text-white text-xs font-bold uppercase tracking-[0.22em] hover:bg-white hover:text-black hover:border-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        View Works
                    </Link>
                    <a
                        href={naverReservationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-4 text-neutral-300 hover:text-white text-xs font-bold uppercase tracking-[0.2em] border-b border-transparent hover:border-white/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        예약 바로가기
                        <span aria-hidden="true">↗</span>
                    </a>
                </motion.div>
            </div>

            {/* Bottom Scroll Cue */}
            <motion.div
                data-public-motion
                className="relative z-20 flex flex-col items-center justify-center opacity-70"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={transitionFor({ delay: 0.5, duration: 0.8 })}
            >
                <span className="text-[10px] font-mono tracking-[0.3em] text-neutral-400 uppercase mb-2">
                    Scroll
                </span>
                <motion.div
                    data-public-motion
                    className="w-[1px] h-10 bg-white/70"
                    animate={scrollIndicatorAnimation}
                    transition={transitionFor(scrollIndicatorTransition)}
                />
            </motion.div>
        </section>
    );
}
