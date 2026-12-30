export default function ClassLoading() {
    return (
        <main id="main-content" className="relative bg-white min-h-screen w-full overflow-hidden text-black font-sans">
            <p role="status" className="sr-only">클래스 정보를 불러오고 있습니다.</p>
            <section aria-hidden="true" className="pt-40 pb-24 px-4 lg:px-12 mx-auto max-w-7xl">
                {/* Header - border-l-4 style with subtitle */}
                <div className="mb-24 mt-12 pl-4 md:pl-0 border-l-4 border-neutral-200 animate-pulse">
                    <div className="h-10 md:h-20 w-56 md:w-96 bg-neutral-200 rounded ml-4" />
                    <div className="h-3 w-40 bg-neutral-200 rounded ml-4 mt-4" />
                </div>

                {/* Curriculum section skeleton */}
                <div className="mb-32 md:mb-48 animate-pulse">
                    <div className="mb-10 lg:mb-12 border-b border-neutral-100 pb-6 px-4 md:px-8 flex flex-col md:flex-row md:items-end md:justify-between">
                        <div className="h-8 md:h-12 w-48 md:w-72 bg-neutral-200 rounded" />
                        <div className="h-3 w-24 bg-neutral-200 rounded mt-4 md:mt-0" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-0 px-4 md:px-8 mt-8 pb-4">
                        <div className="md:pr-12 md:border-r border-neutral-100">
                            <div className="h-4 w-36 bg-neutral-200 rounded mb-6" />
                            <div className="space-y-5 pl-5 border-l border-neutral-100">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <div key={i} className="h-3 bg-neutral-200 rounded" style={{ width: `${60 + i * 5}%` }} />
                                ))}
                            </div>
                        </div>
                        <div className="md:pl-16">
                            <div className="h-4 w-28 bg-neutral-200 rounded mb-6" />
                            <div className="space-y-5 pl-5 border-l border-neutral-100">
                                {Array.from({ length: 3 }).map((_, i) => (
                                    <div key={i} className="h-3 bg-neutral-200 rounded" style={{ width: `${65 + i * 8}%` }} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Instructors heading */}
                <div className="mb-0 border-b border-neutral-100 pb-4 md:pb-6 px-4 md:px-8 animate-pulse">
                    <div className="h-8 md:h-12 w-48 md:w-64 bg-neutral-200 rounded" />
                </div>

                {/* Instructor list */}
                <ul className="flex flex-col">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <li
                            key={i}
                            className="border-b border-black/10 animate-pulse list-none"
                        >
                            {/* ClassClient의 강사 줄과 같은 사진 폭·간격·전환 지점을 쓴다. */}
                            <div className="py-7 md:py-9 px-4 md:px-8 w-full">
                                <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-8 w-full">
                                    <div className="w-24 md:w-28 aspect-[3/4] bg-neutral-200 shrink-0" />
                                    <div className="flex flex-col flex-grow min-w-0 sm:items-start items-center">
                                        <div className="h-[1.03125rem] w-20 bg-neutral-200 mb-1.5" />
                                        <div className="h-7 sm:h-8 md:h-9 w-40 md:w-64 bg-neutral-200" />
                                        <div className="mt-2 h-4 sm:h-5 w-28 md:w-40 bg-neutral-200" />
                                    </div>
                                    <div className="h-8 sm:h-9 w-6 bg-neutral-100 shrink-0" />
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    );
}
