export default function CrewLoading() {
    return (
        <main id="main-content" className="relative bg-white min-h-screen w-full overflow-hidden text-black font-sans">
            <p role="status" className="sr-only">크루 정보를 불러오고 있습니다.</p>
            {/* CrewClient의 여백·열 수·카드 순서와 같아야 전환 때 위치가 바뀌지 않는다. */}
            <section aria-hidden="true" className="pt-40 pb-24 px-6 lg:px-12 mx-auto max-w-7xl">
                <div className="mb-20 mt-8 pl-4 border-l-4 border-neutral-200 animate-pulse">
                    <div className="h-10 md:h-[4.5rem] w-48 md:w-96 bg-neutral-200" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-12 gap-x-6 lg:gap-y-16 lg:gap-x-8">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="flex flex-col animate-pulse">
                            <div className="aspect-[3/4] w-full bg-neutral-200 mb-4" />
                            <div className="flex flex-col space-y-1">
                                <div className="h-[1.03125rem] w-2/3 bg-neutral-200" />
                                <div className="h-7 md:h-8 w-1/2 bg-neutral-200" />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
