"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";
import { motion } from "motion/react";
import Image from "next/image";
import { usePrefersReducedMotion } from "./SmoothScroll";
import { SITE_NAME, SITE_NAME_KO } from "@/config/site";

export default function Hero() {
    const { transitionFor } = usePublicMotion();
    const prefersReducedMotion = usePrefersReducedMotion();
    // 동작 줄이기 설정 시 무한 반복 애니메이션을 정지 상태로 대체
    const scrollIndicatorAnimation = prefersReducedMotion
        ? { scaleY: 1 }
        : { scaleY: [0, 1, 0], transformOrigin: ["top", "top", "bottom"] };
    const scrollIndicatorTransition = prefersReducedMotion
        ? { duration: 0 }
        : { duration: 2, repeat: Infinity, ease: "easeInOut" as const };

    return (
        <div className="w-full">
            {/* Section 1: Pure Monolith Giant Logo */}
            <section
                id="page-title"
                tabIndex={-1}
                data-page-path="/"
                aria-label={SITE_NAME}
                style={{ outlineOffset: "-4px" }}
                className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-black"
            >
                {/* Background Logo — main visual centerpiece */}
                <div className="absolute inset-0 z-0 scale-125 md:scale-110">
                    <Image
                        src="/images/studio_logo_2.png"
                        alt={`${SITE_NAME_KO} 로고`}
                        fill
                        className="object-contain"
                        sizes="100vw"
                        priority
                        fetchPriority="high"
                    />
                </div>

                {/* Subtle bottom edge vignette only, keeping logo & Isaiah 9:2 crisp */}
                <div className="absolute inset-x-0 bottom-0 h-40 z-10 bg-gradient-to-t from-black to-transparent pointer-events-none" />

                {/* Scroll indicator */}
                <motion.div
                    data-public-motion
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center justify-center opacity-70"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={transitionFor({ delay: 0.6, duration: 1 })}
                >
                    <span className="text-[10px] tracking-widest text-white uppercase mb-2">Scroll</span>
                    <motion.div
                        data-public-motion
                        className="w-[1px] h-16 bg-white"
                        animate={scrollIndicatorAnimation}
                        transition={transitionFor(scrollIndicatorTransition)}
                    />
                </motion.div>
            </section>

            {/* Section 2: Catchphrase only */}
            <section className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-black text-center px-4 border-t border-white/5">
                <motion.div
                    data-public-motion
                    initial={{ opacity: 0, y: 36 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={transitionFor({ duration: 0.9, ease: "easeOut" })}
                >
                    <h1 className="text-4xl md:text-7xl font-black tracking-tighter text-white uppercase mb-6 text-balance">
                        Record Your Sound
                    </h1>
                    <p className="text-sm md:text-xl text-neutral-400 font-light tracking-widest uppercase">
                        Recording Music Studio • KOREA
                    </p>
                </motion.div>

                {/* Scroll indicator */}
                <motion.div
                    data-public-motion
                    className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center justify-center opacity-70"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={transitionFor({ delay: 0.6, duration: 1 })}
                >
                    <span className="text-[10px] tracking-widest text-white uppercase mb-2">Scroll</span>
                    <motion.div
                        data-public-motion
                        className="w-[1px] h-16 bg-white"
                        animate={scrollIndicatorAnimation}
                        transition={transitionFor(scrollIndicatorTransition)}
                    />
                </motion.div>
            </section>
        </div>
    );
}
