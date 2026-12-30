import { notFound, redirect } from "next/navigation";
import { client } from "@/sanity/lib/client";
import { isAuthenticated } from "@/lib/manage-auth";
import { manageLoginHref } from "@/lib/manage-login-path";
import { isWriteConfigured } from "@/sanity/lib/writeClient";
import SpaceForm, { type SpaceFormData } from "./SpaceForm";
import DeleteSpaceButton from "./DeleteSpaceButton";
import RestoreButton from "../../_components/RestoreButton";
import { restoreSpace } from "../actions";
import ManageNav from "../../ManageNav";
import UpdatedAt from "../../_components/UpdatedAt";
import DetailReadFailure from "../../_components/DetailReadFailure";
import { detailReadIssue } from "@/lib/manage-detail-read";

export const metadata = { title: "공간 수정" };
export const dynamic = "force-dynamic";

const detailQuery = `*[_type == "studioSpace" && _id == $id][0]{
    _id, _type, _rev, _updatedAt, kind, trashed, isActive, name, subtitle, description, features, notes,
    "sourcePrices": prices,
    "sourceImages": images,
    "prices": prices[]{ _key, label, value, unit },
    "images": images[]{ _key, "url": asset->url }
}`;

type Raw = {
    _id?: string;
    _rev?: string;
    kind?: string;
    trashed?: boolean;
    isActive?: boolean;
    name?: string;
    subtitle?: string;
    description?: string;
    features?: string[];
    notes?: string[];
    prices?: { _key?: string; label?: string; value?: string; unit?: string }[];
    images?: { _key?: string; url?: string | null }[];
};

export default async function EditSpacePage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await isAuthenticated())) redirect(manageLoginHref(`/manage/studio/${(await params).id}`));

    const { id } = await params;
    const documentId = decodeURIComponent(id);
    const result = await client.fetch<unknown>(detailQuery, { id: documentId });
    if (result === null) notFound();
    const issue = detailReadIssue("studioSpace", documentId, result);
    if (issue) return <DetailReadFailure title="공간 수정" fields={issue.fields} />;
    const raw = result as Raw & { _id: string };

    const writeReady = isWriteConfigured();
    const isTrashed = raw.trashed === true;

    const data: SpaceFormData = {
        _id: raw._id,
        _rev: raw._rev,
        kind: raw.kind === "lobby" ? "lobby" : "room",
        // 기존 데이터에는 이 필드가 없을 수 있다 — 그 경우 "공개"로 취급한다
        isActive: raw.isActive ?? true,
        name: raw.name ?? "",
        subtitle: raw.subtitle ?? "",
        description: raw.description ?? "",
        prices: (raw.prices ?? []).map((p, i) => ({ key: p._key ?? `p-${i}`, label: p.label ?? "", value: p.value ?? "", unit: p.unit ?? "" })),
        features: raw.features ?? [],
        notes: raw.notes ?? [],
        // 미리보기 URL의 유무와 원본 사진 행의 존재는 다르다. 저장 목록에서 제외하지 않는다.
        images: (raw.images ?? []).map((im, i) => ({ key: im._key ?? `img-${i}`, url: im.url || null })),
    };

    return (
        <main id="main-content" className="max-w-2xl mx-auto px-5 pt-4 md:pt-10">
            <ManageNav title={data.name || "이름 없음"} eyebrow={data.kind === "lobby" ? "로비 수정" : "연습실 수정"} back={{ href: "/manage/studio", label: "스튜디오 공간 목록" }} />

            <div className="mb-5 space-y-3">
                <UpdatedAt iso={(raw as { _updatedAt?: string })._updatedAt} historyHref={`/manage/history/studio/${raw._id}`} />
                {isTrashed && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
                        <p className="text-sm font-bold text-amber-800 mb-3">이 공간은 휴지통에 있어요. 사이트와 목록에 보이지 않아요.</p>
                        {writeReady && <RestoreButton documentId={data._id} restore={restoreSpace} />}
                    </div>
                )}
            </div>

            <SpaceForm data={data} mode="edit" />

            {!isTrashed && (
                <section aria-label="공간 삭제" className="mt-10 border-t border-neutral-200 pt-5">
                    <DeleteSpaceButton documentId={data._id} spaceName={data.name} />
                </section>
            )}
        </main>
    );
}
