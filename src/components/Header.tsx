"use client";

import { usePublicMotion } from "@/hooks/usePublicMotion";
import { useState, useEffect, useRef, useSyncExternalStore, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { Instagram } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePublicDialog } from "@/hooks/usePublicDialog";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { focusPageElement, pageFocusTarget } from "@/lib/page-focus";
import { SITE_NAME } from "@/config/site";

const emptySubscribe = () => () => {};

/** 메뉴 안의 현재 위치. 해시 링크는 같은 페이지를 여러 번 가리키므로 대상에서 뺀다. */
function currentLocation(pathname: string, href: string): "page" | "true" | undefined {
    if (pathname === href) return "page";
    return href !== "/" && pathname.startsWith(`${href}/`) ? "true" : undefined;
}

/** 헤더의 열기 버튼과 오버레이 내부 닫기 버튼이 같은 아이콘을 쓰도록 공유 */
function MenuIcon({ isOpen }: { isOpen: boolean }) {
    const { reduced, transitionFor } = usePublicMotion();
    if (reduced) {
        return (
            <svg aria-hidden="true" focusable="false" width="34" height="34" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" d={isOpen ? "M 6 18 L 18 6" : "M 4 6 L 20 6"} />
                {!isOpen && <path stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" d="M 4 12 L 20 12" />}
                <path stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" d={isOpen ? "M 6 6 L 18 18" : "M 4 18 L 20 18"} />
            </svg>
        );
    }
    return (
        <svg aria-hidden="true" focusable="false" width="34" height="34" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <motion.path
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                animate={isOpen ? "open" : "closed"}
                initial={false}
                variants={{
                    closed: { d: "M 4 6 L 20 6" },
                    open: { d: "M 6 18 L 18 6" }
                }}
                transition={transitionFor({ duration: 0.3, ease: "easeInOut" })}
            />
            <motion.path
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                d="M 4 12 L 20 12"
                animate={isOpen ? "open" : "closed"}
                initial={false}
                variants={{
                    closed: { opacity: 1 },
                    open: { opacity: 0 }
                }}
                transition={transitionFor({ duration: 0.3, ease: "easeInOut" })}
            />
            <motion.path
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                animate={isOpen ? "open" : "closed"}
                initial={false}
                variants={{
                    closed: { d: "M 4 18 L 20 18" },
                    open: { d: "M 6 6 L 18 18" }
                }}
                transition={transitionFor({ duration: 0.3, ease: "easeInOut" })}
            />
        </svg>
    );
}

export default function Header() {
    const { transitionFor } = usePublicMotion();
    const { instagramUrl } = useSiteSettings();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isMenuActive, setIsMenuActive] = useState(false);
    const pathname = usePathname();
    const menuRef = useRef<HTMLDivElement>(null);
    const toggleButtonRef = useRef<HTMLButtonElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const openTarget = useRef(false);
    const returnToTrigger = useRef(true);
    const pendingNavigation = useRef<{ source: string; destination: URL } | null>(null);
    const closeMenu = useCallback(() => { openTarget.current = false; setIsMenuOpen(false); }, []);
    const restoreMenuFocus = useCallback(() => {
        if (returnToTrigger.current) return true;
        const pending = pendingNavigation.current;
        pendingNavigation.current = null;
        if (pending && pending.source === pending.destination.pathname && pending.destination.origin === location.origin && pending.destination.pathname === location.pathname && pending.destination.search === location.search && pending.destination.hash === location.hash) {
            focusPageElement(pageFocusTarget(pending.destination.hash), { reveal: true });
        }
        return false;
    }, []);
    const navigateFromMenu = useCallback((href: string) => {
        pendingNavigation.current = { source: location.pathname, destination: new URL(href, location.href) };
        returnToTrigger.current = false;
        closeMenu();
    }, [closeMenu]);

    const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

    // /crew/[slug]는 상단 프로필 히어로가 bg-black이므로 /crew 목록만 라이트 헤더를 사용한다.
    const isLightThemePage =
        pathname.startsWith("/class") ||
        pathname.startsWith("/works") ||
        pathname === "/contact" ||
        pathname === "/crew";
    const headerTextColor = isLightThemePage ? "text-black" : "text-white";
    const current = (href: string) => currentLocation(pathname, href);
    // 현재 위치는 글자 밝기만으로 구분한다.
    const menuTone = (href: string) => current(href) ? "text-white" : "text-neutral-400";

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        const cancelPendingNavigation = () => { pendingNavigation.current = null; };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("hashchange", handleScroll);
        window.addEventListener("popstate", cancelPendingNavigation);
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("hashchange", handleScroll);
            window.removeEventListener("popstate", cancelPendingNavigation);
        };
    }, [pathname]);

    usePublicDialog({ active: isMenuActive, dialogRef: menuRef, triggerRef: toggleButtonRef,
        initialFocus: "a[href]", onClose: closeMenu, restoreFocus: restoreMenuFocus });

    const openMenu = () => {
        openTarget.current = true;
        returnToTrigger.current = true;
        pendingNavigation.current = null;
        setIsMenuActive(true);
        setIsMenuOpen(true);
    };
    const handleMenuExitComplete = () => {
        if (openTarget.current) return;
        setIsMenuActive(false);
    };

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
                    ? (isLightThemePage ? "bg-white/90 shadow-sm" : "bg-black/90") + " backdrop-blur-md py-4"
                    : "bg-transparent py-6"
                    }`}
            >
                <nav aria-label="메인 내비게이션" className="container mx-auto px-6 lg:px-12 flex justify-between items-center">
                    {/* Logo */}
                    <div className="z-50 relative">
                        <Link href="/" className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current rounded-sm">
                            <span className={`text-xl min-[360px]:text-2xl font-black uppercase tracking-tighter whitespace-nowrap hover:opacity-80 transition-opacity block ${headerTextColor}`}>
                                {SITE_NAME}
                            </span>
                        </Link>
                    </div>

                    {/* Right Controls */}
                    <div className="flex items-center gap-6 md:gap-8">
                        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={`hidden md:block hover:opacity-60 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current rounded-sm ${isMenuOpen ? "text-white" : headerTextColor}`}>
                            <Instagram strokeWidth={1.5} size={24} />
                        </a>
                        <button
                            type="button"
                            ref={toggleButtonRef}
                            className={`z-50 shrink-0 w-11 h-11 -mr-1 hover:opacity-60 transition-opacity flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current rounded-sm ${isMenuOpen ? "text-white" : headerTextColor}`}
                            onClick={() => (isMenuOpen ? closeMenu() : openMenu())}
                            aria-label={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
                            aria-expanded={isMenuOpen}
                            aria-controls="main-menu-overlay"
                        >
                            <MenuIcon isOpen={isMenuOpen} />
                        </button>
                    </div>
                </nav>
            </header>

            {mounted && createPortal(
                <AnimatePresence onExitComplete={handleMenuExitComplete}>
                    {isMenuOpen && (
                        <motion.div data-public-motion
                            ref={menuRef}
                            id="main-menu-overlay"
                            role="dialog"
                            tabIndex={-1}
                            data-lenis-prevent
                            aria-modal="true"
                            aria-label="사이트 메뉴"
                            initial={{ opacity: 0, y: "-100%" }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: "-100%" }}
                            transition={transitionFor({ duration: 0.6, ease: [0.76, 0, 0.24, 1] })}
                            className="fixed inset-0 z-[60] bg-black flex flex-col pb-32 px-6 lg:px-24 overflow-y-auto overscroll-contain"
                        >
                            {/* 오버레이 내부 헤더 바 */}
                            <div className="sticky top-0 z-20 -mx-6 lg:-mx-24 px-6 lg:px-24 py-6 bg-black flex justify-between items-center">
                                <Link href="/" onNavigate={() => navigateFromMenu("/")} className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current rounded-sm">
                                    <span className="text-xl min-[360px]:text-2xl font-black uppercase tracking-tighter whitespace-nowrap hover:opacity-80 transition-opacity block text-white">
                                        {SITE_NAME}
                                    </span>
                                </Link>
                                <div className="flex items-center gap-6 md:gap-8">
                                    <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hidden md:block hover:opacity-60 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current rounded-sm text-white">
                                        <Instagram strokeWidth={1.5} size={24} />
                                    </a>
                                    <button
                                        type="button"
                                        ref={closeButtonRef}
                                        className="z-20 shrink-0 w-11 h-11 -mr-1 hover:opacity-60 transition-opacity flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current rounded-sm text-white"
                                        onClick={closeMenu}
                                        aria-label="메뉴 닫기"
                                        aria-controls="main-menu-overlay"
                                    >
                                        <MenuIcon isOpen={true} />
                                    </button>
                                </div>
                            </div>

                            {/* Top Categories Grid */}
                            <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[45%_25%_30%] items-start relative mt-12 md:mt-24 gap-y-12">
                                <div className="hidden md:block absolute top-[16px] md:top-[18px] left-0 w-full border-t-[1px] border-white/40 z-0 pointer-events-none"></div>

                                {/* Category 1 */}
                                <motion.div data-public-motion
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={transitionFor({ delay: 0.3 })}
                                    className="flex flex-col relative z-10 pr-4"
                                >
                                    <div className="mb-10 w-max pr-8 md:pr-10 lg:pr-14 bg-black">
                                        <Link href="/" onNavigate={() => navigateFromMenu("/")} aria-current={current("/")}>
                                            <h3 className={`${menuTone("/")} text-xl md:text-2xl font-bold uppercase tracking-widest whitespace-nowrap hover:text-white transition-colors`}>{SITE_NAME}</h3>
                                        </Link>
                                    </div>
                                    <div className="flex flex-col space-y-5">
                                        <Link href="/#about" onNavigate={() => navigateFromMenu("/#about")} className="text-neutral-400 hover:text-white transition-colors text-[15px] font-medium tracking-[0.15em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm">ABOUT W.L STUDIO</Link>
                                        <Link href="/contact" onNavigate={() => navigateFromMenu("/contact")} aria-current={current("/contact")} className={`${menuTone("/contact")} hover:text-white transition-colors text-[15px] font-medium tracking-[0.15em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm`}>CONTACT</Link>
                                    </div>
                                </motion.div>

                                {/* Category 2 */}
                                <motion.div data-public-motion
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={transitionFor({ delay: 0.4 })}
                                    className="flex flex-col relative z-10 w-max"
                                >
                                    <div className="mb-10 w-[calc(100%+1.5rem)] md:w-[calc(100%+2.5rem)] pr-10 pl-6 md:pl-10 -ml-6 md:-ml-10 bg-black">
                                        <Link href="/studio" onNavigate={() => navigateFromMenu("/studio")} aria-current={current("/studio")}>
                                            <h3 className={`${menuTone("/studio")} text-xl md:text-2xl font-bold uppercase tracking-widest whitespace-nowrap hover:text-white transition-colors`}>STUDIO</h3>
                                        </Link>
                                    </div>
                                    <div className="flex flex-col space-y-5">
                                        <Link href="/studio#equipment" onNavigate={() => navigateFromMenu("/studio#equipment")} className="text-neutral-400 hover:text-white transition-colors text-[15px] font-medium tracking-[0.15em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm uppercase">EQUIPMENT</Link>
                                        <Link href="/studio#membership" onNavigate={() => navigateFromMenu("/studio#membership")} className="text-neutral-400 hover:text-white transition-colors text-[15px] font-medium tracking-[0.15em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm uppercase">MEMBERSHIP</Link>
                                        <Link href="/studio#spaces" onNavigate={() => navigateFromMenu("/studio#spaces")} className="text-neutral-400 hover:text-white transition-colors text-[15px] font-medium tracking-[0.15em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm uppercase">SPACE</Link>
                                    </div>
                                </motion.div>

                                <div className="hidden md:block relative z-10"></div>
                            </div>

                            {/* Bottom Giant Links */}
                            <motion.div data-public-motion
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transitionFor({ delay: 0.6 })}
                                className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[45%_25%_30%] items-center mt-16 md:mt-24 mb-auto relative gap-y-12"
                            >
                                <div className="hidden md:block absolute top-[16px] md:top-[18px] left-0 w-full border-t-[1px] border-white/40 z-0 pointer-events-none"></div>

                                <div className="relative z-10">
                                    <div className="bg-black pr-10 lg:pr-14 w-max">
                                        <Link href="/works" onNavigate={() => navigateFromMenu("/works")} aria-current={current("/works")} className="flex items-center group cursor-pointer">
                                            <span className={`${menuTone("/works")} text-xl md:text-2xl font-bold group-hover:text-white transition-colors uppercase tracking-widest whitespace-nowrap`}>WORKS</span>
                                        </Link>
                                    </div>
                                </div>

                                <div className="relative z-10 w-max">
                                    <div className="bg-black pr-10 lg:pr-14 pl-6 md:pl-10 -ml-6 md:-ml-10 w-[calc(100%+1.5rem)] md:w-[calc(100%+2.5rem)]">
                                        <Link href="/crew" onNavigate={() => navigateFromMenu("/crew")} aria-current={current("/crew")} className="flex items-center group cursor-pointer">
                                            <span className={`${menuTone("/crew")} text-xl md:text-2xl font-bold group-hover:text-white transition-colors uppercase tracking-widest whitespace-nowrap`}>CREW</span>
                                        </Link>
                                    </div>
                                </div>

                                <div className="relative z-10 md:text-right md:-mr-1">
                                    <div className="bg-black pr-10 md:pr-0 md:pl-10 lg:pl-14 w-max md:ml-auto md:text-right">
                                        <Link href="/class" onNavigate={() => navigateFromMenu("/class")} aria-current={current("/class")} className="flex items-center md:justify-end group cursor-pointer">
                                            <span className={`${menuTone("/class")} text-xl md:text-2xl font-bold group-hover:text-white transition-colors uppercase tracking-widest whitespace-nowrap`}>CLASS</span>
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </>
    );
}
