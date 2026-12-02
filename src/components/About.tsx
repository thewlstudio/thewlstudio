"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import Lines from "@/components/Lines";
import { SITE_NAME, SITE_NAME_KO } from "@/config/site";

const STUDIO_PILLARS = [
    { num: "01", title: "STUDIO", desc: "레코딩 · 장비 · 24시간 연습실", href: "/studio" },
    { num: "02", title: "WORKS", desc: "앨범 · 믹싱 · 마스터링 아카이브", href: "/works" },
    { num: "03", title: "CREW", desc: "프로듀서 · 엔지니어 · 디렉터", href: "/crew" },
    { num: "04", title: "CLASS", desc: "1:1 프라이빗 & 그룹 음악 레슨", href: "/class" },
] as const;

export default function About() {
    const { transitionFor } = usePublicMotion();
    const { homeHeadline, homeIntro } = useSiteSettings();
    const paragraphs = homeIntro.split(/\n{2,}/).filter((p) => p.trim());

    return (
        <section id="about" className="scroll-mt-20 relative w-full py-28 md:py-36 bg-[#080808] text-white px-6 lg:px-12 border-t border-white/10 overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 items-start">
                    {/* Text Column */}
                    <motion.div
                        data-public-motion
                        initial={{ opacity: 0, x: -32 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-80px" }}
                        transition={transitionFor({ duration: 0.75 })}
                        className="flex flex-col space-y-8"
                    >
                        <div className="space-y-4">
                            <p className="text-xs font-mono tracking-[0.3em] text-neutral-400 font-semibold uppercase">
                                ABOUT · {SITE_NAME}
                            </p>
                            <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-[1.08] shrink-0 pt-1 break-keep text-balance">
                                <Lines text={homeHeadline} always />
                            </h2>
                        </div>

                        <div className="text-base md:text-lg text-neutral-300 font-light leading-[1.85] tracking-wide space-y-5 break-keep text-pretty max-w-xl">
                            {paragraphs.map((para, i) => (
                                <p key={i}>
                                    <Lines text={para} />
                                </p>
                            ))}
                        </div>

                        <div className="pt-2">
                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-white border-b border-white/40 pb-2 hover:border-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            >
                                스튜디오 위치 및 문의 보기
                            </Link>
                        </div>
                    </motion.div>

                    {/* Image Collage Column */}
                    <motion.div
                        data-public-motion
                        initial={{ opacity: 0, scale: 0.97 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, margin: "-80px" }}
                        transition={transitionFor({ duration: 0.8, delay: 0.15 })}
                        className="relative w-full max-w-xl mx-auto xl:max-w-2xl"
                    >
                        <div className="grid grid-cols-3 grid-rows-3 gap-3 md:gap-4 h-[460px] md:h-[560px] group">
                            {/* 1. Large Main Box (2x2) */}
                            <div className="relative col-span-2 row-span-2 overflow-hidden border border-white/10 grayscale contrast-110 group-hover:grayscale-0 transition-all duration-700">
                                <Image src="/images/lobby_2.jpg" alt={`${SITE_NAME_KO} 로비`} fill className="object-cover motion-safe:hover:scale-105 transition-transform duration-1000 origin-center" sizes="(max-width: 768px) 66vw, 40vw" />
                                <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                            </div>

                            {/* 2. Top Right Box (1x1) */}
                            <div className="relative col-span-1 row-span-1 overflow-hidden border border-white/10 grayscale contrast-110 group-hover:grayscale-0 transition-all duration-700 delay-75">
                                <Image src="/images/room_a_3.jpg" alt={`${SITE_NAME_KO} A룸`} fill className="object-cover scale-125 motion-safe:hover:scale-[1.35] transition-transform duration-1000 origin-center" sizes="(max-width: 768px) 33vw, 20vw" />
                                <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                            </div>

                            {/* 3. Mid Right Box (1x1) */}
                            <div className="relative col-span-1 row-span-1 overflow-hidden border border-white/10 grayscale contrast-110 group-hover:grayscale-0 transition-all duration-700 delay-150">
                                <Image src="/images/room_c_3.jpg" alt={`${SITE_NAME_KO} C룸`} fill className="object-cover object-bottom scale-110 motion-safe:hover:scale-[1.20] transition-transform duration-1000 origin-bottom" sizes="(max-width: 768px) 33vw, 20vw" />
                                <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                            </div>

                            {/* 4. Bottom Left Box (1x1) */}
                            <div className="relative col-span-1 row-span-1 overflow-hidden border border-white/10 grayscale contrast-110 group-hover:grayscale-0 transition-all duration-700 delay-200">
                                <Image src="/images/room_d_1.jpg" alt={`${SITE_NAME_KO} D룸`} fill className="object-cover scale-125 motion-safe:hover:scale-[1.35] transition-transform duration-1000 origin-center" sizes="(max-width: 768px) 33vw, 20vw" />
                                <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                            </div>

                            {/* 5. Bottom Right Wide Box (2x1) */}
                            <div className="relative col-span-2 row-span-1 overflow-hidden border border-white/10 grayscale contrast-110 group-hover:grayscale-0 transition-all duration-700 delay-300">
                                <Image src="/images/room_b_3.jpg" alt={`${SITE_NAME_KO} B룸`} fill className="object-cover motion-safe:hover:scale-105 transition-transform duration-1000 origin-center" sizes="(max-width: 768px) 66vw, 40vw" />
                                <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                            </div>
                        </div>

                        {/* Subtle Architectural Framing */}
                        <div className="absolute -inset-4 md:-inset-5 border border-white/10 pointer-events-none z-[-1]" />
                        <div
                            aria-hidden="true"
                            className="mt-5 text-right text-4xl sm:text-5xl md:text-6xl font-black text-white/[0.06] pointer-events-none uppercase tracking-[0.22em] select-none leading-none"
                        >
                            PRODUCER
                        </div>
                    </motion.div>
                </div>

                {/* 4-Pillar Editorial Directory */}
                <div className="mt-24 md:mt-32 pt-12 border-t border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 border border-white/10">
                        {STUDIO_PILLARS.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="group bg-[#080808] hover:bg-neutral-900/90 p-7 md:p-8 flex flex-col justify-between min-h-[168px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                            >
                                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
                                    <span>{item.num}</span>
                                    <span
                                        aria-hidden="true"
                                        className="text-neutral-500 group-hover:text-white motion-safe:group-hover:translate-x-1 transition-all"
                                    >
                                        →
                                    </span>
                                </div>
                                <div className="mt-8 space-y-1.5">
                                    <p className="text-xl font-black uppercase tracking-tight text-white">
                                        {item.title}
                                    </p>
                                    <p className="text-xs text-neutral-400 break-keep">
                                        {item.desc}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
