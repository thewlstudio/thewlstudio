"use client";

import { previewHref } from "@/lib/preview-path";
import { VisibilityBanner, VisibilityField, saveNote } from "../../_components/VisibilityField";
import { useState } from "react";
import Link from "../../_components/GuardedLink";
import { saveSpace, createSpace } from "../actions";
import { Section, Field, ErrorSummary, inputClass, textareaClass, FieldErrorsProvider } from "../../_components/FormParts";
import { useGuardedForm } from "../../_components/useGuardedForm";
import { useManagedFormAction, type ManagedFormSession } from "../../_components/useManagedFormAction";
import SaveStatus from "../../_components/SaveStatus";
import { useImageInput } from "../../_components/useImageInput";
import { LinesEditor, dangerBtn, dashedBtn, move, smallBtn } from "../../_components/listUi";
import CropButton from "../../_components/ImageCropper";

type PriceRow = { key: string; label: string; value: string; unit: string };
type ImageRow = { key: string; url: string | null };

export type SpaceFormData = {
    _id: string;
    _rev?: string;
    kind: "room" | "lobby";
    isActive: boolean;
    name: string;
    subtitle: string;
    description: string;
    prices: PriceRow[];
    features: string[];
    notes: string[];
    /** 저장돼 있는 사진 (생성 화면에서는 빈 배열) */
    images: { key: string; url: string | null }[];
};

const MAX_PRICES = 10;
const MAX_IMAGES = 20;

let seq = 0;
const newKey = () => `new-${Date.now().toString(36)}-${++seq}`;

/** 사진 한 장 행: 새 사진이면 파일 입력(spaceImage_<key>)으로 폼에 실려 서버가 올린다 */
function ImageItem({ row, index, count, onMove, onRemove, onPicked }: { row: ImageRow; index: number; count: number; onMove: (to: number) => void; onRemove: () => void; onPicked: () => void }) {
    const isNew = row.key.startsWith("new-");
    const { preview, error, processing, onChange: onPhotoChange } = useImageInput();
    const shown = preview ?? row.url;
    const id = `spaceImage-${row.key}`;
    return (
        <div className="rounded-xl border border-neutral-200 p-3 flex items-start gap-3">
            <div className="relative w-28 aspect-[4/3] shrink-0 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200">
                {shown ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={shown} alt={`사진 ${index + 1} 미리보기`} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-neutral-600">사진 없음</div>
                )}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-x-2">
                    <p className="text-sm font-bold">사진 {index + 1}</p>
                    <div className="flex items-center">
                        <button type="button" aria-label={`사진 ${index + 1} 앞으로`} disabled={index === 0} onClick={() => onMove(index - 1)} className={smallBtn}>▲</button>
                        <button type="button" aria-label={`사진 ${index + 1} 뒤로`} disabled={index === count - 1} onClick={() => onMove(index + 1)} className={smallBtn}>▼</button>
                        <button type="button" aria-label={`사진 ${index + 1} 지우기`} onClick={onRemove} className={dangerBtn}>지우기</button>
                    </div>
                </div>
                <label htmlFor={id} className="inline-flex items-center justify-center h-9 px-3 rounded-lg border-2 border-black bg-white text-sm font-bold cursor-pointer hover:bg-black hover:text-white transition-colors focus-within:outline-2 focus-within:outline-offset-2">
                    {isNew || !row.url ? "사진 고르기" : "다른 사진으로 바꾸기"}
                </label>
                <input
                    id={id}
                    name={`spaceImage_${row.key}`}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    aria-busy={processing}
                    onChange={(e) => { void onPhotoChange(e); onPicked(); }}
                />
                <span className="inline-block ml-2 align-top">
                    <CropButton inputId={id} currentUrl={row.url} defaultRatio={4 / 3} />
                </span>
                {processing ? <p role="status" className="text-sm text-neutral-600 mt-1.5">사진을 준비하는 중…</p> : error ? (
                    <p role="alert" className="text-sm font-semibold text-red-600 mt-1.5">{error}</p>
                ) : (
                    <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
                        {preview ? "새 사진을 골랐어요. 저장하면 바뀌어요." : isNew ? "사진을 선택해 주세요. 없으면 저장할 때 빠져요." : !row.url ? "미리보기 주소를 읽지 못했어요. 저장해도 기존 사진 정보는 유지돼요. 필요하면 다른 사진으로 바꿔 주세요." : "고르지 않으면 지금 사진이 유지돼요."}
                    </p>
                )}
            </div>
        </div>
    );
}

