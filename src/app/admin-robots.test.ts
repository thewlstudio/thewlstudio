import { expect, it } from "vitest";
import { resolveRobots as robotsMeta } from "next/dist/lib/metadata/resolvers/resolve-basics";
import { resolveRobots as robotsText } from "next/dist/build/webpack/loaders/metadata/resolve-route-data";
import robots from "./robots";

it("Studio의 루트와 하위 경로에 noindex, nofollow를 지정한다", async () => {
    const { metadata } = await import("./admin/[[...index]]/layout");
    expect(robotsMeta(metadata.robots)?.basic).toBe("noindex, nofollow");
});

it("robots.txt는 /admin 자체와 하위 경로를 차단하고 기존 API 차단을 유지한다", () => {
    const output = robotsText(robots());
    expect(output).toMatch(/^User-Agent: \*$/m);
    expect(output).toMatch(/^Allow: \/$/m);
    expect(output).toMatch(/^Disallow: \/api\/$/m);
    expect(output).toMatch(/^Disallow: \/admin$/m);
});
