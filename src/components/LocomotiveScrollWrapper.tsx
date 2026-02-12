import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import LocomotiveScroll from "locomotive-scroll";
import "locomotive-scroll/dist/locomotive-scroll.css";

// Declare module for locomotive-scroll if needed, but usually it works fine.
// If not, we might need a d.ts file or @types/locomotive-scroll.
// For now, let's assume it works or use any slightly.

export function LocomotiveScrollWrapper({ children }: { children: React.ReactNode }) {
    const scrollRef = useRef<LocomotiveScroll | null>(null);
    const { pathname } = useLocation();

    useEffect(() => {
        const scroll = new LocomotiveScroll({
            el: document.querySelector("[data-scroll-container]") as HTMLElement,
            smooth: true,
            // Optional parameters
            multiplier: 1,
            class: "is-reveal",
        } as any);
        scrollRef.current = scroll;

        return () => {
            if (scroll) scroll.destroy();
            scrollRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            (scrollRef.current as any).scrollTo(0, { duration: 0, disableLerp: true });
        }
    }, [pathname]);

    return (
        <div data-scroll-container>
            {children}
        </div>
    );
}
