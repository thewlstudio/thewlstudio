import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

/**
 * 쓰기 전용 Sanity 클라이언트 — 서버에서만 사용한다.
 *
 * SANITY_API_WRITE_TOKEN은 절대 클라이언트로 노출되면 안 되므로
 * NEXT_PUBLIC_ 접두사를 쓰지 않으며, 이 파일은 "server-only"로 잠가 둔다.
 */

const token = process.env.SANITY_API_WRITE_TOKEN;

export function isWriteConfigured(): boolean {
    return Boolean(token);
}

export function getWriteClient() {
    if (!token) {
        throw new Error(
            "저장 기능이 아직 설정되지 않았어요. 관리자에게 저장소 쓰기 권한 설정을 요청해 주세요."
        );
    }
    return createClient({
        projectId,
        dataset,
        apiVersion,
        token,
        useCdn: false,
    });
}
