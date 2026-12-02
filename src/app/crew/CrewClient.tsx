"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";
import { motion } from "motion/react";
import Link from "next/link";
import Image from "@/components/CmsImage";
import type { CrewMemberSummary } from "@/types/sanity";
import { externalHttpUrl } from "@/lib/content-urls";
import { publicDetailPath } from "@/lib/public-routes";

export default function CrewClient({ members }: { members: CrewMemberSummary[] }) {
    const { transitionFor } = usePublicMotion();
    const publicMembers = members.filter((member) => publicDetailPath("crew", member.slug) !== null);

    return (
        <section className="pt-36 md:pt-44 pb-28 px-6 lg:px-12 mx-auto max-w-7xl">
            {/* Section Header */}
            <motion.div
                data-public-motion
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={transitionFor({ duration: 0.7 })}
                className="mb-16 md:mb-20 border-b border-black/15 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4"
            >
                <div className="border-l-4 border-black pl-5">
                    <p className="text-[11px] font-mono tracking-[0.3em] uppercase text-neutral-500 mb-2">
                        PRODUCERS &amp; ENGINEERS
                    </p>
                    <h1 id="page-title" tabIndex={-1} data-page-path="/crew" className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-black">
                        OUR CREW
                    </h1>
                </div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-500 tabular-nums">
                    {String(publicMembers.length).padStart(2, "0")} MEMBERS
                </p>
            </motion.div>

            {/* Grid Layout for Crew (Balanced 3-col desktop grid) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-12 gap-x-6 lg:gap-y-16 lg:gap-x-8">
                {publicMembers.length === 0 && (
                    <p className="col-span-full py-20 text-center text-neutral-500">등록된 크루가 없습니다.</p>
                )}
                {publicMembers.map((member, index) => (
                    <motion.div
                        data-public-motion
                        key={member.slug}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={transitionFor({ duration: 0.65, delay: Math.min(index * 0.1, 0.4) })}
                        className="group flex flex-col"
                    >
                        {/* Image Container */}
                        <div className="relative aspect-[3/4] w-full bg-neutral-100 border border-black/10 overflow-hidden mb-5">
                            <Link
                                href={publicDetailPath("crew", member.slug)!}
                                aria-label={`${member.name} 프로필 보기`}
                                className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                            />

                            {member.imageUrl && (
                                <Image
                                    src={member.imageUrl}
                                    alt={member.name}
                                    fill
                                    sizes="(min-width: 1280px) 380px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                    className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]"
                                />
                            )}

                            {/* Editorial Hover Overlay */}
                            <div aria-hidden="true" className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-6 pointer-events-none text-center">
                                <span className="px-5 py-2.5 border border-white/70 text-white text-[11px] font-mono font-bold uppercase tracking-[0.25em]">
                                    View Profile →
                                </span>
                            </div>

                            {/* hover가 없는 기기에서도 SNS를 발견할 수 있게 별도 표시한다. */}
                            <div className="absolute bottom-4 left-4 right-4 md:bottom-5 md:left-5 md:right-5 z-20 flex flex-wrap items-center gap-2.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300 pointer-events-none">
                                {member.links && member.links.map((link, i) => {
                                    const href = externalHttpUrl(link.url);
                                    if (!href) return null;
                                    const hostname = new URL(href).hostname;
                                    const matches = (domain: string) => hostname === domain || hostname.endsWith(`.${domain}`);
                                    const platform = matches("instagram.com") ? "Instagram" : matches("youtube.com") || matches("youtu.be") ? "YouTube" : matches("soundcloud.com") ? "SoundCloud" : matches("spotify.com") ? "Spotify" : "SNS";
                                    return (
                                        <a
                                            key={i}
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${member.name} ${platform}`}
                                            className="relative text-white motion-safe:hover:scale-110 transition-transform flex shrink-0 items-center justify-center w-8 h-8 rounded-sm bg-black/75 pointer-events-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                        >
                                            {link.iconUrl ? (
                                                <span className="relative w-5 h-5 md:w-6 md:h-6">
                                                    <Image src={link.iconUrl} alt="" fill sizes="24px" className="object-contain" />
                                                </span>
                                            ) : (
                                                <span className="text-[9px] font-mono font-bold uppercase tracking-tight">
                                                    {platform.slice(0, 2)}
                                                </span>
                                            )}
                                        </a>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Persistent Name & Role Below Portrait */}
                        <div className="flex flex-col space-y-1">
                            <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-neutral-500 truncate">
                                {member.role}
                            </p>
                            <Link
                                href={publicDetailPath("crew", member.slug)!}
                                className="font-black text-xl md:text-2xl tracking-tight text-black group-hover:text-neutral-600 transition-colors duration-300 w-full truncate text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                            >
                                <h2 className="truncate uppercase">{member.name}</h2>
                            </Link>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
