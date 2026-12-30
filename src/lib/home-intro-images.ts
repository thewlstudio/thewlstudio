import { isPublicImageSource } from "./public-image";

export const HOME_INTRO_SLOTS = [
    { key: "slot1", label: "왼쪽 위 (로비)", defaultSrc: "/images/lobby_2.jpg", defaultAlt: "로비" },
    { key: "slot2", label: "오른쪽 위 (A룸)", defaultSrc: "/images/room_a_3.jpg", defaultAlt: "A룸" },
    { key: "slot3", label: "오른쪽 가운데 (C룸)", defaultSrc: "/images/room_c_3.jpg", defaultAlt: "C룸" },
    { key: "slot4", label: "왼쪽 아래 (D룸)", defaultSrc: "/images/room_d_1.jpg", defaultAlt: "D룸" },
    { key: "slot5", label: "오른쪽 아래 (B룸)", defaultSrc: "/images/room_b_3.jpg", defaultAlt: "B룸" },
] as const;

export type HomeIntroSlotKey = typeof HOME_INTRO_SLOTS[number]["key"];
export type HomeIntroImages = Record<HomeIntroSlotKey, string | null>;

export const HOME_INTRO_IMAGES_PROJECTION = `"homeIntroImages": homeIntroImages{
    ${HOME_INTRO_SLOTS.map(({ key }) => `"${key}": ${key}.asset->url`).join(", ")}
}`;

export function mergeHomeIntroImages(raw: unknown): HomeIntroImages {
    const v = raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
    const images = {} as HomeIntroImages;
    for (const { key } of HOME_INTRO_SLOTS) {
        const src = v[key];
        images[key] = typeof src === "string" && /^https:\/\/cdn\.sanity\.io\//i.test(src) && !/[\s\\]/.test(src) && isPublicImageSource(src) ? src : null;
    }
    return images;
}
