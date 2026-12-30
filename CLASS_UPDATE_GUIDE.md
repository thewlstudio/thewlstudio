> **구버전 자료입니다. 아래 코드 수정 절차는 사용하지 마세요.**
>
> 홈페이지의 [관리 허브](/manage)에서 [강사 목록](/manage/instructors)을 여세요. 수업 목록은 [Class 커리큘럼](/manage/instructors/curriculum)에서 수정합니다.
> 현행 절차는 [관리 안내서](MANAGE_GUIDE.md)를 따르세요. 아래는 이전 방식의 기록입니다.

---

# White Light Studio - Class & Instructor Update Guide (2026 最新 버전)

이 문서는 새로운 클래스(강사)를 추가하거나 기존 강사 정보를 수정할 때 참고해야 할 **최신 통합 모달(Modal) 기반 디자인 가이드라인**입니다. 

과거와 달리 강사별로 세부 페이지 폴더를 따로 만들 필요가 없으며, **`src/app/class/page.tsx` 파일 내의 `CLASSES` 배열 데이터 하나만 수정하면 리스트와 팝업(모달) 창이 모두 자동으로 생성 및 연동**됩니다.

---

## 1. 강사 정보 추가 방법 (`src/app/class/page.tsx`)

`src/app/class/page.tsx` 파일을 열고, 상단에 위치한 `CLASSES` 배열에 새로운 강사 객체(Object)를 추가하세요. 

### 💡 `CLASSES` 데이터 구조 및 필수 속성

```tsx
    {
        id: "flute-parkig-t",               // 고유 ID (악기명-강사이름-t 형식 권장)
        category: "FLUTE CLASS",            // 영문 대문자 클래스명 (예: VOCAL MUSIC CLASS)
        instructor: "박인국",                 // 강사명 (통일성을 위해 한글 이름만 작성, 영문 괄호X)
        
        // 1. 좌측 썸네일 (리스트 화면용)
        image: "/images/ParkIG_T_2.svg",    // 좌측 박스에 들어갈 이미지 (배경 투명을 위해 svg 권장)
        imagePosition: "object-top",        // 이미지 위치 및 크기 조정 (필요시 scale-[1.5] origin-[center_10%] 추가)
        
        // 2. 팝업(모달) 상세 화면용 원본 사진
        modalImage: "/images/ParkIG_T.png", // 팝업창 안의 사각형 프레임에 들어갈 퓨어한 원본 사진 (png/jpg)
                                            // 비워둘 경우("") image의 svg가 그대로 들어감.
        
        // 3. 우측 배경 은은한 이미지 (리스트 호버용)
        bgImage: "/images/ParkIG_T_N.png",  // 우측에 크게 나타나는 배경용 흑백/투명 이미지
        bgScale: "h-full",                  // 배경 이미지 상하 크기 조절 (h-[85%] 또는 h-full)
        bgPosition: "bottom-0 right-0 md:right-12", // 배경 이미지 여백 및 정렬 위치
        
        // 4. 모달창 내 텍스트 정보
        subtitle: "청아한 음색으로 마음을 사로잡는 플룻", // 모달 안 제목 아래 들어갈 캐치프레이즈
        lessonInfo: "1:1 Private & Group Lesson",       // 레슨 형태
        about: [                                        // 레슨 소개 (문단별로 배열 요소 지정)
            "레슨 소개 내용은 추후 업데이트될 예정입니다."
        ],
        process: [                                      // 커리큘럼/프로세스 (문단별로 배열 요소 지정)
            "준비 중입니다."
        ],
        
        // 5. 작업물(포트폴리오) 정보
        portfolioUrl: "https://www.youtube.com/@박인국-t3t", // 작업물 외부 링크
        portfolioText: "박인국 강사님의 플룻 커버와 작업물들을\n직접 확인해보세요.", 
            // ⚠️ [주의사항]: 줄바꿈을 할 때는 JSX 태그(<br />)를 쓰면 
            // Next.js Hydration 렌더링 오류(사이트 터짐)가 발생합니다. 
            // 반드시 문자열 안에 따옴표와 \n (엔터)를 사용하여 줄바꿈 하세요.
            // (특정 플랫폼명 유튜브/인스타/사운드클라우드 등은 언급 생략 권장)
            
        portfolioBtn: "작업물 보기"          // 버튼 텍스트 (작업물 듣기 / 작업물 보기)
    }
```

---

## 2. 이미지 세팅 핵심 규칙 (매우 중요)

### 2-1. 좌우측 이미지의 분리
리스트 페이지의 심미성을 위해 강사 1명당 총 3가지 형태의 이미지가 필요할 수 있습니다.
1. `image`: 좌측 네모 상자 안에 들어갈 이미지. 여백이 투명하게 빠진 `SVG` 포맷을 자주 사용합니다.
2. `bgImage`: 우측 배경 전체에 은은하게 깔리는 이미지. `PNG` 포맷 (`_N.png` 네이밍 룰)을 주로 사용합니다.
3. `modalImage`: 세부 팝업창 안에 들어갈 효과 없는 오리지널 사진. 배경이 있는 파일이어도 무방합니다. (추가 세팅값 없이 퓨어한 버전)

### 2-2. 썸네일(`image`) 크기 및 위치 조정 (`imagePosition`)
새로 추가한 강사의 사진(주로 SVG)이 다른 강사들의 얼굴 크기와 다르거나 아래로 쏠려 있다면, Tailwind CSS의 코어 유틸리티를 활용해 코드로만 사진을 확대/이동시킵니다.
*   **크기 확대**: `scale-[1.5]` (1.5배), `scale-[1.8]`, `scale-[2.2]` 등으로 조절
*   **기준점 변경**: 얼굴이 잘리지 않도록 `origin-[center_10%]`(상단 위주로 확대), `origin-[center_30%]` 등으로 조절
*   **적용 예시**: `imagePosition: "object-top scale-[1.5] origin-[center_30%]"`

### 2-3. 우측 배경(`bgImage`) 정렬 (`bgPosition`, `bgScale`)
우측에 사람 형체가 나타날 때 위아래 가로줄 범위에 맞게 사이즈와 위치를 잡아줍니다.
*   여백이 많으면 `h-full bottom-0 right-12` 사용
*   위로 너무 튀어나오면 `h-[85%] bottom-0 right-8` 등 조정

---

## 3. 자주 발생하는 오류 및 대처법

- **사이트가 하얗게 백화현상(Crash) 발생 시**:
    - 가장 흔한 원인은 `portfolioText` 등의 `CLASSES` 배열 내부에서 `<br />`이나 `<>...</>` 같은 JSX 문법을 사용했을 때 발생합니다. **배열 안에는 순수 문자열(`"..."`)과 구동 환경 이스케이프(`\n`)만 사용**해야 합니다.
- **이미지가 안 보일 때**: 
    - `public/images/` 폴더 내에 정확히 대소문자를 구분하여 파일이 올라가 있는지 확인하세요. (예: `JungJR_T.png`) 
