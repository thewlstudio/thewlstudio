"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";
import { motion } from "motion/react";
import Image from "@/components/CmsImage";
import { HOME_INTRO_SLOTS, type HomeIntroImages } from "@/lib/home-intro-images";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import Lines from "@/components/Lines";
import { SITE_NAME, SITE_NAME_KO } from "@/config/site";

/** 관리 화면에서 바꾼 사진이 있으면 그것을, 없으면 원래 사진을 쓴다. 칸의 크기·확대 효과는 그대로 둔다. */
function introPhoto(images: HomeIntroImages | undefined, index: number) {
    const slot = HOME_INTRO_SLOTS[index];
    const custom = images?.[slot.key];
    return custom ? { src: custom, alt: `${SITE_NAME_KO} 소개 사진 ${index + 1}` } : { src: slot.defaultSrc, alt: `${SITE_NAME_KO} ${slot.defaultAlt}` };
}

export default function About({ images }: { images?: HomeIntroImages }) {
    const { transitionFor } = usePublicMotion();
    const { homeHeadline, homeIntro } = useSiteSettings();
    const photos = HOME_INTRO_SLOTS.map((_, i) => introPhoto(images, i));
    const paragraphs = homeIntro.split(/\n{2,}/).filter((p) => p.trim());

    return (
        <section id="about" className="scroll-mt-20 relative w-full py-32 bg-black text-white px-6 lg:px-24">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
                {/* Text Column */}
                <motion.div
                    data-public-motion
                    initial={{ opacity: 0, x: -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={transitionFor({ duration: 0.8 })}
                    className="flex flex-col space-y-8"
                >
                    <div className="space-y-4">
                        <p className="text-sm tracking-[0.3em] text-neutral-400 font-semibold uppercase">{SITE_NAME}</p>
                        <h2 className="text-4xl md:text-6xl font-black tracking-tighter shrink-0 pt-2 break-keep text-balance">
                            <Lines text={homeHeadline} always />
                        </h2>
                    </div>

                    <div className="text-lg md:text-[1.15rem] lg:text-[1.25rem] text-neutral-400 font-light leading-[1.8] tracking-wide space-y-4 break-keep text-pretty">
                        {paragraphs.map((para, i) => (
                            <p key={i}>
                                <Lines text={para} />
                            </p>
                        ))}
                    </div>
                </motion.div>

                {/* Image Collage Column */}
                <motion.div
                    data-public-motion
                    initial={{ opacity: 0, scale: 0.96 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={transitionFor({ duration: 0.8, delay: 0.15 })}
                    className="relative w-full max-w-xl mx-auto xl:max-w-2xl"
                >
                    <div className="grid grid-cols-3 grid-rows-3 gap-3 md:gap-4 h-[500px] md:h-[600px] group">
                        {/* 1. Large Main Box (2x2) */}
                        <div className="relative col-span-2 row-span-2 overflow-hidden shadow-2xl grayscale group-hover:grayscale-0 transition-all duration-700">
                            <Image src={photos[0].src} alt={photos[0].alt} fill className="object-cover motion-safe:hover:scale-105 transition-transform duration-1000 origin-center" sizes="(max-width: 768px) 66vw, 40vw" />
                            <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                        </div>

                        {/* 2. Top Right Box (1x1) */}
                        <div className="relative col-span-1 row-span-1 overflow-hidden shadow-2xl grayscale group-hover:grayscale-0 transition-all duration-700 delay-75">
                            <Image src={photos[1].src} alt={photos[1].alt} fill className="object-cover scale-125 motion-safe:hover:scale-[1.35] transition-transform duration-1000 origin-center" sizes="(max-width: 768px) 33vw, 20vw" />
                            <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                        </div>

                        {/* 3. Mid Right Box (1x1) */}
                        <div className="relative col-span-1 row-span-1 overflow-hidden shadow-2xl grayscale group-hover:grayscale-0 transition-all duration-700 delay-150">
                            <Image src={photos[2].src} alt={photos[2].alt} fill className="object-cover object-bottom scale-110 motion-safe:hover:scale-[1.20] transition-transform duration-1000 origin-bottom" sizes="(max-width: 768px) 33vw, 20vw" />
                            <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                        </div>

                        {/* 4. Bottom Left Box (1x1) */}
                        <div className="relative col-span-1 row-span-1 overflow-hidden shadow-2xl grayscale group-hover:grayscale-0 transition-all duration-700 delay-200">
                            <Image src={photos[3].src} alt={photos[3].alt} fill className="object-cover scale-125 motion-safe:hover:scale-[1.35] transition-transform duration-1000 origin-center" sizes="(max-width: 768px) 33vw, 20vw" />
                            <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                        </div>

                        {/* 5. Bottom Right Wide Box (2x1) */}
                        <div className="relative col-span-2 row-span-1 overflow-hidden shadow-2xl grayscale group-hover:grayscale-0 transition-all duration-700 delay-300">
                            <Image src={photos[4].src} alt={photos[4].alt} fill className="object-cover motion-safe:hover:scale-105 transition-transform duration-1000 origin-center" sizes="(max-width: 768px) 66vw, 40vw" />
                            <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
