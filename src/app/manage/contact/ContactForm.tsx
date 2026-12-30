"use client";

import { useEffect, useState } from "react";
import Link from "../_components/GuardedLink";
import { saveSettings } from "./actions";
import { Section, Field, ErrorSummary, inputClass, textareaClass, FieldErrorsProvider } from "../_components/FormParts";
import { useGuardedForm } from "../_components/useGuardedForm";
import { useManagedFormAction, type ManagedFormSession } from "../_components/useManagedFormAction";
import SaveStatus from "../_components/SaveStatus";
import { openFolds } from "../_components/openFolds";
import IntroPhotos, { introPhotosSummary } from "./IntroPhotos";
import { mergeHomeIntroImages, type HomeIntroImages } from "@/lib/home-intro-images";
import { mapEmbedUrl, type SiteSettings } from "@/lib/site-settings";

const PHOTOS_ID = "home-photos";
const NO_IMAGES = mergeHomeIntroImages(null);

function ContactFormInner({ data, introImages, revision, onDiscard, session }: { data: SiteSettings; introImages: HomeIntroImages; revision?: string; onDiscard: () => void; session: ManagedFormSession }) {
    const { state, formAction, isPending } = session;
    const [mapQuery, setMapQuery] = useState(data.mapQuery);
    const [shownQuery, setShownQuery] = useState(data.mapQuery);
    const { isDirty, markDirty, summaryRef, summaryFields, clientErrors, validateOnSubmit } = useGuardedForm(state, formAction, isPending);

    return (
        <FieldErrorsProvider value={clientErrors}>
        <form data-manage-form noValidate action={formAction} onChange={markDirty} onSubmit={validateOnSubmit} className="space-y-5">
            <fieldset disabled={isPending} aria-busy={isPending} className="contents">
            {/* 설정 문서가 아직 없으면 빈 값을 보내고, 서버가 최초 생성만 허용한다 */}
            <input type="hidden" name="_rev" value={revision ?? ""} />
            <ErrorSummary fields={summaryFields} summaryRef={summaryRef} />

            <Section tour="contact-loc" step={1} title="위치·연락처" help="Contact 페이지에 나와요. 전화번호를 누르면 방문자 휴대폰에서 **바로 전화**가 걸려요." hint="Contact 페이지에 나오는 정보예요. 모든 칸을 채워 주세요.">
                <Field label="전화번호" htmlFor="phone" required hint="예: 0507-1331-7285 (누르면 전화가 걸려요)">
                    <input id="phone" name="phone" type="tel" defaultValue={data.phone} className={inputClass} />
                </Field>
                <Field label="한글 주소" htmlFor="addressKo" required>
                    <input id="addressKo" name="addressKo" defaultValue={data.addressKo} className={inputClass} />
                </Field>
                <Field label="영문 주소" htmlFor="addressEn" required>
                    <input id="addressEn" name="addressEn" defaultValue={data.addressEn} className={inputClass} />
                </Field>
            </Section>

            <Section tour="contact-map" step={2} title="지도" help="주소만 적으면 지도가 만들어져요. 위치가 이상하면 **주소를 더 자세히** 적고 지도 미리보기 갱신을 눌러 보세요." hint="구글 지도에 표시할 위치를 주소로 적어 주세요. 지도 공유 코드는 넣지 마세요. 주소만 적으면 홈페이지가 지도를 알아서 만들어요.">
                <Field label="지도 검색어" htmlFor="mapQuery" required hint="예: 서울특별시 광진구 능동로 413-1">
                    <input id="mapQuery" name="mapQuery" value={mapQuery} onChange={(e) => setMapQuery(e.target.value)} className={inputClass} />
                </Field>
                <div>
                    <button
                        type="button"
                        onClick={() => setShownQuery(mapQuery)}
                        className="h-10 px-4 rounded-lg border-2 border-black text-sm font-bold hover:bg-black hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                        지도 미리보기 갱신
                    </button>
                    <div className="mt-3 aspect-[16/9] rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
                        {shownQuery.trim() ? (
                            <iframe src={mapEmbedUrl(shownQuery.trim())} title="지도 미리보기" loading="lazy" className="w-full h-full border-0" />
                        ) : (
                            <p className="h-full flex items-center justify-center text-sm text-neutral-600">검색어를 입력해 주세요.</p>
                        )}
                    </div>
                    <p className="text-sm text-neutral-500 mt-2 leading-relaxed">저장 전에도 미리 볼 수 있어요. 위치가 이상하면 주소를 더 자세히 적어 보세요.</p>
                </div>
            </Section>

            <Section tour="contact-links" step={3} title="링크" help="헤더의 인스타그램, 예약·멤버십 버튼, 블로그 링크로 쓰여요." hint="브라우저 주소창의 주소를 복사해 붙여넣어 주세요. 칸마다 안내된 사이트의 주소만 쓸 수 있어요.">
                <Field label="네이버 지도 장소 주소" htmlFor="naverMapPlaceUrl" required hint="Contact 페이지의 'Open in Naver Map' 버튼 (naver.com 주소)">
                    <input id="naverMapPlaceUrl" name="naverMapPlaceUrl" type="url" inputMode="url" defaultValue={data.naverMapPlaceUrl} className={inputClass} />
                </Field>
                <Field label="네이버 예약 주소" htmlFor="naverReservationUrl" required hint="스튜디오·클래스의 예약·멤버십 버튼과 Contact 페이지의 'Naver Reservation' (naver.com 주소)">
                    <input id="naverReservationUrl" name="naverReservationUrl" type="url" inputMode="url" defaultValue={data.naverReservationUrl} className={inputClass} />
                </Field>
                <Field label="인스타그램 주소" htmlFor="instagramUrl" required hint="헤더의 인스타그램 아이콘 (instagram.com 주소). 휴대폰 화면에는 이 아이콘이 나오지 않아요.">
                    <input id="instagramUrl" name="instagramUrl" type="url" inputMode="url" defaultValue={data.instagramUrl} className={inputClass} />
                </Field>
                <Field label="블로그 주소" htmlFor="blogUrl" required hint="스튜디오 페이지 아래의 블로그 링크">
                    <input id="blogUrl" name="blogUrl" type="url" inputMode="url" defaultValue={data.blogUrl} className={inputClass} />
                </Field>
            </Section>

            <Section tour="contact-intro" step={4} title="홈페이지 소개 문구" help="홈페이지 첫 화면 아래 소개 영역이에요. **Enter 한 번**은 줄바꿈, **두 번**은 문단 나누기예요." hint="홈페이지 첫 화면 아래 'WHITE LIGHT STUDIO' 소개 영역의 제목과 설명이에요. Enter로 줄을 나누면 데스크톱에서 줄이 바뀌고, 모바일에서는 이어서 나와요.">
                <Field label="소개 제목" htmlFor="homeHeadline" required hint="Enter로 줄을 나누면 항상 줄이 바뀌어요. (예: 두 줄)">
                    <textarea id="homeHeadline" name="homeHeadline" rows={2} defaultValue={data.homeHeadline} className={textareaClass} />
                </Field>
                <Field label="소개 본문" htmlFor="homeIntro" required hint="빈 줄(Enter 두 번)로 문단을 나눠요. 문단 안에서 Enter를 한 번 누르면 데스크톱에서 줄이 바뀌어요.">
                    <textarea id="homeIntro" name="homeIntro" rows={9} defaultValue={data.homeIntro} className={textareaClass} />
                </Field>
            </Section>

            <Section
                id={PHOTOS_ID}
                tour="contact-photos"
                step={5}
                title="홈페이지 소개 사진"
                fold={{ defaultOpen: false, summary: introPhotosSummary(introImages) }}
                hint="소개 문구 옆에 모여 나오는 사진 5장이에요. **자리와 크기는 그대로**이고 사진만 바뀌어요. 화면 크기에 따라 가장자리가 잘릴 수 있으니 중요한 부분은 **가운데**에 두세요. 여러 장을 바꿀 때는 **한 번에 3장까지** 고르고 저장하면 안전해요."
            >
                <IntroPhotos images={introImages} onChange={markDirty} />
            </Section>

            <div data-tour="form-save-bar" className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-neutral-200 px-5 py-3">
                {isDirty && <p className="max-w-2xl mx-auto text-sm font-bold text-amber-700 mb-1">저장하지 않은 변경사항이 있어요</p>}
                <p className="max-w-2xl mx-auto text-sm text-neutral-600 mb-2">저장하면 홈페이지에 바로 반영돼요.</p>
                <div className="max-w-2xl mx-auto flex items-center gap-3">
                    <Link href="/manage" className="h-12 px-5 rounded-xl border border-neutral-300 font-bold text-sm flex items-center hover:bg-neutral-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
                        허브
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

/** "변경 버리기"를 누르면 key를 바꿔 폼 전체를 최신 data로 다시 마운트한다 */
export default function ContactForm({ data, introImages = NO_IMAGES, revision }: { data: SiteSettings; introImages?: HomeIntroImages; revision?: string }) {
    const session = useManagedFormAction(saveSettings, revision);
    // 홈페이지 지도에서 소개 사진을 눌러 들어오면 접힌 묶음을 펼쳐 바로 보여 준다
    useEffect(() => {
        if (window.location.hash !== `#${PHOTOS_ID}`) return;
        const target = document.getElementById(PHOTOS_ID);
        openFolds(target);
        target?.scrollIntoView({ block: "start" });
    }, []);
    return <ContactFormInner key={session.formKey} data={data} introImages={introImages} revision={revision} onDiscard={session.onDiscard} session={session} />;
}
