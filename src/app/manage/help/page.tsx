import Link from "../_components/GuardedLink";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/manage-auth";
import { manageLoginHref } from "@/lib/manage-login-path";
import ManageNav from "../ManageNav";
import OnboardingReset from "./OnboardingReset";

export const metadata = { title: "사용 안내" };

type Item = { q: string; a: React.ReactNode };
type Group = { title: string; items: Item[] };

const L = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Link href={href} className="font-semibold underline underline-offset-4 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-sm">
        {children}
    </Link>
);

const GROUPS: Group[] = [
    {
        title: "처음 시작할 때",
        items: [
            {
                q: "어디서 무엇을 고칠 수 있나요?",
                a: (
                    <ul className="list-disc pl-5 space-y-1">
                        <li><L href="/manage/instructors">강사</L> — 수업 강사의 소개, 사진, 수업 정보, <L href="/manage/instructors/curriculum">Class 커리큘럼</L></li>
                        <li><L href="/manage/crew">Crew</L> — 크루 프로필, 경력, 소셜 링크</li>
                        <li><L href="/manage/works">Works</L> — 작업물 목록과 상세 페이지 내용</li>
                        <li><L href="/manage/studio">Studio</L> — 연습실·로비 카드, 서비스·장비·멤버십·이용 안내</li>
                        <li><L href="/manage/contact">Contact</L> — 전화·주소·지도, 예약·SNS 링크, 홈페이지 소개 문구와 사진 5장</li>
                    </ul>
                ),
            },
            {
                q: "여기서 바꿀 수 없는 부분도 있나요?",
                a: (
                    <>
                        네. 첫 화면 로고, ‘RECORD YOUR SOUND’, 스튜디오 맨 위 사진, ‘READY TO RECORD?’, 메뉴 이름, 꼬리말, 검색 결과의 제목·설명, 공유 이미지와 파비콘은 고정돼 있어요. <L href="/manage/map">홈페이지 지도</L>에 ‘고정’으로 표시해 두었고, 바꾸려면 개발자에게 요청해 주세요.
                    </>
                ),
            },
            {
                q: "고치면 홈페이지에 언제 반영되나요?",
                a: "&lsquo;저장하기&rsquo;를 누르면 바로 반영돼요. 저장하기 전에는 홈페이지가 바뀌지 않아요. 저장한 뒤에는 각 화면의 &lsquo;홈페이지에서 미리보기&rsquo;나 허브의 &lsquo;홈페이지 보기&rsquo;로 확인해 보세요.",
            },
            {
                q: "새 항목을 올리기 전에 먼저 확인해 볼 수 있나요?",
                a: "네. 새로 만들 때(또는 수정할 때) ‘홈페이지에서 숨김’을 선택해 저장하세요. 데이터는 공개되어 있으니 비밀번호나 개인정보를 적지 마세요. 저장한 뒤 ‘홈페이지에서 미리보기’를 누르면 실제 화면으로 확인할 수 있어요(화면 아래 ‘미리보기 중’ 띠가 보여요). 마음에 들면 공개로 바꿔 저장하세요. 미리보기는 저장한 내용 기준이고, 이미 공개 중인 항목을 고치면 저장하는 즉시 반영돼요.",
            },
            {
                q: "저장하지 않고 나가면 어떻게 되나요?",
                a: "고친 내용이 있으면 &ldquo;저장하지 않은 변경사항이 있어요&rdquo;가 보이고, 다른 곳으로 이동하려 하면 한 번 더 물어봐요. 처음 상태로 돌리고 싶으면 &lsquo;변경 버리기&rsquo;를 누르세요. Ctrl+S (맥은 ⌘+S)를 눌러도 저장돼요.",
            },
        ],
    },
    {
        title: "자주 하는 작업",
        items: [
            {
                q: "사진을 바꾸고 싶어요",
                a: "수정 화면의 사진 칸에서 &lsquo;사진 고르기&rsquo;를 누르세요. 파일을 고르면 미리보기가 바로 바뀌고, &lsquo;저장하기&rsquo;를 눌러야 홈페이지에 반영돼요. 큰 사진은 자동으로 줄이며, 준비된 사진은 한 장당 2.8MB 이하여야 해요. 여러 장을 한 번에 보내기 어려우면 나눠 저장해 주세요.",
            },
            {
                q: "강사 사진에서 얼굴이 잘려 보여요",
                a: "강사 수정 화면의 사진 칸 아래 &lsquo;사진에서 보여줄 부분&rsquo;에서 얼굴 위치를 골라 보세요. 위쪽 미리보기가 바로 바뀌어요. 그래도 맞지 않으면 &lsquo;사진 자르기&rsquo;로 얼굴이 가운데 오게 잘라 주세요.",
            },
            {
                q: "홈페이지 첫 화면의 소개 사진을 바꾸고 싶어요",
                a: (
                    <>
                        <L href="/manage/contact#home-photos">Contact → 홈페이지 소개 사진</L>을 펼쳐 한 장씩 바꿔요. 한 번에 3장까지 고르고 저장하면 안전해요. 마음에 들지 않으면 ‘기본 사진으로 되돌리기’를 누르고 저장하세요.
                    </>
                ),
            },
            {
                q: "새 항목(강사·크루·작업물·공간)을 추가하려면요?",
                a: "각 목록 화면 오른쪽 위의 &lsquo;+ 새 …&rsquo; 버튼을 누르세요. 빨간 별(*)이 붙은 칸은 꼭 채워야 해요. 새 작업물은 &lsquo;홈페이지에서 숨김&rsquo;으로 시작하니, 준비가 되면 공개로 바꿔 저장하세요. 홈페이지 주소(영문)는 만든 뒤에 바꿀 수 없으니 신중하게 정해 주세요.",
            },
            {
                q: "순서를 바꾸고 싶어요",
                a: "목록 화면에서는 줄 왼쪽의 ▲▼ 버튼으로, 작업물 상세 블록·크루 섹션·사진 목록에서는 ▲▼ 버튼이나 끌어서 바꿀 수 있어요. 작업물 목록은 발매일 최신순으로 자동 정렬돼서 순서를 바꾸는 대신 발매일을 고치면 돼요.",
            },
            {
                q: "잠깐만 숨기고 싶을 때와 삭제의 차이는요?",
                a: "‘홈페이지에서 숨김’을 선택하면 관리 목록에 내용이 그대로 남아요. ‘삭제’를 누르면 휴지통으로 옮겨져요. 둘 다 나중에 되돌릴 수 있어요.",
            },
            {
                q: "삭제했는데 되돌릴 수 있나요?",
                a: "삭제 직후에 화면 아래에 뜨는 &lsquo;되돌리기&rsquo; 버튼을 누르면 바로 복원돼요. 시간이 지났다면 목록 위의 &lsquo;휴지통 보기&rsquo;에서 &lsquo;복원&rsquo;을 누르세요. 휴지통에 있는 동안은 홈페이지에 나오지 않아요.",
            },
            {
                q: "가격이나 안내 문구를 바꾸고 싶어요",
                a: (
                    <>
                        <L href="/manage/studio/info">Studio → 서비스·장비·멤버십·이용 안내</L>에서 가격과 문구를, 연습실별 가격은 해당 연습실 수정 화면에서 바꿔요. 전화번호·주소·링크는 <L href="/manage/contact">Contact</L>에서 바꿔요.
                    </>
                ),
            },
            {
                q: "링크(인스타그램, 유튜브 등)는 어떻게 넣나요?",
                a: "해당 사이트에서 주소창의 주소를 통째로 복사해서 붙여넣으면 돼요. 지도는 주소만 적으면 홈페이지가 알아서 만들어요. 주소가 올바르지 않으면 저장할 때 알려 줘요.",
            },
            {
                q: "작업물의 상세 내용(설명·크레딧 등)은 어떻게 꾸미나요?",
                a: "작업물 수정 화면 아래쪽 &lsquo;상세 페이지 내용&rsquo;에서 블록을 추가하고 채워요. 블록은 접었다 펼 수 있고, 위아래로 순서를 바꿀 수 있어요. 블록 위의 &lsquo;미리보기&rsquo;를 누르면 저장하기 전에 실제 모습에 가깝게 볼 수 있어요. 오디오 파일을 새로 올리는 일은 /admin에서만 할 수 있고, 이 화면의 비밀번호가 아니라 별도의 Sanity 계정이 필요해요.",
            },
        ],
    },
    {
        title: "막혔을 때",
        items: [
            {
                q: "&lsquo;저장 기능이 켜지지 않았어요&rsquo;라고 나와요",
                a: "개발자가 설정을 해야 하는 상태예요. 내용을 보는 것은 되지만 저장은 안 돼요. 개발자에게 &ldquo;SANITY_API_WRITE_TOKEN 설정을 요청해 주세요&rdquo;라고 알려 주세요.",
            },
            {
                q: "&lsquo;로그인이 만료됐어요&rsquo;라고 나와요",
                a: "로그인은 12시간 동안 유지돼요. 작성하던 내용은 화면에 그대로 있으니, 새 탭에서 다시 로그인한 뒤 원래 화면으로 돌아와 &lsquo;저장하기&rsquo;를 누르세요. 화면을 새로고침하면 작성한 내용이 사라질 수 있으니 새로고침하지 마세요.",
            },
            {
                q: "비밀번호를 잊었거나 바꾸고 싶어요",
                a: "이 화면에서는 바꿀 수 없어요. 홈페이지를 관리해 주는 담당자가 Vercel에서 MANAGE_PASSWORD와 MANAGE_SECRET을 함께 새 값으로 바꾸고 다시 배포해야 해요. 두 값을 함께 바꾸면 이미 로그인한 기기도 모두 로그아웃돼요. 로그인 화면의 &lsquo;비밀번호를 잊으셨나요?&rsquo;에도 같은 안내가 있어요.",
            },
            {
                q: "다른 창에서 먼저 저장됐다고 나와요",
                a: "두 사람이 같은 내용을 열어 두었거나 창을 두 개 띄운 경우예요. 먼저 저장한 내용을 덮어쓰지 않으려고 저장을 멈춘 거라 아무것도 사라지지 않았어요. 쓰던 내용을 복사해 두고, 화면을 새로 연 뒤 다시 고쳐서 저장하세요.",
            },
            {
                q: "빨간 안내가 나오면서 저장이 안 돼요",
                a: "고칠 칸이 있으면 그 칸 바로 아래나 화면 위쪽 목록에 빨간 글씨로 알려 줘요. 목록의 항목을 누르면 그 칸으로 이동해요. 저장 자체가 안 된 이유는 화면 아래 저장하기 버튼 옆에 나와요. 안내대로 고치고 다시 저장하세요. 같은 메시지가 계속 나오면 개발자에게 화면과 메시지를 알려 주세요.",
            },
            {
                q: "실수로 잘못 저장했어요",
                a: "수정 화면 제목 아래의 &lsquo;변경 이력 보기&rsquo;를 누르세요. 저장한 시각마다 무엇이 바뀌었는지 보고, 원하는 시점으로 직접 되돌릴 수 있어요. 연락처·링크·홈 소개·커리큘럼은 한 묶음으로 저장돼서 되돌리면 함께 돌아가요. 보관 기간은 저장소(Sanity) 요금제에 따라 달라서 무료는 3일, 유료(Growth)는 90일이에요. 되도록 바로 확인해 주세요.",
            },
            {
                q: "이력에도 없는 예전 내용으로 되돌릴 수 있나요?",
                a: "백업 파일이 있으면 개발자가 되돌릴 수 있어요. 백업은 저절로 만들어지지 않아서, 담당자가 정기적으로 파일을 받아 따로 보관해야 해요. 마지막 백업이 언제인지 가끔 담당자에게 확인해 주세요. 되돌려야 할 때는 &lsquo;언제, 어느 화면의 무엇이 잘못됐는지&rsquo;를 적어 전달하면 빨라요.",
            },
        ],
    },
];

