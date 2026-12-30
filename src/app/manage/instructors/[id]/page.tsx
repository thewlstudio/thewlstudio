import { notFound, redirect } from "next/navigation";
import { client } from "@/sanity/lib/client";
import { isAuthenticated } from "@/lib/manage-auth";
import { manageLoginHref } from "@/lib/manage-login-path";
import { isWriteConfigured } from "@/sanity/lib/writeClient";
import InstructorForm, { type InstructorFormData } from "./InstructorForm";
import DeleteInstructorButton from "./DeleteInstructorButton";
import DuplicateInstructorButton from "./DuplicateInstructorButton";
import RestoreButton from "../../_components/RestoreButton";
import { restoreInstructor } from "../actions";
import ManageNav from "../../ManageNav";
import UpdatedAt from "../../_components/UpdatedAt";
import DetailReadFailure from "../../_components/DetailReadFailure";
import { detailReadIssue } from "@/lib/manage-detail-read";

export const metadata = { title: "강사 수정" };
export const dynamic = "force-dynamic";

const detailQuery = `*[_type == "instructor" && _id == $id][0]{
    _id,
    _type,
    _rev,
    _updatedAt,
    isActive,
    trashed,
    instructorName,
    category,
    subtitle,
    lessonInfo,
    about,
    process,
    imagePosition,
    portfolioUrl,
    portfolioText,
    portfolioBtn,
    "imageUrl": image.asset->url,
    "modalImageUrl": modalImage.asset->url,
    "bgImageUrl": bgImage.asset->url
}`;

type RawInstructor = Partial<InstructorFormData> & { _id?: string; trashed?: boolean };

export default async function EditInstructorPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    if (!(await isAuthenticated())) {
        redirect(manageLoginHref(`/manage/instructors/${(await params).id}`));
    }

    const { id } = await params;
    const documentId = decodeURIComponent(id);
    const result = await client.fetch<unknown>(detailQuery, {
        id: documentId,
    });

    if (result === null) notFound();
    const issue = detailReadIssue("instructor", documentId, result);
    if (issue) return <DetailReadFailure title="강사 수정" fields={issue.fields} />;
    const raw = result as RawInstructor & { _id: string };

    const writeReady = isWriteConfigured();
    const isTrashed = raw.trashed === true;

    // 예전 방식(코드에 직접 쓰던 시절)의 흔적으로, 줄바꿈이 실제 개행 대신
    // 문자 그대로의 "\n" 두 글자로 저장된 경우가 있다. 편집 화면에서 보기 좋게
    // 진짜 줄바꿈으로 바꿔서 보여준다. (다시 저장하면 이 흔적은 사라진다)
    const fixLegacyNewlines = (s: string) => s.replace(/\\n/g, "\n");

    // 폼은 undefined를 다루지 않도록 여기서 기본값을 채운다
    const data: InstructorFormData = {
        _id: raw._id,
        _rev: raw._rev,
        // 기존 데이터에는 이 필드가 아예 없을 수 있다 — 그 경우 "공개"로 취급한다
        isActive: raw.isActive ?? true,
        instructorName: raw.instructorName ?? "",
        category: raw.category ?? "",
        subtitle: raw.subtitle ?? "",
        lessonInfo: raw.lessonInfo ?? "",
        about: raw.about ?? [],
        process: raw.process ?? [],
        imagePosition: raw.imagePosition ?? "object-top",
        portfolioUrl: raw.portfolioUrl ?? "",
        portfolioText: fixLegacyNewlines(raw.portfolioText ?? ""),
        portfolioBtn: raw.portfolioBtn ?? "작업물 보기",
        imageUrl: raw.imageUrl ?? null,
        modalImageUrl: raw.modalImageUrl ?? null,
        bgImageUrl: raw.bgImageUrl ?? null,
    };

    return (
        <main id="main-content" className="max-w-2xl mx-auto px-5 pt-4 md:pt-10">
            <ManageNav title={data.instructorName || "이름 없음"} eyebrow="강사 수정" back={{ href: "/manage/instructors", label: "강사 목록" }} />

            <div className="mb-5 space-y-3">
                <UpdatedAt iso={(raw as { _updatedAt?: string })._updatedAt} historyHref={`/manage/history/instructors/${raw._id}`} />
                {isTrashed && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
                        <p className="text-sm font-bold text-amber-800 mb-3">
                            이 강사는 휴지통에 있어요. 사이트와 목록에 보이지 않아요.
                        </p>
                        {writeReady && <RestoreButton documentId={data._id} restore={restoreInstructor} />}
                    </div>
                )}
            </div>

            <InstructorForm data={data} mode="edit" />

            {!isTrashed && (
                <section aria-label="강사 복제·삭제" className="mt-10 border-t border-neutral-200 pt-5">
                    <div className="flex items-center gap-4">
                        {writeReady && <DuplicateInstructorButton documentId={data._id} />}
                        <DeleteInstructorButton documentId={data._id} instructorName={data.instructorName} />
                    </div>
                </section>
            )}
        </main>
    );
}
