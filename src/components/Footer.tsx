"use client";

import Link from "next/link";
import { SITE_NAME, SITE_NAME_LINES } from "@/config/site";
import { useSiteSettings } from "@/components/SiteSettingsProvider";

const FOOTER_LINKS = [
    { href: "/studio", label: "STUDIO" },
    { href: "/works", label: "WORKS" },
    { href: "/crew", label: "CREW" },
    { href: "/class", label: "CLASS" },
    { href: "/contact", label: "CONTACT" },
] as const;

export default function Footer() {
    const { addressKo, phone, instagramUrl, naverReservationUrl, blogUrl } = useSiteSettings();
    const year = new Date().getFullYear();

    return (
        <footer id="contact" className="bg-[#080808] text-white pt-24 pb-12 border-t border-white/10">
            <div className="container mx-auto px-6 lg:px-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b border-white/10">
                    {/* Brand Wordmark */}
                    <div className="lg:col-span-6 space-y-5">
                        <p className="text-4xl sm:text-5xl md:text-7xl font-black uppercase tracking-tighter leading-[0.95]">
                            {SITE_NAME_LINES[0]}
                            <br />
                            {SITE_NAME_LINES[1]}
                        </p>
                        <p className="text-xs font-mono tracking-[0.25em] text-neutral-400 uppercase">
                            Recording • Mixing • Mastering • Music Class
                        </p>
                    </div>

                    {/* Quick Navigation */}
                    <div className="lg:col-span-3 space-y-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-neutral-500">
                            Navigation
                        </p>
                        <ul className="space-y-2.5 text-sm">
                            {FOOTER_LINKS.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="text-neutral-300 hover:text-white font-semibold tracking-[0.15em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-sm"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Location & Direct Channels */}
                    <div className="lg:col-span-3 space-y-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-neutral-500">
                            Studio &amp; Connect
                        </p>
                        <div className="space-y-2 text-sm text-neutral-300 leading-relaxed break-keep">
                            <p>{addressKo}</p>
                            <p>
                                <a
                                    href={`tel:${phone}`}
                                    className="font-mono text-neutral-300 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm"
                                >
                                    {phone}
                                </a>
                            </p>
                        </div>
                        <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold uppercase tracking-[0.18em]">
                            <a
                                href={naverReservationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-white border-b border-white/40 pb-0.5 hover:border-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm"
                            >
                                Reservation ↗
                            </a>
                            <a
                                href={instagramUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-neutral-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm"
                            >
                                Instagram ↗
                            </a>
                            <a
                                href={blogUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-neutral-400 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm"
                            >
                                Blog ↗
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-neutral-500">
                    <p className="font-mono">
                        © {year} {SITE_NAME}. All rights reserved.
                    </p>
                    <p className="tracking-widest uppercase text-[11px] text-neutral-500">
                        Seoul, Korea
                    </p>
                </div>
            </div>
        </footer>
    );
}
