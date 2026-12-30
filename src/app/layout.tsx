import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { getSiteSettings } from "@/lib/site-settings-server";
import { organizationId, serializeJsonLd } from "@/lib/json-ld";
import SkipLink from "@/components/SkipLink";
import PageNavigationFocus from "@/components/PageNavigationFocus";
import PreviewBanner from "@/components/PreviewBanner";
import { SITE_DESCRIPTION, SITE_NAME, SITE_NAME_KO, getSiteUrl } from "@/config/site";
import { PUBLIC_LOGO, PUBLIC_SHARE_IMAGE } from "@/lib/public-metadata";
import { isManagedPreview } from "@/lib/manage-preview";

const pretendard = localFont({
  src: "../../public/fonts/PretendardVariable.woff2",
  display: "swap",
  weight: "45 920",
  variable: "--font-pretendard",
});

const baseMetadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  icons: {
    icon: "/images/studio_logo.jpg",
    apple: "/images/studio_logo.jpg",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: getSiteUrl(),
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ ...PUBLIC_SHARE_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [PUBLIC_SHARE_IMAGE.url],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  if (!(await isManagedPreview())) return baseMetadata;
  // 인증된 미리보기의 검색 방지는 하위 공개 페이지에도 상속된다.
  return { ...baseMetadata, robots: { index: false, follow: false, nocache: true } };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const baseUrl = getSiteUrl();
  return (
    <html lang="ko">
      <body className={`${pretendard.variable} ${pretendard.className} min-h-screen bg-black text-white selection:bg-white selection:text-black`}>
        <SkipLink />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd({
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id": organizationId(baseUrl),
            name: SITE_NAME,
            alternateName: SITE_NAME_KO,
            url: baseUrl,
            logo: `${baseUrl}${PUBLIC_LOGO.url}`,
            description: SITE_DESCRIPTION,
            // 자유 입력 주소를 시·구로 추측 분할하지 않고 공개된 전체 주소를 전달한다.
            address: { "@type": "PostalAddress", streetAddress: settings.addressKo },
            telephone: settings.phone,
          }) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": `${baseUrl}/#website`,
            url: baseUrl,
            name: SITE_NAME,
            publisher: { "@id": organizationId(baseUrl) },
          }) }}
        />
        <SiteSettingsProvider value={settings}>
          <SmoothScroll>
            {children}
          </SmoothScroll>
          <PageNavigationFocus />
          <PreviewBanner />
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
