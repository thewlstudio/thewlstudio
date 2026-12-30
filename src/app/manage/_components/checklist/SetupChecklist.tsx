"use client";

import Link from "../GuardedLink";
import { checklist, STEPS } from "./storage";

/** 허브의 처음 사용 안내 안에 들어가는 "처음 설정" 목록. 행동이 일어나면 자동으로 체크된다. */
export default function SetupChecklist({ done }: { done: ReadonlySet<string> }) {
    const total = STEPS.length;
    const count = STEPS.filter((s) => done.has(s.id)).length;

    return (
        <div>
            <h3 className="text-sm font-black">
                처음 설정 <span className="text-neutral-600 font-bold">{count}/{total}</span>
            </h3>
            <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={count}
                aria-label="처음 설정 진행률"
                className="mt-3 h-2 rounded-full bg-neutral-200 overflow-hidden"
            >
                <div className="h-full bg-black transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(count / total) * 100}%` }} />
            </div>
            {count === total ? (
                <p className="mt-4 text-sm font-bold text-green-700">모두 마쳤어요! 이제 마음껏 쓰셔도 돼요. 궁금한 건 언제든 사용 안내에서 찾아보세요.</p>
            ) : (
                <p className="mt-4 text-sm text-neutral-600">하나씩 해 보면 사용법을 금방 익혀요. 하면 자동으로 체크돼요.</p>
            )}
            <ol className="mt-3 space-y-2">
                {STEPS.map((s) => {
                    const ok = done.has(s.id);
                    return (
                        <li key={s.id} className="flex items-start gap-3">
                            <span
                                aria-hidden="true"
                                className={`mt-0.5 w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-black ${ok ? "bg-green-600 text-white" : "border-2 border-neutral-300 text-transparent"}`}
                            >
                                ✓
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className={`text-sm font-bold ${ok ? "text-neutral-600 line-through" : ""}`}>
                                    {s.title}
                                    <span className="sr-only">{ok ? " (완료)" : " (아직 안 함)"}</span>
                                </p>
                                {!ok && <p className="text-sm text-neutral-600 leading-relaxed">{s.desc}</p>}
                            </div>
                            {!ok &&
                                (s.href === "/" ? (
                                    <a
                                        href={s.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="shrink-0 h-10 px-3 rounded-lg border-2 border-black text-sm font-bold flex items-center hover:bg-black hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                        onClick={() => checklist.mark("view-site")}
                                    >
                                        {s.cta}
                                    </a>
                                ) : (
                                    <Link
                                        href={s.href}
                                        className="shrink-0 h-10 px-3 rounded-lg border-2 border-black text-sm font-bold flex items-center hover:bg-black hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                                    >
                                        {s.cta}
                                    </Link>
                                ))}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
