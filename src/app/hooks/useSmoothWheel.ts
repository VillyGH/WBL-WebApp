import {useEffect} from "react";
import {clamp} from "../AppContext";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const LINE_PX = 40;
const EASE = 11;
const SETTLE = .5;
const DRIFT = 2;

function scrollableInside(target: EventTarget | null, scroller: HTMLElement, delta: number): boolean {
    let node = target instanceof Element ? target : null;
    while (node && node !== scroller) {
        if (node instanceof HTMLElement && node.scrollHeight > node.clientHeight) {
            const overflow = getComputedStyle(node).overflowY;
            if (overflow === "auto" || overflow === "scroll") {
                const room = delta < 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1;
                if (room) {
                    return true;
                }
            }
        }
        node = node.parentElement;
    }
    return false;
}

export function useSmoothWheel(scroller: HTMLElement | null, enabled: boolean): void {
    useEffect(() => {
        if (!scroller || !enabled || !window.matchMedia(FINE_POINTER).matches) {
            return;
        }
        let target = scroller.scrollTop;
        let current = target;
        let written = target;
        let frame = 0;
        let last = 0;

        const stop = (): void => {
            cancelAnimationFrame(frame);
            frame = 0;
        };

        const step = (now: number): void => {
            if (Math.abs(scroller.scrollTop - written) > DRIFT) {
                stop();
                return;
            }
            const dt = Math.min(.05, (now - last) / 1000 || .016);
            last = now;
            current += (target - current) * (1 - Math.exp(-dt * EASE));
            if (Math.abs(target - current) < SETTLE) {
                current = target;
            }
            scroller.scrollTop = current;
            written = scroller.scrollTop;
            frame = current === target ? 0 : requestAnimationFrame(step);
        };

        const onWheel = (e: WheelEvent): void => {
            if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
                return;
            }
            const delta = e.deltaMode === 1 ? e.deltaY * LINE_PX : e.deltaMode === 2 ? e.deltaY * scroller.clientHeight : e.deltaY;
            if (!delta || scrollableInside(e.target, scroller, delta)) {
                return;
            }
            e.preventDefault();
            if (!frame) {
                current = written = scroller.scrollTop;
                target = current;
                last = performance.now();
                frame = requestAnimationFrame(step);
            }
            target = clamp(target + delta, 0, Math.max(0, scroller.scrollHeight - scroller.clientHeight));
        };

        scroller.addEventListener("wheel", onWheel, {passive: false});
        return () => {
            stop();
            scroller.removeEventListener("wheel", onWheel);
        };
    }, [scroller, enabled]);
}
