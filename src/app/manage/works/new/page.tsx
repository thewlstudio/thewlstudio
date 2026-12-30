import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/manage-auth";
import { manageLoginHref } from "@/lib/manage-login-path";
import ManageNav from "../../ManageNav";
import WorkForm, { type WorkFormData } from "../[id]/WorkForm";

export const metadata = { title: "새 작업물 추가" };
export const dynamic = "force-dynamic";

export default async function NewWorkPage() {
    if (!(await isAuthenticated())) redirect(manageLoginHref("/manage/works/new"));

    const empty: WorkFormData = {
        _id: "",
        // 본문을 쓰기 전에 공개되지 않도록 숨긴 채로 만든다
        isActive: false,
        title: "",
        artist: "",
        slug: "",
        releaseDate: "",
        imageUrl: null,
        youtubeUrl: "",
        instagramId: "",
        instagramUrl: "",
        blocks: [],
    };

    return (
        <main id="main-content" className="max-w-2xl mx-auto px-5 py-8 md:py-12">
            <ManageNav title="새 작업물 추가" />
            <div className="mb-6">
                <h2 className="text-2xl md:text-3xl font-black tracking-tight">작업물 정보를 입력해 주세요</h2>
                <p className="text-sm text-neutral-600 mt-2 leading-relaxed">처음에는 ‘홈페이지에서 숨김’으로 만들어져요. 만든 뒤 상세 페이지 내용(설명·크레딧 등)까지 채우고, 준비되면 ‘공개’로 바꿔 저장하세요.</p>
            </div>
            <WorkForm data={empty} mode="create" />
        </main>
    );
}
