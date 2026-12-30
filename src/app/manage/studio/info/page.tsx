import { redirect } from "next/navigation";
import { client } from "@/sanity/lib/client";
import { isAuthenticated } from "@/lib/manage-auth";
import { manageLoginHref } from "@/lib/manage-login-path";
import { isWriteConfigured } from "@/sanity/lib/writeClient";
import { mergeInfoForManage } from "@/lib/studio-info";
import ManageNav from "../../ManageNav";
import StudioInfoForm from "./StudioInfoForm";
import UpdatedAt from "../../_components/UpdatedAt";
import { settingsReadState } from "@/lib/manage-settings-read";
import SettingsReadNotice from "../../_components/SettingsReadNotice";

export const metadata = { title: "스튜디오 안내 관리" };
export const dynamic = "force-dynamic";

const query = `*[_id == "studioInfo"][0]{
    _id, _type, _rev,
    _updatedAt,
    services, equipment, memberships,
    membershipNote, guidelinesIntro, parkingWarning, parkingDetail, parkingFeeLabel, parkingFee,
    amenities, cctvTitle, cctvDetail, dutyText, dutyWarning
}`;

export default async function StudioInfoPage() {
    if (!(await isAuthenticated())) redirect(manageLoginHref("/manage/studio/info"));

    const raw = await client.fetch<Record<string, unknown> | null>(query);
    const readState = settingsReadState("studioInfo", raw);
    const data = readState.kind === "blocked" ? null : mergeInfoForManage(raw);
    const writeReady = isWriteConfigured();

    return (
        <main id="main-content" className="max-w-2xl mx-auto px-5 pt-4 md:pt-10">
            <ManageNav title="서비스·장비·멤버십·이용 안내" eyebrow="스튜디오 안내 관리" back={{ href: "/manage/studio", label: "스튜디오 공간 목록" }} />
            <div className="mb-5">
                <p className="text-sm text-neutral-600 mt-1 leading-relaxed">
                    스튜디오 페이지의 연습실·로비 카드를 뺀 나머지 내용이에요. (연습실·로비는 목록에서 따로 관리해요.)
                </p>
                {readState.kind !== "blocked" && <UpdatedAt iso={raw?._updatedAt as string | undefined} historyHref={`/manage/history/studio-info/studioInfo`} />}
            </div>
            {!writeReady && (
                <div role="alert" className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed">
                    <p className="font-bold mb-1">아직 저장 기능이 켜지지 않았어요</p>
                    <p className="text-neutral-700">
                        내용은 볼 수 있지만, 저장하려면 Sanity 쓰기 토큰 설정이 필요해요. 개발자에게{" "}
                        <code className="bg-white/70 px-1 rounded">SANITY_API_WRITE_TOKEN</code> 설정을 요청해 주세요.
                    </p>
                </div>
            )}
            <SettingsReadNotice state={readState} />
            {data && <StudioInfoForm data={data} revision={raw?._rev as string | undefined} />}
        </main>
    );
}
