import { requireSiteSettings } from "@/lib/site-settings-server";
import { sanityFetch } from "@/sanity/lib/client";
import { instructorsQuery } from "@/sanity/lib/queries";
import ClassClient from "./ClassClient";
import { readPublicList } from "@/lib/public-list-read";

export default async function ClassIndexPage() {
    const [rows, { curriculum }] = await Promise.all([
        sanityFetch<unknown>({ query: instructorsQuery, tags: ["instructor"] }),
        requireSiteSettings(),
    ]);
    const instructors = readPublicList("instructor", rows);

    return <ClassClient initialInstructors={instructors} curriculum={curriculum} />;
}
