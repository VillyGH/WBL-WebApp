import {type RefObject, useEffect} from "react";
import {clamp, formatNumber} from "../AppContext";

interface MotionOptions {
    root: RefObject<HTMLElement | null>;
    scroller: HTMLElement | null;
    page: RefObject<HTMLElement | null>;
    progress: RefObject<HTMLElement | null>;
    reduced: boolean;
    pageKey: string;
    onScrolled: (scrolled: boolean) => void;
}

function countUp(el: HTMLElement): void {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) {
        return;
    }
    const start = performance.now();
    const duration = 1500;
    const step = (now: number): void => {
        if (!el.isConnected) {
            return;
        }
        const k = clamp((now - start) / duration, 0, 1);
        el.textContent = formatNumber(Math.round(target * (1 - Math.pow(1 - k, 3))));
        if (k < 1) {
            requestAnimationFrame(step);
        }
    };
    requestAnimationFrame(step);
    window.setTimeout(() => {
        if (el.isConnected) {
            el.textContent = formatNumber(target);
        }
    }, duration + 500);
}

export function usePageMotion({root, scroller, page, progress, reduced, pageKey, onScrolled}: MotionOptions): void {
    useEffect(() => {
        const rootEl = root.current;
        const pageEl = page.current;
        if (!rootEl || !pageEl || !scroller) {
            return;
        }
        const timers: number[] = [];
        let tilted: HTMLElement | null = null;
        let frame = 0;

        const later = (fn: () => void, ms: number): void => {
            timers.push(window.setTimeout(fn, ms));
        };

        const reveal = (): void => {
            const pending = pageEl.querySelectorAll<HTMLElement>("[data-rv]:not(.cz-in)");
            if (!pending.length) {
                return;
            }
            const box = scroller.getBoundingClientRect();
            const limit = box.bottom - Math.min(70, box.height * .09);
            let index = 0;
            pending.forEach((el) => {
                if (!reduced && el.getBoundingClientRect().top >= limit) {
                    return;
                }
                el.style.setProperty("--d", String(Math.min(index++, 7)));
                el.classList.add("cz-in");
                if (!reduced) {
                    el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
                }
                later(() => el.style.removeProperty("--d"), 1900);
            });
        };

        const parallax = (): void => {
            if (reduced) {
                return;
            }
            const box = scroller.getBoundingClientRect();
            const middle = box.top + box.height / 2;
            pageEl.querySelectorAll<HTMLElement>("[data-plx]").forEach((el) => {
                const host = el.parentElement?.getBoundingClientRect();
                if (!host) {
                    return;
                }
                const k = (host.top + host.height / 2 - middle) / box.height;
                el.style.setProperty("--plx", `${(-k * (Number(el.dataset.plx) || 20)).toFixed(1)}px`);
            });
        };

        const onScroll = (): void => {
            const top = scroller.scrollTop;
            const max = scroller.scrollHeight - scroller.clientHeight;
            onScrolled(top > 12);
            progress.current?.style.setProperty("--p", max > 0 ? (top / max).toFixed(4) : "0");
            reveal();
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(parallax);
        };

        const resetTilt = (): void => {
            if (tilted) {
                tilted.style.setProperty("--rx", "0deg");
                tilted.style.setProperty("--ry", "0deg");
                tilted = null;
            }
        };

        const onPointerMove = (e: PointerEvent): void => {
            if (reduced || e.pointerType === "touch") {
                return;
            }
            const target = e.target instanceof Element ? e.target.closest<HTMLElement>(".cz-tilt") : null;
            if (target !== tilted) {
                resetTilt();
                tilted = target;
            }
            if (target) {
                const b = target.getBoundingClientRect();
                const u = (e.clientX - b.left) / b.width;
                const v = (e.clientY - b.top) / b.height;
                target.style.setProperty("--mx", `${(u * 100).toFixed(1)}%`);
                target.style.setProperty("--my", `${(v * 100).toFixed(1)}%`);
                target.style.setProperty("--ry", `${((u - .5) * 11).toFixed(2)}deg`);
                target.style.setProperty("--rx", `${((.5 - v) * 9).toFixed(2)}deg`);
            }
        };

        let scheduled = 0;
        const observer = new MutationObserver(() => {
            window.clearTimeout(scheduled);
            scheduled = window.setTimeout(onScroll, 90);
        });
        observer.observe(pageEl, {childList: true, subtree: true});
        const resize = new ResizeObserver(onScroll);
        resize.observe(pageEl);

        scroller.addEventListener("scroll", onScroll, {passive: true});
        rootEl.addEventListener("pointermove", onPointerMove);
        rootEl.addEventListener("pointerleave", resetTilt);
        later(onScroll, reduced ? 0 : 90);
        later(onScroll, 800);
        later(onScroll, 1800);

        return () => {
            timers.forEach((timer) => window.clearTimeout(timer));
            window.clearTimeout(scheduled);
            cancelAnimationFrame(frame);
            observer.disconnect();
            resize.disconnect();
            scroller.removeEventListener("scroll", onScroll);
            rootEl.removeEventListener("pointermove", onPointerMove);
            rootEl.removeEventListener("pointerleave", resetTilt);
        };
    }, [root, scroller, page, progress, reduced, pageKey, onScrolled]);
}
