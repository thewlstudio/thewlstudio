import { requireSiteSettings } from "@/lib/site-settings-server";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { sanityFetch } from "@/sanity/lib/client";
import { crewsQuery } from "@/sanity/lib/queries";
import CrewClient from "./CrewClient";
import { readPublicList } from "@/lib/public-list-read";

export default async function CrewPage() {
    const [rows] = await Promise.all([
        sanityFetch<unknown>({ query: crewsQuery, tags: ["crew"] }),
        requireSiteSettings(),
    ]);
    const members = readPublicList("crew", rows);

    return (
        <main id="main-content" className="relative bg-white min-h-screen w-full overflow-hidden text-black font-sans">
            <Header />
            <CrewClient members={members} />
            <Footer />
        </main>
    );
}
