import {type RefObject, useEffect} from "react";
import {clamp, useApp} from "../AppContext";
import {easeInOut} from "../sky/SkyEngine";

type Point = [number, number];

function catmull(points: Point[]): string {
    let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i - 1] ?? points[i];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2] ?? p2;
        d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} `
            + `${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} `
            + `${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
}

export function useTrack(boxRef: RefObject<HTMLElement | null>, timed: boolean): void {
    const {sky, scroller, reduced} = useApp();

    useEffect(() => {
        const box = boxRef.current;
        if (!box || !sky || !scroller) {
            return;
        }
        const svg = box.querySelector<SVGSVGElement>("svg");
        const ghost = box.querySelector<SVGPathElement>(".cz-traj-ghost");
        const line = box.querySelector<SVGPathElement>(".cz-traj-line");
        const ship = box.querySelector<HTMLElement>(".cz-ship");
        const nodes = Array.from(box.querySelectorAll<HTMLElement>("[data-node]"));
        if (!svg || !ghost || !line || !ship || nodes.length < 2) {
            return;
        }
        const stops = nodes.map((node) => node.closest<HTMLElement>("[data-stop]"));
        let length = 0;
        let fractions: number[] = [];
        let progress = reduced ? 1 : 0;
        let startAt = -1;

        const center = (el: HTMLElement): Point => {
            let x = 0;
            let y = 0;
            let node: HTMLElement | null = el;
            while (node && node !== box) {
                x += node.offsetLeft;
                y += node.offsetTop;
                node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
            }
            return [x + el.offsetWidth / 2, y + el.offsetHeight / 2];
        };

        const apply = (): void => {
            if (!length) {
                return;
            }
            line.style.strokeDashoffset = String(length * (1 - progress));
            const q = line.getPointAtLength(length * progress);
            ship.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;
            ship.style.opacity = progress > .995 ? "0" : "1";
            stops.forEach((stop, i) => stop?.classList.toggle("cz-lit", progress >= fractions[i] - .01));
        };

        const layout = (): void => {
            if (!box.isConnected) {
                return;
            }
            const width = box.offsetWidth;
            const height = box.offsetHeight;
            svg.setAttribute("width", String(width));
            svg.setAttribute("height", String(height));
            svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
            const points = nodes.map(center);
            const a = points[0];
            const b = points[1];
            const y = points[points.length - 2];
            const z = points[points.length - 1];
            const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            const l2 = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1;
            const all: Point[] = [
                [a[0] - (b[0] - a[0]) / l1 * 110, a[1] - (b[1] - a[1]) / l1 * 110],
                ...points,
                [z[0] + (z[0] - y[0]) / l2 * 140, z[1] + (z[1] - y[1]) / l2 * 140],
            ];
            const d = catmull(all);
            ghost.setAttribute("d", d);
            line.setAttribute("d", d);
            length = line.getTotalLength();
            line.style.strokeDasharray = `${length} ${length}`;
            fractions = points.map((point) => {
                let best = 0;
                let distance = Infinity;
                for (let i = 0; i <= 120; i++) {
                    const q = line.getPointAtLength(length * i / 120);
                    const dd = (q.x - point[0]) ** 2 + (q.y - point[1]) ** 2;
                    if (dd < distance) {
                        distance = dd;
                        best = i / 120;
                    }
                }
                return best;
            });
            apply();
        };

        const removeTick = sky.addTick((now, dt) => {
            if (!length) {
                return;
            }
            if (timed) {
                if (startAt < 0) {
                    startAt = now + 500;
                }
                const target = reduced ? 1 : easeInOut(clamp((now - startAt) / 2600, 0, 1));
                if (target !== progress) {
                    progress = target;
                    apply();
                }
            } else {
                const b = box.getBoundingClientRect();
                const s = scroller.getBoundingClientRect();
                const target = reduced ? 1 : clamp((s.top + s.height * .62 - b.top) / Math.max(1, b.height), 0, 1);
                if (Math.abs(target - progress) > .0005) {
                    progress += (target - progress) * Math.min(1, dt * 5);
                    apply();
                }
            }
        });
        const observer = new ResizeObserver(layout);
        observer.observe(box);
        const timers = [window.setTimeout(layout, 60), window.setTimeout(layout, 1000)];

        return () => {
            removeTick();
            observer.disconnect();
            timers.forEach((timer) => window.clearTimeout(timer));
        };
    }, [boxRef, timed, sky, scroller, reduced]);
}
