"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";
import { motion } from "motion/react";
import Link from "next/link";
import Image from "@/components/CmsImage";
import type { CrewMemberDetail } from "@/types/sanity";
import { publicContentKey } from "@/lib/public-content-key";

export default function CrewDetailClient({ member, path }: { member: CrewMemberDetail; path: string }) {
    const { transitionFor } = usePublicMotion();

    return (
        <div className="relative">
            {/* Hero Profile Section */}
            <section className="pt-32 lg:pt-40 pb-20 px-6 md:px-12 flex flex-col items-center justify-center bg-[#080808] text-white relative">
                <div className="w-full max-w-6xl mb-10 flex justify-start">
                    <Link
                        href="/crew"
                        className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.22em] text-neutral-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        <span aria-hidden="true">←</span>
                        All Crew
                    </Link>
                </div>

                <motion.div
                    data-public-motion
                    id="page-title"
                    tabIndex={-1}
                    data-page-path={path}
                    role="group"
                    aria-label={`${member.name} (${member.role})`}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={transitionFor({ duration: 0.75 })}
                    className="flex flex-col items-center max-w-4xl text-center relative z-10 w-full"
                >
                    <div className="w-36 sm:w-44 aspect-[3/4] overflow-hidden shadow-2xl mb-8 border border-white/15 relative group bg-neutral-900">
                        {member.imageUrl && (
                            <Image
                                src={member.imageUrl}
                                alt={`${member.name} 프로필 사진`}
                                fill
                                sizes="(min-width: 640px) 176px, 144px"
                                className="object-cover grayscale transition-all duration-700 motion-safe:group-hover:scale-105 group-hover:grayscale-0"
                            />
                        )}
                    </div>

                    <p className="text-xs font-mono font-bold tracking-[0.35em] text-neutral-400 uppercase mb-4">
                        {member.role}
                    </p>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-2 flex flex-col items-center uppercase">
                        {member.name}
                        {member.koName && (
                            <span className="text-base md:text-xl font-medium text-neutral-300 mt-3 tracking-[0.2em] normal-case">
                                {member.koName}
                            </span>
                        )}
                    </h1>
                </motion.div>
            </section>

            {/* Resume / Profile Content Section */}
            <section className="py-24 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto space-y-20">
                {member.sections?.map((section, index) => {
                    const isFirst = index === 0;
                    const dividerClass = !isFirst ? "border-t border-black/10 pt-16 lg:pt-20" : "";

                    if (section._type === "aboutSection") {
                        return (
                            <motion.div
                                transition={transitionFor({})}
                                data-public-motion
                                key={publicContentKey(section._key, index)}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className={`flex flex-col lg:flex-row pb-8 lg:pb-12 ${dividerClass}`}
                            >
                                <div className="w-full lg:w-1/3 mb-6 lg:mb-0">
                                    <h2 className="text-xl md:text-2xl font-black uppercase tracking-[0.18em] text-black flex items-center">
                                        <span className="w-[3px] h-5 bg-black mr-4"></span>
                                        ABOUT
                                    </h2>
                                </div>
                                <div className="w-full lg:w-2/3">
                                    <p className="text-base md:text-lg text-neutral-800 font-normal leading-[1.85] break-keep whitespace-pre-wrap text-pretty">
                                        {section.text}
                                    </p>
                                </div>
                            </motion.div>
                        );
                    }

                    if (section._type === "discographySection") {
                        return (
                            <motion.div
                                transition={transitionFor({})}
                                data-public-motion
                                key={publicContentKey(section._key, index)}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className={`flex flex-col lg:flex-row pb-8 lg:pb-12 ${dividerClass}`}
                            >
                                <div className="w-full lg:w-1/3 mb-8 lg:mb-0">
                                    <h2 className="text-xl md:text-2xl font-black uppercase tracking-[0.18em] text-black flex items-center">
                                        <span className="w-[3px] h-5 bg-black mr-4"></span>
                                        DISCOGRAPHY
                                    </h2>
                                </div>
                                <div className="w-full lg:w-2/3">
                                    <div className="flex flex-col space-y-14">
                                        {section.years?.map((group, idx) => (
                                            <div key={publicContentKey(group._key, idx)} className="flex flex-col md:flex-row gap-4 md:gap-8 items-start">
                                                <div className="w-full md:w-24 shrink-0">
                                                    <p className="text-2xl md:text-3xl font-black font-mono tracking-tight text-black tabular-nums leading-none">
                                                        {group.year}
                                                    </p>
                                                </div>
                                                <div className="w-full flex-grow space-y-3">
                                                    {group.tracks?.map((track, i) => (
                                                        <div key={publicContentKey(track._key, i)} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-black/10 pb-3">
                                                            <h3 className="text-base md:text-lg font-bold text-neutral-900 tracking-tight break-keep">
                                                                {track.title}
                                                            </h3>
                                                            {track.desc && (
                                                                <span className="text-xs font-mono font-medium text-neutral-500 uppercase tracking-wider shrink-0">
                                                                    {track.desc}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    }

                    if (section._type === "careerSection") {
                        return (
                            <motion.div
                                transition={transitionFor({})}
                                data-public-motion
                                key={publicContentKey(section._key, index)}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className={`flex flex-col lg:flex-row pb-8 lg:pb-12 ${dividerClass}`}
                            >
                                <div className="w-full lg:w-1/3 mb-8 lg:mb-0">
                                    <h2 className="text-xl md:text-2xl font-black uppercase tracking-[0.18em] text-black flex items-center">
                                        <span className="w-[3px] h-5 bg-black mr-4"></span>
                                        CAREER
                                    </h2>
                                </div>
                                <div className="w-full lg:w-2/3 space-y-8">
                                    {section.items?.map((item, idx) => (
                                        <div key={publicContentKey(item._key, idx)} className="relative pl-6 md:pl-8 border-l border-black/20">
                                            <span className="absolute -left-[3px] top-2 w-[5px] h-[5px] bg-black"></span>
                                            <p className="text-xs font-mono font-semibold text-neutral-500 tracking-widest mb-1.5 tabular-nums">
                                                {item.date}
                                            </p>
                                            <h3 className="text-base md:text-lg font-bold text-neutral-900 tracking-tight mb-1 break-keep">
                                                {item.title}
                                            </h3>
                                            {item.desc && (
                                                <p className="text-neutral-600 font-normal text-sm md:text-base leading-relaxed break-keep">
                                                    {item.desc}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        );
                    }

                    if (section._type === "awardsAndActivitiesSection") {
                        return (
                            <motion.div
                                transition={transitionFor({})}
                                data-public-motion
                                key={publicContentKey(section._key, index)}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className={`flex flex-col lg:flex-row pb-8 lg:pb-12 ${dividerClass}`}
                            >
                                <div className="w-full lg:w-1/3 mb-8 lg:mb-0">
                                    <h2 className="text-xl md:text-2xl font-black uppercase tracking-[0.18em] text-black flex items-stretch">
                                        <span className="w-[3px] self-stretch bg-black mr-4"></span>
                                        <span>AWARDS &amp; ACTIVITIES</span>
                                    </h2>
                                </div>
                                <div className="w-full lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-12">
                                    {section.awards && section.awards.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-mono font-bold tracking-[0.22em] text-neutral-500 uppercase mb-5 pb-2 border-b border-black/15">
                                                Awards
                                            </h3>
                                            <ul className="space-y-4">
                                                {section.awards.map((item, idx) => (
                                                    <li key={publicContentKey(item._key, idx)} className="flex gap-4">
                                                        <span className="text-xs font-mono font-semibold text-neutral-500 mt-0.5 shrink-0 tabular-nums">{item.date}</span>
                                                        <span className="text-sm md:text-base font-medium text-neutral-900 break-keep">{item.title}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {section.activities && section.activities.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-mono font-bold tracking-[0.22em] text-neutral-500 uppercase mb-5 pb-2 border-b border-black/15">
                                                Activities
                                            </h3>
                                            <ul className="space-y-4">
                                                {section.activities.map((item, idx) => (
                                                    <li key={publicContentKey(item._key, idx)} className="flex gap-4">
                                                        <span className="text-xs font-mono font-semibold text-neutral-500 mt-0.5 shrink-0 tabular-nums">{item.date}</span>
                                                        <span className="text-sm md:text-base font-medium text-neutral-900 break-keep">{item.title}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        );
                    }

                    if (section._type === "educationSection") {
                        return (
                            <motion.div
                                transition={transitionFor({})}
                                data-public-motion
                                key={publicContentKey(section._key, index)}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className={`flex flex-col lg:flex-row pb-8 lg:pb-12 ${dividerClass}`}
                            >
                                <div className="w-full lg:w-1/3 mb-8 lg:mb-0">
                                    <h2 className="text-xl md:text-2xl font-black uppercase tracking-[0.18em] text-black flex items-center">
                                        <span className="w-[3px] h-5 bg-black mr-4"></span>
                                        EDUCATION
                                    </h2>
                                </div>
                                <div className="w-full lg:w-2/3">
                                    <ul className="space-y-4 text-sm md:text-base text-neutral-800 font-semibold">
                                        {section.items?.map((item: string, idx: number) => (
                                            <li key={idx} className="flex items-start">
                                                <span className="mt-2 mr-4 flex-shrink-0 w-2 h-[1.5px] bg-black/50"></span>
                                                <span className="break-keep">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </motion.div>
                        );
                    }

                    if (section._type === "certificationsSection") {
                        return (
                            <motion.div
                                transition={transitionFor({})}
                                data-public-motion
                                key={publicContentKey(section._key, index)}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className={`flex flex-col lg:flex-row pb-8 lg:pb-12 ${dividerClass}`}
                            >
                                <div className="w-full lg:w-1/3 mb-8 lg:mb-0">
                                    <h2 className="text-xl md:text-2xl font-black uppercase tracking-[0.18em] text-black flex items-center">
                                        <span className="w-[3px] h-5 bg-black mr-4"></span>
                                        CERTIFICATIONS
                                    </h2>
                                </div>
                                <div className="w-full lg:w-2/3 space-y-4">
                                    {section.items?.map((item: string, idx: number) => (
                                        <p key={idx} className="flex items-start text-sm md:text-base font-semibold text-neutral-800">
                                            <span className="mt-2 mr-4 flex-shrink-0 w-2 h-[1.5px] bg-black/50"></span>
                                            <span className="break-keep">{item}</span>
                                        </p>
                                    ))}
                                </div>
                            </motion.div>
                        );
                    }

                    return null;
                })}

                {/* Bottom Return Navigation */}
                <div className="pt-12 border-t border-black/10 flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href="/crew"
                        className="inline-flex items-center gap-3 px-7 py-3.5 border border-black/20 text-xs font-bold uppercase tracking-[0.22em] text-black hover:bg-black hover:text-white hover:border-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
                    >
                        <span aria-hidden="true">←</span>
                        Back to Crew
                    </Link>
                    <Link
                        href="/contact"
                        className="inline-flex items-center gap-3 px-7 py-3.5 bg-black text-white text-xs font-bold uppercase tracking-[0.22em] hover:bg-neutral-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
                    >
                        프로젝트 · 레슨 문의 →
                    </Link>
                </div>
            </section>
        </div>
    );
}
