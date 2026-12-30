import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CopyAddressButton from "./CopyAddressButton";
import { requireSiteSettings } from "@/lib/site-settings-server";
import { mapEmbedUrl } from "@/lib/site-settings";
import { publicPageMetadata, PUBLIC_SECTIONS } from "@/lib/public-metadata";
import { SITE_NAME_LINES, SITE_NAME_TEXT } from "@/config/site";

export const metadata = publicPageMetadata(PUBLIC_SECTIONS.contact);

export default async function ContactPage() {
    const { settings } = await requireSiteSettings();
    return (
        <main id="main-content" className="bg-white min-h-screen text-black font-sans">
            <Header />

            <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-40 pb-24 md:pt-48 md:pb-32">
                <h1 id="page-title" tabIndex={-1} data-page-path="/contact" className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-16 md:mb-24 text-center">
                    CONTACT
                </h1>

                {/* Contact Info List — Clean 3-Column Monolith Bar */}
                <div className="flex flex-col space-y-12 md:space-y-0 md:flex-row md:justify-between border-b border-black/10 pb-16 md:pb-24">
                    <div className="flex flex-col md:flex-row md:gap-16 w-full">
                        <div className="md:w-1/3 mb-6 md:mb-0">
                            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight leading-tight">
                                {SITE_NAME_LINES[0]}
                                <br />
                                {SITE_NAME_LINES[1]}
                            </h2>
                        </div>

                        <div className="md:w-1/3 flex flex-col gap-2 mb-8 md:mb-0">
                            <div className="flex items-start gap-3">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1 shrink-0 text-black/40" aria-hidden="true">
                                    <path d="M12 21C16 16.8 19 12.8467 19 9C19 5.13401 15.866 2 12 2C8.13401 2 5 5.13401 5 9C5 12.8467 8 16.8 12 21Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M12 11C13.1046 11 14 10.1046 14 9C14 7.89543 13.1046 7 12 7C10.8954 7 10 7.89543 10 9C10 10.1046 10.8954 11 12 11Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <div>
                                    <p className="text-sm md:text-base font-medium text-[#111] break-keep leading-relaxed tracking-tight">
                                        {settings.addressKo}
                                    </p>
                                    <p className="text-sm font-normal text-[#666] mt-2 tracking-wide">
                                        {settings.addressEn}
                                    </p>
                                    <CopyAddressButton address={settings.addressKo} />
                                </div>
                            </div>
                        </div>

                        <div className="md:w-1/3 flex items-start gap-3">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1 shrink-0 text-black/40" aria-hidden="true">
                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <div className="space-y-3">
                                <a href={`tel:${settings.phone}`} className="block text-sm md:text-base font-medium text-[#111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-sm">
                                    {settings.phone}
                                </a>
                                <a
                                    href={settings.naverReservationUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 hover:text-black border-b border-black/20 hover:border-black pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                >
                                    Naver Reservation ↗
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Map Area — opacity-100 eliminates fallback text bleed-through */}
                <div className="mt-16 w-full aspect-square md:aspect-[21/9] bg-neutral-100 overflow-hidden relative border border-black/10">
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
                </div>

                {/* 지도 안의 확대·이동 버튼을 가리지 않도록 프레임 바깥에 둔다. */}
                <div className="mt-5 flex justify-end">
                    <a
                        href={settings.naverMapPlaceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 hover:text-black border-b border-black/20 hover:border-black pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                        Open in Naver Map ↗
                    </a>
                </div>
            </div>

            <Footer />
        </main>
    );
}
