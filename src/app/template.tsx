"use client";

import { useState, useSyncExternalStore } from "react";
import { usePublicMotion } from "@/hooks/usePublicMotion";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { isManagePath, isStudioPath } from "@/lib/page-focus";

const subscribeNever = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function Template({ children }: { children: React.ReactNode }) {
    const { reduced, transitionFor } = usePublicMotion();
    const pathname = usePathname();
    // SSR과 수화는 같은 false로 시작한다. 마운트 시점만 기억해 수화 직후나
    // Strict Mode의 효과 재실행 때 첫 화면을 뒤늦게 움직이지 않는다.
    const clientOnly = useSyncExternalStore(subscribeNever, clientSnapshot, serverSnapshot);
    const [entering] = useState(clientOnly);

    // 관리 화면(/manage, /admin)은 안정성이 우선이라 전환 애니메이션을 건너뛴다
    if (isManagePath(pathname) || isStudioPath(pathname)) {
        return <>{children}</>;
    }

    return (
        <motion.div data-public-motion
            initial={entering && !reduced ? { opacity: 0.92, y: 4 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={transitionFor({ ease: "easeOut", duration: 0.24 })}
        >
            {children}
        </motion.div>
    );
}
