import { DEFAULT_LOBBY, DEFAULT_ROOMS } from "@/config/default-content";

/**
 * /studio 공간(연습실·로비) 데이터의 타입과 기본값.
 * 초기 설치용 공간은 조회 실패나 정상 빈 목록에 대신 표시하지 않는다.
 */
export type StudioSpaceData = {
    name: string;
    subtitle?: string;
    description?: string;
    prices: { label: string; value: string; unit: string }[];
    features: string[];
    notes?: string[];
    images: string[];
};

/** 공간 초기값. 값은 고객 고유 내용이라 src/config/default-content.ts에 있다. */
export const FALLBACK_ROOMS: StudioSpaceData[] = DEFAULT_ROOMS;
export const FALLBACK_LOBBY: StudioSpaceData = DEFAULT_LOBBY;
