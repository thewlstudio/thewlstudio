import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CopyAddressButton from "./CopyAddressButton";
import { getSiteSettings } from "@/lib/site-settings-server";
import { mapEmbedUrl } from "@/lib/site-settings";
import { publicPageMetadata, PUBLIC_SECTIONS } from "@/lib/public-metadata";
import { SITE_NAME_LINES, SITE_NAME_TEXT } from "@/config/site";

export const metadata = publicPageMetadata(PUBLIC_SECTIONS.contact);

export default async function ContactPage() {
    const settings = await getSiteSettings();
    return (
        <main id="main-content" className="bg-white min-h-screen text-black font-sans">
            <Header />

            <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-36 pb-24 md:pt-44 md:pb-32">
                {/* Page Header */}
                <div className="border-b border-black/15 pb-8 mb-14 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="border-l-4 border-black pl-5">
                        <p className="text-[11px] font-mono tracking-[0.3em] uppercase text-neutral-500 mb-2">
                            VISIT &amp; INQUIRY
                        </p>
                        <h1 id="page-title" tabIndex={-1} data-page-path="/contact" className="text-4xl md:text-6xl font-black uppercase tracking-tighter">
                            CONTACT
                        </h1>
                    </div>
                    <p className="text-sm text-neutral-600 break-keep max-w-md">
                        레코딩·믹싱·마스터링, 24시간 연습실 예약 및 음악 클래스 상담을 도와드립니다.
                    </p>
                </div>

                {/* Contact Info & Quick Channels Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 border-b border-black/10 pb-14 md:pb-16">
                    {/* Column 1: Location */}
                    <div className="space-y-4">
                        <h2 className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-neutral-500">
                            {SITE_NAME_LINES[0]} {SITE_NAME_LINES[1]} · Location
                        </h2>
                        <div className="flex items-start gap-3">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1 shrink-0 text-black/50" aria-hidden="true">
                                <path d="M12 21C16 16.8 19 12.8467 19 9C19 5.13401 15.866 2 12 2C8.13401 2 5 5.13401 5 9C5 12.8467 8 16.8 12 21Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M12 11C13.1046 11 14 10.1046 14 9C14 7.89543 13.1046 7 12 7C10.8954 7 10 7.89543 10 9C10 10.1046 10.8954 11 12 11Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <div className="space-y-1.5">
                                <p className="text-base font-semibold text-[#111] break-keep leading-relaxed tracking-tight">
                                    {settings.addressKo}
                                </p>
                                <p className="text-xs font-mono text-neutral-500 leading-relaxed">
                                    {settings.addressEn}
                                </p>
                                <CopyAddressButton address={settings.addressKo} />
                            </div>
                        </div>
                    </div>

                    {/* Column 2: Direct Contact */}
                    <div className="space-y-4">
                        <p className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-neutral-500">
                            Direct Contact
                        </p>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 text-black/50" aria-hidden="true">
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <a href={`tel:${settings.phone}`} className="text-base font-mono font-bold text-[#111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-sm">
                                    {settings.phone}
                                </a>
                            </div>
                            <p className="text-xs text-neutral-500 leading-relaxed break-keep">
                                연습실은 24시간 연중무휴 운영되며, 레코딩·믹싱·클래스 상담은 전화 또는 인스타그램 DM으로 문의하실 수 있습니다.
                            </p>
                        </div>
                    </div>

                    {/* Column 3: Reservation & Social Channels */}
                    <div className="space-y-4">
                        <p className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-neutral-500">
                            Reservation &amp; Channels
                        </p>
                        <div className="flex flex-col gap-3">
                            <a
                                href={settings.naverReservationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-between px-5 py-3.5 bg-black text-white text-xs font-bold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                            >
                                <span>네이버 공간 · 레슨 예약</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                            <div className="grid grid-cols-2 gap-3">
                                <a
                                    href={settings.instagramUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 border border-black/15 text-xs font-bold uppercase tracking-[0.16em] text-black hover:bg-black hover:text-white hover:border-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                >
                                    Instagram ↗
                                </a>
                                <a
                                    href={settings.blogUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 border border-black/15 text-xs font-bold uppercase tracking-[0.16em] text-black hover:bg-black hover:text-white hover:border-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                >
                                    Naver Blog ↗
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Map Area */}
                <div className="mt-12 w-full aspect-square md:aspect-[21/9] bg-neutral-100 overflow-hidden relative border border-black/10 group">
                    {/* 지도 로드 실패 시 폴백 텍스트 */}
                    <div className="absolute inset-0 flex items-center justify-center text-neutral-600 text-sm font-medium">
                        {settings.addressKo}
                    </div>
                    <iframe
                        src={mapEmbedUrl(settings.mapQuery)}
                        className="w-full h-full border-0 absolute top-0 left-0 bg-neutral-100 grayscale opacity-100"
                        title={`${SITE_NAME_TEXT} 위치 지도`}
                        allowFullScreen
                        loading="lazy"
                    ></iframe>

                    {/* External Link Button */}
                    <div className="absolute bottom-5 right-5 flex flex-col gap-3 z-10">
                        <a
                            href={settings.naverMapPlaceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white text-black px-5 py-3 font-bold text-xs uppercase tracking-[0.2em] shadow-md hover:bg-black hover:text-white transition-colors border border-black/15 flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                        >
                            Open in Naver Map ↗
                        </a>
                    </div>
                </div>
            </div>

            <Footer />
        </main>
    );
}
