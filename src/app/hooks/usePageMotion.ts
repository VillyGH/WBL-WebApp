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
        let settling = 0;
        let top = scroller.scrollTop;
        let max = 0;
        let view = 1;
        let hosts: [HTMLElement, number, number][] = [];

        const later = (fn: () => void, ms: number): void => {
            timers.push(window.setTimeout(fn, ms));
        };

        const reveal = (elements: HTMLElement[]): void => {
            elements.forEach((el, index) => {
                if (el.classList.contains("cz-in")) {
                    return;
                }
                reveals?.unobserve(el);
                el.style.setProperty("--d", String(Math.min(index, 7)));
                el.classList.add("cz-in");
                if (!reduced) {
                    el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
                }
                later(() => el.style.removeProperty("--d"), 1900);
            });
        };

        let reveals: IntersectionObserver | null = null;
        let heard = false;
        let watchdog = 0;
        let wasHidden = document.hidden;
        try {
            reveals = new IntersectionObserver((entries) => {
                heard = true;
                reveal(entries.filter((entry) => entry.isIntersecting || entry.boundingClientRect.bottom < (entry.rootBounds?.top ?? 0))
                    .map((entry) => entry.target as HTMLElement));
            }, {root: scroller, rootMargin: `0px 0px -${Math.round(Math.min(70, scroller.clientHeight * .09))}px 0px`});
        } catch (_error) {
            reveals = null;
        }

        const pass = (): void => {
            frame = 0;
            onScrolled(top > 12);
            progress.current?.style.setProperty("--p", max > 0 ? (top / max).toFixed(4) : "0");
            hosts.forEach(([el, center, strength]) => {
                const k = (center - top - view / 2) / view;
                el.style.setProperty("--plx", `${(-k * strength).toFixed(1)}px`);
            });
        };

        const read = (): void => {
            top = scroller.scrollTop;
            max = scroller.scrollHeight - scroller.clientHeight;
        };

        const settle = (): void => {
            rootEl.removeAttribute("data-scrolling");
        };

        const onScroll = (): void => {
            read();
            if (!reduced) {
                rootEl.setAttribute("data-scrolling", "");
                window.clearTimeout(settling);
                settling = window.setTimeout(settle, 140);
            }
            if (!frame) {
                frame = requestAnimationFrame(pass);
            }
        };

        const measure = (): void => {
            read();
            const box = scroller.getBoundingClientRect();
            const limit = box.bottom - Math.min(70, box.height * .09);
            view = Math.max(1, box.height);
            const pending = Array.from(pageEl.querySelectorAll<HTMLElement>("[data-rv]:not(.cz-in)"));
            if (reduced || !reveals) {
                reveal(pending);
            } else {
                const observer = reveals;
                pending.forEach((el) => observer.observe(el));
                reveal(pending.filter((el) => el.getBoundingClientRect().top < limit));
                if (!heard && !watchdog && pending.some((el) => !el.classList.contains("cz-in"))) {
                    watchdog = window.setTimeout(giveUp, 2000);
                }
            }
            hosts = reduced ? [] : Array.from(pageEl.querySelectorAll<HTMLElement>("[data-plx]")).flatMap((el) => {
                const host = el.parentElement?.getBoundingClientRect();
                return host ? [[el, host.top - box.top + top + host.height / 2, Number(el.dataset.plx) || 20] as [HTMLElement, number, number]] : [];
            });
            if (!frame) {
                frame = requestAnimationFrame(pass);
            }
        };

        const giveUp = (): void => {
            if (document.hidden || wasHidden) {
                wasHidden = document.hidden;
                watchdog = window.setTimeout(giveUp, 2000);
            } else if (!heard) {
                reveals?.disconnect();
                reveals = null;
                measure();
            }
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
            scheduled = window.setTimeout(measure, 90);
        });
        observer.observe(pageEl, {childList: true, subtree: true});
        const resize = new ResizeObserver(() => {
            window.clearTimeout(scheduled);
            scheduled = window.setTimeout(measure, 90);
        });
        resize.observe(pageEl);
        resize.observe(scroller);

        scroller.addEventListener("scroll", onScroll, {passive: true});
        rootEl.addEventListener("pointermove", onPointerMove);
        rootEl.addEventListener("pointerleave", resetTilt);
        later(measure, reduced ? 0 : 90);
        later(measure, 800);
        later(measure, 1800);

        return () => {
            timers.forEach((timer) => window.clearTimeout(timer));
            window.clearTimeout(scheduled);
            window.clearTimeout(settling);
            window.clearTimeout(watchdog);
            settle();
            cancelAnimationFrame(frame);
            observer.disconnect();
            resize.disconnect();
            reveals?.disconnect();
            scroller.removeEventListener("scroll", onScroll);
            rootEl.removeEventListener("pointermove", onPointerMove);
            rootEl.removeEventListener("pointerleave", resetTilt);
        };
    }, [root, scroller, page, progress, reduced, pageKey, onScrolled]);
}
