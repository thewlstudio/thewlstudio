import { redirect } from "next/navigation";
import { client } from "@/sanity/lib/client";
import { isAuthenticated } from "@/lib/manage-auth";
import { manageLoginHref } from "@/lib/manage-login-path";
import { isWriteConfigured } from "@/sanity/lib/writeClient";
import { mergeClassCurriculum } from "@/lib/class-curriculum";
import { settingsReadState } from "@/lib/manage-settings-read";
import ManageNav from "../../ManageNav";
import UpdatedAt from "../../_components/UpdatedAt";
import SettingsReadNotice from "../../_components/SettingsReadNotice";
import CurriculumForm from "./CurriculumForm";

export const metadata = { title: "Class 커리큘럼 관리" };
export const dynamic = "force-dynamic";

// 연락처·소개 문구와 같은 설정 문서에 저장된다. 이 화면에 필요한 값만 읽는다.
const query = `*[_id == "siteSettings"][0]{ _id, _type, _rev, _updatedAt, classCurriculum }`;

export default async function CurriculumPage() {
    if (!(await isAuthenticated())) redirect(manageLoginHref("/manage/instructors/curriculum"));

    const raw = await client.fetch<Record<string, unknown> | null>(query);
    const readState = settingsReadState("siteSettings", raw);
    const blocked = readState.kind === "blocked";

    return (
        <main id="main-content" className="max-w-2xl mx-auto px-5 pt-4 md:pt-10">
            <ManageNav title="커리큘럼" eyebrow="Class 커리큘럼 관리" back={{ href: "/manage/instructors", label: "강사 목록" }} />
            <div className="mb-5">
                <p className="text-sm text-neutral-600 mt-1 leading-relaxed">Class 페이지의 CURRICULUM 영역에 나오는 수업 목록이에요. 연락처·링크와 한 문서에 저장돼서 변경 이력도 함께 쌓여요.</p>
                {!blocked && <UpdatedAt iso={raw?._updatedAt as string | undefined} historyHref="/manage/history/contact/siteSettings" />}
            </div>
            {!isWriteConfigured() && (
                <div role="alert" className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed">
                    <p className="font-bold mb-1">아직 저장 기능이 켜지지 않았어요</p>
                    <p className="text-neutral-700">
                        내용은 볼 수 있지만, 저장하려면 Sanity 쓰기 토큰 설정이 필요해요. 개발자에게{" "}
                        <code className="bg-white/70 px-1 rounded">SANITY_API_WRITE_TOKEN</code> 설정을 요청해 주세요.
                    </p>
                </div>
            )}
            {/* 이 화면이 읽지 않은 연락처 칸은 안내하지 않고, 저장하면 안 되는 상태만 알린다 */}
            {blocked && <SettingsReadNotice state={readState} />}
            {!blocked && <CurriculumForm data={mergeClassCurriculum(raw?.classCurriculum)} revision={raw?._rev as string | undefined} />}
        </main>
    );
}
