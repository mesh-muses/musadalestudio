import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import LocomotiveScroll from "locomotive-scroll";

export function LocomotiveScrollWrapper({ children }: { children: React.ReactNode }) {
    const scrollRef = useRef<LocomotiveScroll | null>(null);
    const { pathname } = useLocation();

    useEffect(() => {
        // Locomotive Scroll v5 handles initialization and updates automatically
        // just by creating the instance.
        const scroll = new LocomotiveScroll();
        scrollRef.current = scroll;

        return () => {
            if (scrollRef.current) {
                scrollRef.current.destroy();
                scrollRef.current = null;
            }
        };
    }, []);

    // Scroll to top on route change
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo(0, { immediate: true });
        } else {
            window.scrollTo(0, 0);
        }
    }, [pathname]);

    return (
        <div className="flex flex-col min-h-screen">
            {children}
        </div>
    );
}
