"use client";

import Link from "../../_components/GuardedLink";
import { saveCurriculum } from "./actions";
import { Section, Field, ErrorSummary, inputClass, textareaClass, FieldErrorsProvider } from "../../_components/FormParts";
import { useGuardedForm } from "../../_components/useGuardedForm";
import { useManagedFormAction, type ManagedFormSession } from "../../_components/useManagedFormAction";
import SaveStatus from "../../_components/SaveStatus";
import { CLASS_CURRICULUM_LIMITS as LIMITS, type ClassCurriculum } from "@/lib/class-curriculum";

const LINES_HINT = `한 줄에 하나씩 적어요. 최대 ${LIMITS.items}줄, 한 줄에 ${LIMITS.itemLength}자까지예요.`;

function CurriculumFormInner({ data, revision, onDiscard, session }: { data: ClassCurriculum; revision?: string; onDiscard: () => void; session: ManagedFormSession }) {
    const { state, formAction, isPending } = session;
    const { isDirty, markDirty, summaryRef, summaryFields, clientErrors, validateOnSubmit } = useGuardedForm(state, formAction, isPending);

    return (
        <FieldErrorsProvider value={clientErrors}>
        <form data-manage-form noValidate action={formAction} onChange={markDirty} onSubmit={validateOnSubmit} className="space-y-5">
            <fieldset disabled={isPending} aria-busy={isPending} className="contents">
            <input type="hidden" name="_rev" value={revision ?? ""} />
            <ErrorSummary fields={summaryFields} summaryRef={summaryRef} />

            <Section tour="curriculum-private" step={1} title="개인 레슨" hint="Class 페이지 CURRICULUM의 '1:1 Private Class' 목록이에요.">
                <Field label="수업 목록" htmlFor="privateItems" required hint={LINES_HINT}>
                    <textarea id="privateItems" name="privateItems" rows={6} defaultValue={data.privateItems.join("\n")} className={textareaClass} />
                </Field>
            </Section>

            <Section tour="curriculum-group" step={2} title="단체 수업" hint="개인 레슨 옆에 나오는 단체 수업의 제목과 목록이에요.">
                <Field label="제목" htmlFor="groupTitle" required hint={`예: Group Class (${LIMITS.titleLength}자까지)`}>
                    <input id="groupTitle" name="groupTitle" defaultValue={data.groupTitle} className={inputClass} />
                </Field>
                <Field label="인원 안내" htmlFor="groupNote" required hint="예: 2-5인 (괄호는 자동으로 붙어요)">
                    <input id="groupNote" name="groupNote" defaultValue={data.groupNote} className={inputClass} />
                </Field>
                <Field label="수업 목록" htmlFor="groupItems" required hint={LINES_HINT}>
                    <textarea id="groupItems" name="groupItems" rows={5} defaultValue={data.groupItems.join("\n")} className={textareaClass} />
                </Field>
            </Section>

            <div data-tour="form-save-bar" className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-neutral-200 px-5 py-3">
                {isDirty && <p className="max-w-2xl mx-auto text-sm font-bold text-amber-700 mb-1">저장하지 않은 변경사항이 있어요</p>}
                <p className="max-w-2xl mx-auto text-sm text-neutral-600 mb-2">저장하면 홈페이지에 바로 반영돼요.</p>
                <div className="max-w-2xl mx-auto flex items-center gap-3">
                    <Link href="/manage/instructors" className="h-12 px-5 rounded-xl border border-neutral-300 font-bold text-sm flex items-center hover:bg-neutral-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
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
                        {isPending ? "저장하는 중…" : "저장하기"}
                    </button>
                </div>
                <SaveStatus state={state} />
            </div>
            </fieldset>
        </form>
        </FieldErrorsProvider>
    );
}

export default function CurriculumForm({ data, revision }: { data: ClassCurriculum; revision?: string }) {
    const session = useManagedFormAction(saveCurriculum, revision);
    return <CurriculumFormInner key={session.formKey} data={data} revision={revision} onDiscard={session.onDiscard} session={session} />;
}
