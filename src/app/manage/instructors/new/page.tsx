import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/manage-auth";
import { manageLoginHref } from "@/lib/manage-login-path";
import InstructorForm, { type InstructorFormData } from "../[id]/InstructorForm";
import ManageNav from "../../ManageNav";

export const metadata = { title: "새 강사 추가" };
export const dynamic = "force-dynamic";

export default async function NewInstructorPage() {
    if (!(await isAuthenticated())) {
        redirect(manageLoginHref("/manage/instructors/new"));
    }

    const emptyData: InstructorFormData = {
        _id: "",
        isActive: true,
        instructorName: "",
        category: "",
        subtitle: "",
        lessonInfo: "",
        about: [],
        process: [],
        imagePosition: "object-top",
        portfolioUrl: "",
        portfolioText: "",
        portfolioBtn: "작업물 보기",
        imageUrl: null,
        modalImageUrl: null,
        bgImageUrl: null,
    };

    return (
        <main id="main-content" className="max-w-2xl mx-auto px-5 py-8 md:py-12">
            <ManageNav title="새 강사 추가" />

            <div className="mb-6">
                <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                    강사 정보를 입력해 주세요
                </h2>
            </div>

            <InstructorForm data={emptyData} mode="create" />
        </main>
    );
}