/** 접힌 묶음 옆에 보일 한 줄 요약: "3개 · 기본 6,000, 회원 3,000" */
function foldSummary(values: string[]): string {
    const filled = values.map((v) => v.trim()).filter(Boolean);
    return filled.length === 0 ? "비어 있음" : `${filled.length}개 · ${filled.join(", ")}`;
}

function SpaceFormInner({ data, mode, onDiscard, session }: { data: SpaceFormData; mode: "create" | "edit"; onDiscard: () => void; session: ManagedFormSession }) {
    const isCreate = mode === "create";
    const { state, formAction, isPending } = session;

    const [kind, setKind] = useState<"room" | "lobby">(data.kind);
    const [isActive, setIsActive] = useState(data.isActive);
    const [prices, setPrices] = useState<PriceRow[]>(data.prices);
    const [features, setFeatures] = useState<string[]>(data.features);
    const [notes, setNotes] = useState<string[]>(data.notes);
    const [images, setImages] = useState<ImageRow[]>(data.images);

    const { isDirty, markDirty, summaryRef, summaryFields, clientErrors, validateOnSubmit } = useGuardedForm(state, formAction, isPending);
    const isLobby = kind === "lobby";

    const listsJson = JSON.stringify({
        prices: prices.map((p) => ({ _key: p.key, label: p.label, value: p.value, unit: p.unit })),
        features,
        notes,
        images: images.map((im) => ({ _key: im.key })),
    });

    const updatePrice = (i: number, patch: Partial<PriceRow>) => {
        setPrices((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
        markDirty();
    };
    const apply = <T,>(setter: (v: T) => void) => (v: T) => {
        setter(v);
        markDirty();
    };

    return (
        <FieldErrorsProvider value={clientErrors}>
        <form data-manage-form noValidate action={formAction} onChange={markDirty} onSubmit={validateOnSubmit} className="space-y-5">
            <fieldset disabled={isPending} aria-busy={isPending} className="contents">
            <input type="hidden" name="documentId" value={data._id} />
            {!isCreate && <input type="hidden" name="_rev" value={data._rev ?? ""} />}
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="isActive" value={isActive ? "true" : "false"} />
            <input type="hidden" name="listsJson" value={listsJson} />

            <ErrorSummary fields={summaryFields} summaryRef={summaryRef} />

            <VisibilityBanner isActive={isActive} where="홈페이지 스튜디오 페이지" />

            <Section step={1} title="기본 정보" help="연습실은 이름을 **W.L Studio [A Room]** 형태로 적으면 큰 제목이 A ROOM으로 나와요. 로비는 홈페이지에 **한 곳만** 보여요.">
                {isCreate && (
                    <div>
                        <p className="text-sm font-bold mb-1.5">종류</p>
                        <div className="grid grid-cols-2 gap-2">
                            {(["room", "lobby"] as const).map((v) => (
                                <button
                                    key={v}
                                    type="button"
                                    aria-pressed={kind === v}
                                    onClick={() => {
                                        setKind(v);
                                        markDirty();
                                    }}
                                    className={`h-11 rounded-xl text-sm font-bold border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${kind === v ? "bg-black text-white border-black" : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500"}`}
                                >
                                    {v === "room" ? "연습실" : "로비"}
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-neutral-600 mt-2 leading-relaxed">로비는 홈페이지에 한 곳만 나와요. 만든 뒤에는 종류가 고정돼요.</p>
                    </div>
                )}

                <VisibilityField isActive={isActive} where="홈페이지 스튜디오 페이지" onChange={(v) => { setIsActive(v); markDirty(); }} />

                <Field
                    label="이름"
                    htmlFor="name"
                    required
                    hint={isLobby ? "큰 제목으로 나와요." : '꼭 "W.L Studio [A Room]" 형태로 적어 주세요. 대괄호 안이 큰 제목("A ROOM")이 돼요.'}
                >
                    <input id="name" name="name" defaultValue={data.name} className={inputClass} />
                </Field>

                {isLobby && (
                    <>
                        <Field label="소제목" htmlFor="subtitle" hint="이름 위에 작게 나와요. 예: 로비 & 1인 데스크">
                            <input id="subtitle" name="subtitle" defaultValue={data.subtitle} className={inputClass} />
                        </Field>
                        <Field label="소개글" htmlFor="description" hint="따옴표로 감싸져 기울임체로 나와요.">
                            <textarea id="description" name="description" rows={6} defaultValue={data.description} className={textareaClass} />
                        </Field>
                    </>
                )}
            </Section>

            {!isCreate && (
                <div className="flex justify-end">
                    <a href={previewHref("/studio")} target="_blank" rel="noopener noreferrer" className="inline-block py-2 text-sm font-semibold text-neutral-600 hover:text-black underline underline-offset-4 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
                        홈페이지에서 미리보기 ↗ (저장한 내용 기준)
                    </a>
                </div>
            )}

            <Section id="images" tour="form-photo" step={2} title="사진" help="넘겨 보는 사진이에요. **첫 번째 사진**이 처음에 보이고, 순서는 ▲▼로 바꿔요." hint="홈페이지 사진 넘기기에 이 순서대로 나와요. 첫 번째 사진이 처음에 보여요.">
                {images.length === 0 && <p className="text-sm text-neutral-500">아직 사진이 없어요. 아래에서 추가해 주세요.</p>}
                {images.map((im, i) => (
                    <ImageItem
                        key={im.key}
                        row={im}
                        index={i}
                        count={images.length}
                        onMove={(to) => apply(setImages)(move(images, i, to))}
                        onRemove={() => {
                            if (window.confirm("이 사진을 지울까요? 저장하기 전에는 홈페이지에 반영되지 않고, '변경 버리기'로 되돌릴 수 있어요.")) apply(setImages)(images.filter((_, idx) => idx !== i));
                        }}
                        onPicked={markDirty}
                    />
                ))}
                {images.length < MAX_IMAGES && (
                    <button type="button" onClick={() => apply(setImages)([...images, { key: newKey(), url: null }])} className={dashedBtn}>+ 사진 추가</button>
                )}
            </Section>

            <Section id="prices" step={3} title="가격" fold={{ defaultOpen: isCreate, summary: foldSummary(prices.map((p) => [p.label, p.value].filter(Boolean).join(" "))) }} hint="예: 라벨 '기본' / 금액 '6,000' / 단위 '원 / 1H'. 라벨과 금액이 모두 비면 저장할 때 빠져요.">
                {prices.map((p, i) => (
                    <div key={p.key} className="rounded-xl border border-neutral-200 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-bold">가격 {i + 1}</p>
                            <div className="flex items-center">
                                <button type="button" aria-label={`가격 ${i + 1} 위로`} disabled={i === 0} onClick={() => apply(setPrices)(move(prices, i, i - 1))} className={smallBtn}>▲</button>
                                <button type="button" aria-label={`가격 ${i + 1} 아래로`} disabled={i === prices.length - 1} onClick={() => apply(setPrices)(move(prices, i, i + 1))} className={smallBtn}>▼</button>
                                <button type="button" aria-label={`가격 ${i + 1} 지우기`} onClick={() => apply(setPrices)(prices.filter((_, idx) => idx !== i))} className={dangerBtn}>지우기</button>
                            </div>
                        </div>
                        <Field label="라벨" htmlFor={`price-label-${p.key}`}>
                            <input id={`price-label-${p.key}`} value={p.label} onChange={(e) => updatePrice(i, { label: e.target.value })} className={inputClass} />
                        </Field>
                        <Field label="금액" htmlFor={`price-value-${p.key}`}>
                            <input id={`price-value-${p.key}`} value={p.value} onChange={(e) => updatePrice(i, { value: e.target.value })} className={inputClass} />
                        </Field>
                        <Field label="단위" htmlFor={`price-unit-${p.key}`}>
                            <input id={`price-unit-${p.key}`} value={p.unit} onChange={(e) => updatePrice(i, { unit: e.target.value })} className={inputClass} />
                        </Field>
                    </div>
                ))}
                {prices.length < MAX_PRICES && (
                    <button type="button" onClick={() => apply(setPrices)([...prices, { key: newKey(), label: "", value: "", unit: "원 / 1H" }])} className={dashedBtn}>+ 가격 추가</button>
                )}
            </Section>

            <Section id="features" step={4} title={isLobby ? "이용 규칙·특징" : "장비·특징"} fold={{ defaultOpen: isCreate, summary: foldSummary(features) }} hint="한 줄씩 적어 주세요. 홈페이지에 줄 앞에 — 표시와 함께 나와요. 비워 둔 줄은 저장할 때 빠져요.">
                <LinesEditor lines={features} onChange={apply(setFeatures)} label="특징" placeholder="예: 삼익 업라이트 피아노" />
            </Section>

            <Section id="notes" step={5} title="안내 문구" fold={{ defaultOpen: isCreate, summary: foldSummary(notes) }} hint="붉은 글씨로 맨 아래에 나와요. 없으면 비워 두세요. (예: * 방음문 사용 안내)">
                <LinesEditor lines={notes} onChange={apply(setNotes)} label="안내 문구" placeholder="예: * 방음문: 열때는 아래로…" />
            </Section>

            <div data-tour="form-save-bar" className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-neutral-200 px-5 py-3">
                {isDirty && <p className="max-w-2xl mx-auto text-sm font-bold text-amber-700 mb-1">저장하지 않은 변경사항이 있어요</p>}
                <p className="max-w-2xl mx-auto text-sm text-neutral-600 mb-2">{saveNote(isCreate, isActive)}</p>
                <div className="max-w-2xl mx-auto flex items-center gap-3">
                    <Link href="/manage/studio" className="h-12 px-5 rounded-xl border border-neutral-300 font-bold text-sm flex items-center hover:bg-neutral-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
                        목록
                    </Link>
                    {isDirty && (
                        <button
                            type="button"
                            onClick={() => {
                                if (window.confirm("변경한 내용을 모두 버릴까요? 되돌릴 수 없어요.")) onDiscard();
                            }}
                            className="h-12 px-4 rounded-xl border border-neutral-300 font-bold text-sm hover:bg-neutral-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                        >
                            변경 버리기
                        </button>
                    )}
                    <button
                        type="submit"
                        disabled={isPending}
                        className="flex-1 h-12 rounded-xl bg-black text-white font-bold disabled:opacity-50 hover:bg-neutral-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                        {isPending ? (isCreate ? "추가하는 중…" : "저장하는 중…") : isCreate ? "추가하기" : "저장하기"}
                    </button>
                </div>
                <SaveStatus state={state} hidden={!isActive} />
            </div>
            </fieldset>
        </form>
        </FieldErrorsProvider>
    );
}

/** "변경 버리기"를 누르면 key를 바꿔 폼 전체를 최신 data로 다시 마운트한다 */
export default function SpaceForm(props: { data: SpaceFormData; mode?: "create" | "edit" }) {
    const session = useManagedFormAction(props.mode === "create" ? createSpace : saveSpace, props.data._rev);
    return <SpaceFormInner key={session.formKey} data={props.data} mode={props.mode ?? "edit"} onDiscard={session.onDiscard} session={session} />;
}