export default async function HelpPage() {
    if (!(await isAuthenticated())) redirect(manageLoginHref("/manage/help"));

    return (
        <main id="main-content" className="max-w-2xl mx-auto px-5 py-8 md:py-12">
            <ManageNav title="사용 안내" />
            <p className="text-sm text-neutral-600 mb-3 leading-relaxed">
                처음 사용하셔도 괜찮아요. 궁금한 항목을 눌러 펼쳐 보세요.
            </p>
            <p className="text-sm mb-6">
                <Link href="/manage/map" className="font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-sm">
                    홈페이지의 어느 부분을 어디서 고치는지 한눈에 보기 → 홈페이지 지도
                </Link>
            </p>

            <div className="space-y-8">
                {GROUPS.map((g) => (
                    <section key={g.title} aria-labelledby={`g-${g.title}`}>
                        <h2 id={`g-${g.title}`} className="text-lg font-black tracking-tight mb-3">
                            {g.title}
                        </h2>
                        <div className="space-y-2">
                            {g.items.map((item) => (
                                <details key={item.q} className="group rounded-xl border border-neutral-200 bg-white open:border-neutral-400">
                                    <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black rounded-xl">
                                        <span dangerouslySetInnerHTML={{ __html: item.q }} />
                                        <span aria-hidden="true" className="text-neutral-500 text-lg leading-none group-open:rotate-45 transition-transform">+</span>
                                    </summary>
                                    <div className="px-4 pb-4 text-sm text-neutral-700 leading-relaxed">
                                        {typeof item.a === "string" ? <p dangerouslySetInnerHTML={{ __html: item.a }} /> : item.a}
                                    </div>
                                </details>
                            ))}
                        </div>
                    </section>
                ))}
            </div>

            <OnboardingReset />

            <p className="text-sm text-neutral-500 mt-10 border-t border-neutral-200 pt-4 leading-relaxed">
                이 안내에 없는 문제가 생기면 개발자에게 어느 화면에서 무엇을 하다가 어떤 메시지가 나왔는지 알려 주세요.
            </p>
        </main>
    );
}
