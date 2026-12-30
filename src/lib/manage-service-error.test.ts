import { describe, expect, it, vi } from "vitest";
import { managedWriteError } from "./manage-target";
import { commitManagedPatch, UNKNOWN_PATCH_RESULT } from "./manage-patch-result";
import { commitManagedOrder, UNKNOWN_ORDER_RESULT } from "./manage-order-result";
import { createManagedDocument, UNKNOWN_CREATE_RESULT } from "./manage-create-result";
import { reportError } from "./error-reporting";
import { uploadImageIfPresent } from "./manage-upload";
vi.mock("./error-reporting", () => ({ reportError: vi.fn() }));

describe("관리 작업 오류 번역", () => {
    it.each([
        [401, "접근할 권한"], [403, "접근할 권한"], [402, "결제 상태"], [429, "요청이 너무"],
        [500, "잠시 응답"], [503, "잠시 응답"], [504, "응답 시간"], [408, "응답 시간"],
    ] as const)("%i 오류는 한국어 안내만 전달한다", (status, msg) => {
        const error = Object.assign(new Error("Unauthorized - Session not found"), { statusCode: status });
        const result = managedWriteError(error);
        expect(result).toContain(msg);
        expect(result).not.toMatch(/[a-z]/i);
        expect(managedWriteError({ response: { status } })).toBe(result);
    });
    it("검증 안내를 보존하고 외부 영어는 차단한다", () => {
        const msg = "사진은 3MB 이하로 올려 주세요.";
        expect(managedWriteError(new Error(msg))).toBe(msg);
        expect(managedWriteError(new Error("요청 실패: Payment Required"))).not.toContain("Payment");
        expect(managedWriteError(new Error("undocumented failure"))).not.toMatch(/[a-z]/i);
    });
    it.each([["fetch failed", "연결이 끊겼어요"], ["ETIMEDOUT", "응답 시간"], ["socket hang up", "연결이 끊겼어요"]])("%s 커밋 결과 불확실성과 원본 보고를 보존한다", async (message, hint) => {
        const raw = new Error(message);
        const fail = vi.fn().mockRejectedValue(raw);
        for (const [run, unknown] of [
            [() => commitManagedPatch(fail, "id", "crew"), UNKNOWN_PATCH_RESULT],
            [() => createManagedDocument({ create: fail } as never, { _type: "crew" }), UNKNOWN_CREATE_RESULT],
            [() => commitManagedOrder(fail, ["id"]), UNKNOWN_ORDER_RESULT],
        ] as const) {
            vi.mocked(reportError).mockClear();
            const result = await run().catch(managedWriteError);
            expect(result).toContain(hint);
            expect(result).toContain(unknown);
            expect(result).not.toContain(message);
            expect(reportError).toHaveBeenCalledWith(expect.any(String), raw);
        }
    });
    it("사진 오류는 커밋 전 안내이며 원문은 보고 함수에만 전달", async () => {
        const error = Object.assign(new Error("Payment Required"), { statusCode: 402 });
        const file = new File([new Uint8Array([137,80,78,71,13,10,26,10])], "photo.png", { type: "image/png" });
        const result = await uploadImageIfPresent({ assets: { upload: vi.fn().mockRejectedValue(error) } } as never, file).catch(managedWriteError);
        expect(result).toContain("사진을 올리지 못했어요. 저장소 이용 한도나 결제 상태");
        expect(result).not.toMatch(/Payment|이미 반영/);
        expect(reportError).toHaveBeenCalledWith("manage-upload", error);
    });
});
