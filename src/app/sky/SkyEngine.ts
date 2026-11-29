import {CONSTELLATIONS, PAGE_ORDER, type PageId} from "./constellations";
import {FRAGMENT_SHADER, UNIFORMS, VERTEX_SHADER} from "./shader";

export type Mode = "dark" | "light";
export type Tick = (now: number, dt: number) => void;
type Rgb = [number, number, number];

interface Star {
    x: number;
    y: number;
    d: number;
    r: number;
    ph: number;
    sp: number;
    warm: boolean;
    big: boolean;
}

interface Shoot {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
}

interface Spark {
    x: number;
    y: number;
    life: number;
    r: number;
}

interface ActiveConstellation {
    id: PageId;
    pts: [number, number][];
    edges: [number, number][];
    main: number;
    broken: boolean;
    appear: number[];
    p: number;
    delay: number;
    label: string;
}

export interface SkyPalette {
    ink: string;
    gA: number;
    lab: string;
    lA: number;
    line: string;
    label: string;
    shoot: string;
    spark: string;
    A: string;
    B: string;
    fg: string;
}

export interface SkyOptions {
    root: HTMLElement;
    nebula: HTMLCanvasElement;
    stars: HTMLCanvasElement;
    scroller: HTMLElement;
    reduced: boolean;
    mode: Mode;
}

const TAU = Math.PI * 2;
const MONO = "'DM Mono', monospace";
const NARROW = 820;

const SKY = {
    d: {bg: "#03101a", a: "#0a3448", b: "#105460", c: [.5, .34, .12] as Rgb, vig: 1, disc: "#01060b"},
    l: {bg: "#ebeeee", a: "#d5e0e4", b: "#c6d6db", c: [-.08, -.06, -.03] as Rgb, vig: .25, disc: "#0c2a3d"},
};

const DARK = {
    ink: "170,210,225", gA: .08, lab: "160,180,188", lA: .36, warm: "#ffe9bd", cool: "#dff3ff", streak: "235,240,245",
    line: "rgba(239,196,108,.6)", main: "#ffe2a6", mainGlow: "rgba(239,196,108,.95)", pt: "#f1fbff", ptGlow: "rgba(160,225,235,.8)",
    label: "180,198,206", shoot: "255,236,190", spark: "#ffe9bd", A: "#efc46c", B: "#74d2d6", fg: "236,241,243",
};

const LIGHT = {
    ink: "12,42,61", gA: .13, lab: "12,42,61", lA: .46, line: "rgba(12,42,61,.72)", inkHex: "#0c2a3d", paper: "#ebeeee",
    label: "12,42,61", shoot: "143,90,10", spark: "#14606b", A: "#8f5a0a", B: "#14606b", fg: "12,42,61",
};

function clamp(v: number, a: number, b: number): number {
    return v < a ? a : v > b ? b : v;
}

function hexRgb(hex: string): Rgb {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

function mix3(a: Rgb, b: Rgb, t: number): Rgb {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function easeInOut(t: number): number {
    return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function newStar(): Star {
    const d = Math.pow(Math.random(), 1.8);
    return {
        x: Math.random(), y: Math.random(), d: .18 + d * .82, r: .5 + d * 1.25, ph: Math.random() * TAU,
        sp: .6 + Math.random() * 2.2, warm: Math.random() < .3, big: d > .86,
    };
}

const COLORS = {
    d: {bg: hexRgb(SKY.d.bg), a: hexRgb(SKY.d.a), b: hexRgb(SKY.d.b), c: SKY.d.c, disc: hexRgb(SKY.d.disc)},
    l: {bg: hexRgb(SKY.l.bg), a: hexRgb(SKY.l.a), b: hexRgb(SKY.l.b), c: SKY.l.c, disc: hexRgb(SKY.l.disc)},
};

export class SkyEngine {
    private readonly root: HTMLElement;
    private readonly nebula: HTMLCanvasElement;
    private readonly starsCanvas: HTMLCanvasElement;
    private readonly scroller: HTMLElement;
    private readonly reduced: boolean;
    private readonly ctx: CanvasRenderingContext2D;
    private readonly uniforms: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {};
    private readonly observer: ResizeObserver;
    private readonly ticks = new Set<Tick>();
    private gl: WebGLRenderingContext | null = null;
    private alive = true;
    private raf = 0;
    private last = 0;
    private frames = 0;
    private w = 1;
    private h = 1;
    private dpr = 1;
    private stars: Star[] = [];
    private shoots: Shoot[] = [];
    private sparks: Spark[] = [];
    private warp = 0;
    private warpTarget = 0;
    private mix: number;
    private mixTarget: number;
    private px = 0;
    private py = 0;
    private tx = 0;
    private ty = 0;
    private lastPx = 9;
    private lastPy = 9;
    private scroll = 0;
    private offX = 0;
    private offY = 0;
    private offTargetX = 0;
    private offTargetY = 0;
    private con: ActiveConstellation | null = null;
    private nextShoot = 4;
    private dirty = true;
    private time = 0;
    private readonly sun = {x: .76, y: .5, r: .24, px: 0, py: 0, pr: 1, init: false};

    constructor(options: SkyOptions) {
        this.root = options.root;
        this.nebula = options.nebula;
        this.starsCanvas = options.stars;
        this.scroller = options.scroller;
        this.reduced = options.reduced;
        this.mix = this.mixTarget = options.mode === "light" ? 1 : 0;
        const ctx = this.starsCanvas.getContext("2d");
        if (!ctx) {
            throw new Error("canvas");
        }
        this.ctx = ctx;
        this.initGl();
        this.root.addEventListener("pointermove", this.onPointerMove);
        this.root.addEventListener("pointerleave", this.onPointerLeave);
        this.observer = new ResizeObserver(() => this.resize());
        this.observer.observe(this.root);
        this.resize();
        this.last = performance.now();
        this.raf = requestAnimationFrame(this.frame);
    }

    get palette(): SkyPalette {
        return this.mix > .5 ? LIGHT : DARK;
    }

    get isInk(): boolean {
        return this.mix > .5;
    }

    setPage(id: PageId, label: string): void {
        const c = CONSTELLATIONS[id];
        const appear = c.pts.map(() => 0);
        const seen = new Set<number>();
        c.edges.forEach((e, i) => {
            if (!seen.has(e[0])) {
                seen.add(e[0]);
                appear[e[0]] = i;
            }
            if (!seen.has(e[1])) {
                seen.add(e[1]);
                appear[e[1]] = i + 1;
            }
        });
        this.con = {
            id, pts: c.pts, edges: c.edges, main: c.main, broken: !!c.broken, appear,
            p: this.reduced ? 1 : 0, delay: .35, label,
        };
        const index = PAGE_ORDER.indexOf(id);
        this.offTargetX = index * 1.37;
        this.offTargetY = index * .71;
        this.dirty = true;
    }

    setLabel(label: string): void {
        if (this.con) {
            this.con.label = label;
            this.dirty = true;
        }
    }

    setMode(mode: Mode): void {
        this.mixTarget = mode === "light" ? 1 : 0;
        this.dirty = true;
    }

    setWarp(value: number): void {
        this.warpTarget = value;
    }

    launch(x: number, y: number): void {
        if (this.reduced) {
            return;
        }
        for (let i = 0; i < 3; i++) {
            this.shoots.push({x, y, vx: 260 + i * 120, vy: -520 - i * 60, life: 1.1});
        }
        this.warpTarget = .22;
        window.setTimeout(() => {
            this.warpTarget = 0;
        }, 900);
    }

    addTick(tick: Tick): () => void {
        this.ticks.add(tick);
        return () => {
            this.ticks.delete(tick);
        };
    }

    destroy(): void {
        this.alive = false;
        cancelAnimationFrame(this.raf);
        this.observer.disconnect();
        this.root.removeEventListener("pointermove", this.onPointerMove);
        this.root.removeEventListener("pointerleave", this.onPointerLeave);
        this.ticks.clear();
    }

    private initGl(): void {
        try {
            const g = this.nebula.getContext("webgl", {antialias: false, alpha: false, powerPreference: "low-power"});
            if (!g) {
                this.nebula.style.display = "none";
                return;
            }
            const compile = (type: number, source: string): WebGLShader => {
                const shader = g.createShader(type);
                if (!shader) {
                    throw new Error("shader");
                }
                g.shaderSource(shader, source);
                g.compileShader(shader);
                if (!g.getShaderParameter(shader, g.COMPILE_STATUS)) {
                    throw new Error(g.getShaderInfoLog(shader) ?? "shader");
                }
                return shader;
            };
            const program = g.createProgram();
            g.attachShader(program, compile(g.VERTEX_SHADER, VERTEX_SHADER));
            g.attachShader(program, compile(g.FRAGMENT_SHADER, FRAGMENT_SHADER));
            g.linkProgram(program);
            if (!g.getProgramParameter(program, g.LINK_STATUS)) {
                throw new Error("link");
            }
            g.useProgram(program);
            g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
            g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
            const location = g.getAttribLocation(program, "p");
            g.enableVertexAttribArray(location);
            g.vertexAttribPointer(location, 2, g.FLOAT, false, 0, 0);
            UNIFORMS.forEach((name) => {
                this.uniforms[name] = g.getUniformLocation(program, name);
            });
            this.gl = g;
        } catch (error) {
            this.gl = null;
            this.nebula.style.display = "none";
            console.warn("[sky] shader", error);
        }
    }

    private readonly onPointerMove = (e: PointerEvent): void => {
        if (this.reduced) {
            return;
        }
        const r = this.root.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        this.tx = clamp(x / r.width * 2 - 1, -1, 1);
        this.ty = clamp(y / r.height * 2 - 1, -1, 1);
        const lastSpark = this.sparks[this.sparks.length - 1];
        const far = !lastSpark || Math.hypot(lastSpark.x - x, lastSpark.y - y) > 26;
        if (e.pointerType !== "touch" && far && this.sparks.length < 36) {
            this.sparks.push({x, y, life: 1, r: 1 + Math.random() * 1.4});
        }
    };

    private readonly onPointerLeave = (): void => {
        this.tx = 0;
        this.ty = 0;
    };

    private resize(): void {
        const w = this.root.clientWidth;
        const h = this.root.clientHeight;
        if (!w || !h) {
            return;
        }
        this.w = w;
        this.h = h;
        this.dpr = Math.min(2, window.devicePixelRatio || 1);
        this.starsCanvas.width = Math.round(w * this.dpr);
        this.starsCanvas.height = Math.round(h * this.dpr);
        const nw = Math.min(900, Math.max(160, Math.round(w * .5)));
        this.nebula.width = nw;
        this.nebula.height = Math.max(90, Math.round(nw * h / w));
        this.gl?.viewport(0, 0, this.nebula.width, this.nebula.height);
        const count = clamp(Math.round(w * h / 4200), 90, 420);
        while (this.stars.length < count) {
            this.stars.push(newStar());
        }
        this.stars.length = count;
        this.dirty = true;
    }

    private get home(): boolean {
        return this.con?.id === "accueil";
    }

    private updateSun(dt: number): void {
        const narrow = this.w < NARROW;
        const home = this.home;
        const sun = this.sun;
        const tx = home ? (narrow ? .5 : .76) : (narrow ? .88 : .94);
        const tr = home ? (narrow ? .115 : .24) : (narrow ? .06 : .085);
        const ty = home
            ? (narrow ? (68 + this.h * .17) / this.h : .5)
            : (84 + tr * Math.min(this.h, this.w * 1.1)) / this.h;
        const k = sun.init ? Math.min(1, dt * 2.4) : 1;
        sun.init = true;
        sun.x += (tx - sun.x) * k;
        sun.y += (ty - sun.y) * k;
        sun.r += (tr - sun.r) * k;
        sun.px = sun.x * this.w - this.px * 12;
        sun.py = sun.y * this.h - this.scroll * (home ? .9 : .32) - this.py * 9;
        sun.pr = sun.r * Math.min(this.h, this.w * 1.1);
    }

    private drawNebula(): void {
        const gl = this.gl;
        if (!gl) {
            return;
        }
        const t = this.mix;
        const d = COLORS.d;
        const l = COLORS.l;
        const u = this.uniforms;
        const bg = mix3(d.bg, l.bg, t);
        const a = mix3(d.a, l.a, t);
        const b = mix3(d.b, l.b, t);
        const c = mix3(d.c, l.c, t);
        const disc = mix3(d.disc, l.disc, t);
        gl.uniform2f(u.uRes ?? null, this.nebula.width, this.nebula.height);
        gl.uniform1f(u.uT ?? null, this.time);
        gl.uniform2f(u.uOff ?? null, this.offX + this.px * .03, this.offY + this.scroll * .0006 - this.py * .02);
        gl.uniform3f(u.uBg ?? null, bg[0], bg[1], bg[2]);
        gl.uniform3f(u.uA ?? null, a[0], a[1], a[2]);
        gl.uniform3f(u.uB ?? null, b[0], b[1], b[2]);
        gl.uniform3f(u.uC ?? null, c[0], c[1], c[2]);
        gl.uniform3f(u.uDisc ?? null, disc[0], disc[1], disc[2]);
        gl.uniform1f(u.uVig ?? null, SKY.d.vig + (SKY.l.vig - SKY.d.vig) * t);
        gl.uniform1f(u.uWarp ?? null, this.warp);
        gl.uniform2f(u.uSun ?? null, this.sun.px / this.w, 1 - this.sun.py / this.h);
        gl.uniform1f(u.uR ?? null, this.sun.pr / this.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    private drawEcliptic(): void {
        const c = this.ctx;
        const k = this.palette;
        const sx = this.sun.px;
        const sy = this.sun.py;
        const R = this.sun.pr;
        const angle = -.2;
        const ca = Math.cos(angle);
        const sa = Math.sin(angle);
        const half = R * 3.6;
        c.lineWidth = 1;
        c.strokeStyle = `rgba(${k.ink},${k.gA})`;
        for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.arc(sx, sy, R * (1.55 + i * .8), 0, TAU);
            c.stroke();
        }
        c.beginPath();
        c.moveTo(sx - ca * half, sy - sa * half);
        c.lineTo(sx + ca * half, sy + sa * half);
        c.stroke();
        c.fillStyle = `rgba(${k.lab},${k.lA})`;
        c.font = `500 10px ${MONO}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        const marks: [string, number][] = [["C1", -3.15], ["C2", -1.55], ["C3", 1.55], ["C4", 3.15]];
        marks.forEach(([name, at]) => {
            const mx = sx + ca * R * at;
            const my = sy + sa * R * at;
            c.beginPath();
            c.moveTo(mx + sa * 5, my - ca * 5);
            c.lineTo(mx - sa * 5, my + ca * 5);
            c.stroke();
            c.fillText(name, mx + sa * 17, my - ca * 17);
        });
        const disc = mix3(COLORS.d.disc, COLORS.l.disc, this.mix);
        c.fillStyle = `rgb(${Math.round(disc[0] * 255)},${Math.round(disc[1] * 255)},${Math.round(disc[2] * 255)})`;
        c.beginPath();
        c.arc(sx, sy, Math.max(0, R - .5), 0, TAU);
        c.fill();
    }

    private drawStars(now: number, dt: number): void {
        const c = this.ctx;
        const w = this.w;
        const h = this.h;
        const ink = this.isInk;
        const warp = this.warp;
        const cx = w / 2;
        const cy = h / 2;
        const hole = this.sun.pr * 1.06;
        for (const s of this.stars) {
            if (warp > .02) {
                const dx = s.x - .5;
                const dy = s.y - .5;
                const l = Math.hypot(dx, dy) || .001;
                const v = warp * dt * (.15 + s.d * 1.3);
                s.x += dx / l * v;
                s.y += dy / l * v;
                if (s.x < -.05 || s.x > 1.05 || s.y < -.05 || s.y > 1.05) {
                    const spread = this.warpTarget > 0 ? .5 : 1;
                    s.x = .5 + (Math.random() - .5) * spread;
                    s.y = .5 + (Math.random() - .5) * spread;
                }
            }
            let px = s.x * w - this.px * 26 * s.d;
            let py = s.y * h - this.py * 18 * s.d - this.scroll * .12 * s.d;
            px = ((px % w) + w) % w;
            py = ((py % h) + h) % h;
            if (Math.hypot(px - this.sun.px, py - this.sun.py) < hole) {
                continue;
            }
            if (warp > .02) {
                const length = warp * (14 + 150 * s.d);
                const ux = px - cx;
                const uy = py - cy;
                const ll = Math.hypot(ux, uy) || 1;
                c.strokeStyle = ink ? `rgba(${LIGHT.ink},${.15 + .5 * s.d})` : `rgba(${DARK.streak},${.3 + .55 * s.d})`;
                c.lineWidth = s.r * .9;
                c.beginPath();
                c.moveTo(px, py);
                c.lineTo(px - ux / ll * length, py - uy / ll * length);
                c.stroke();
            } else if (ink) {
                c.fillStyle = `rgba(${LIGHT.ink},${.22 + .5 * s.d})`;
                c.beginPath();
                c.arc(px, py, s.r * .85, 0, TAU);
                c.fill();
                if (s.big) {
                    c.strokeStyle = `rgba(${LIGHT.ink},.42)`;
                    c.lineWidth = .8;
                    c.beginPath();
                    c.arc(px, py, s.r * 2.5, 0, TAU);
                    c.stroke();
                }
            } else {
                const twinkle = this.reduced ? .85 : .55 + .45 * Math.sin(now * .001 * s.sp + s.ph);
                c.globalAlpha = twinkle * (.3 + .7 * s.d);
                c.fillStyle = c.strokeStyle = s.warm ? DARK.warm : DARK.cool;
                c.beginPath();
                c.arc(px, py, s.r, 0, TAU);
                c.fill();
                if (s.big) {
                    const len = s.r * 5 * twinkle;
                    c.lineWidth = .7;
                    c.beginPath();
                    c.moveTo(px - len, py);
                    c.lineTo(px + len, py);
                    c.moveTo(px, py - len);
                    c.lineTo(px, py + len);
                    c.stroke();
                }
                c.globalAlpha = 1;
            }
        }
    }

    private drawShoots(dt: number): void {
        if (this.reduced) {
            return;
        }
        const c = this.ctx;
        const ink = this.isInk;
        const k = this.palette;
        this.nextShoot -= dt;
        if (this.nextShoot <= 0 && !ink) {
            this.nextShoot = 5 + Math.random() * 7;
            this.shoots.push({
                x: Math.random() * this.w * .8, y: Math.random() * this.h * .4,
                vx: 520 + Math.random() * 300, vy: 170 + Math.random() * 160, life: 1,
            });
        }
        for (let i = this.shoots.length - 1; i >= 0; i--) {
            const s = this.shoots[i];
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.life -= dt * 1.1;
            if (s.life <= 0) {
                this.shoots.splice(i, 1);
                continue;
            }
            const tail = .16;
            const gradient = c.createLinearGradient(s.x, s.y, s.x - s.vx * tail, s.y - s.vy * tail);
            gradient.addColorStop(0, `rgba(${k.shoot},${.9 * Math.min(1, s.life)})`);
            gradient.addColorStop(1, `rgba(${k.shoot},0)`);
            c.strokeStyle = gradient;
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(s.x, s.y);
            c.lineTo(s.x - s.vx * tail, s.y - s.vy * tail);
            c.stroke();
        }
        for (let i = this.sparks.length - 1; i >= 0; i--) {
            const s = this.sparks[i];
            s.life -= dt * 1.5;
            s.y += dt * 10;
            if (s.life <= 0) {
                this.sparks.splice(i, 1);
                continue;
            }
            c.globalAlpha = s.life * (ink ? .5 : .85);
            c.fillStyle = k.spark;
            const r = s.r * s.life;
            c.beginPath();
            c.moveTo(s.x, s.y - r * 2.4);
            c.lineTo(s.x + r * .6, s.y - r * .6);
            c.lineTo(s.x + r * 2.4, s.y);
            c.lineTo(s.x + r * .6, s.y + r * .6);
            c.lineTo(s.x, s.y + r * 2.4);
            c.lineTo(s.x - r * .6, s.y + r * .6);
            c.lineTo(s.x - r * 2.4, s.y);
            c.lineTo(s.x - r * .6, s.y - r * .6);
            c.closePath();
            c.fill();
            c.globalAlpha = 1;
        }
    }

    private constellationBox(): { x: number; y: number; w: number; h: number; a: number } {
        const narrow = this.w < NARROW;
        const home = this.home;
        const fx = narrow ? .6 : home ? .5 : .7;
        const fy = narrow ? .2 : home ? .87 : .27;
        const size = narrow ? this.w * .62 : Math.min(this.w * (home ? .19 : .34), home ? 280 : 520);
        return {x: this.w * fx - size / 2, y: this.h * fy - size * .31, w: size, h: size * .62, a: narrow ? .5 : 1};
    }

    private drawConstellation(now: number, dt: number): void {
        const C = this.con;
        if (!C) {
            return;
        }
        const c = this.ctx;
        const ink = this.isInk;
        if (C.delay > 0) {
            C.delay -= dt;
        } else if (C.p < 1) {
            C.p = Math.min(1, C.p + dt / 2.4);
        }
        const box = this.constellationBox();
        const fade = clamp(1 - this.scroll / (this.h * .9), 0, 1) * (1 - Math.min(1, this.warp * 1.4)) * box.a;
        if (fade <= .01) {
            return;
        }
        const ox = box.x - this.px * 14;
        const oy = box.y - this.scroll * .35 - this.py * 10;
        const count = C.edges.length;
        const t = easeInOut(C.p) * count;
        const flicker = C.broken && !this.reduced ? .55 + .45 * Math.sin(now * .004) * Math.sin(now * .0013) : 1;
        const point = (j: number): [number, number] => [ox + C.pts[j][0] * box.w, oy + C.pts[j][1] * box.h];
        c.save();
        c.globalAlpha = fade * flicker;
        c.lineWidth = ink ? 1 : 1.1;
        c.strokeStyle = this.palette.line;
        if (C.broken) {
            c.setLineDash([3, 6]);
        }
        for (let i = 0; i < count; i++) {
            const q = clamp(t - i, 0, 1);
            if (q <= 0) {
                continue;
            }
            const a = point(C.edges[i][0]);
            const e = point(C.edges[i][1]);
            c.beginPath();
            c.moveTo(a[0], a[1]);
            c.lineTo(a[0] + (e[0] - a[0]) * q, a[1] + (e[1] - a[1]) * q);
            c.stroke();
        }
        c.setLineDash([]);
        for (let i = 0; i < C.pts.length; i++) {
            const kk = clamp((t - C.appear[i] + .35) * 2.5, 0, 1);
            if (kk <= 0) {
                continue;
            }
            const p = point(i);
            const main = i === C.main;
            const r = (main ? 3.6 : 2.2) * kk;
            if (ink) {
                c.fillStyle = main ? LIGHT.inkHex : LIGHT.paper;
                c.strokeStyle = LIGHT.inkHex;
                c.lineWidth = 1.1;
                c.beginPath();
                c.arc(p[0], p[1], r + .6, 0, TAU);
                c.fill();
                c.stroke();
                if (main) {
                    c.beginPath();
                    c.arc(p[0], p[1], r + 5, 0, TAU);
                    c.stroke();
                }
            } else {
                c.shadowColor = main ? DARK.mainGlow : DARK.ptGlow;
                c.shadowBlur = main ? 18 : 10;
                c.fillStyle = main ? DARK.main : DARK.pt;
                c.beginPath();
                c.arc(p[0], p[1], r, 0, TAU);
                c.fill();
                c.shadowBlur = 0;
                if (main) {
                    const len = 11 * kk;
                    c.strokeStyle = DARK.main;
                    c.globalAlpha = fade * flicker * .8;
                    c.lineWidth = .8;
                    c.beginPath();
                    c.moveTo(p[0] - len, p[1]);
                    c.lineTo(p[0] + len, p[1]);
                    c.moveTo(p[0], p[1] - len);
                    c.lineTo(p[0], p[1] + len);
                    c.stroke();
                    c.globalAlpha = fade * flicker;
                }
            }
        }
        if (C.p > .75 && C.label) {
            const m = point(C.main);
            c.globalAlpha = fade * flicker * (C.p - .75) * 4 * .9;
            c.font = `500 10px ${MONO}`;
            c.textAlign = "left";
            c.textBaseline = "alphabetic";
            c.letterSpacing = "2px";
            c.fillStyle = `rgba(${this.palette.label},${ink ? .8 : .95})`;
            c.fillText(C.label.toUpperCase(), m[0] + 14, m[1] - 12);
            c.letterSpacing = "0px";
        }
        c.restore();
    }

    private readonly frame = (now: number): void => {
        if (!this.alive) {
            return;
        }
        this.raf = requestAnimationFrame(this.frame);
        if (document.hidden) {
            this.last = now;
            return;
        }
        const rdt = Math.min(1, (now - this.last) / 1000 || .016);
        const dt = Math.min(.05, rdt);
        this.last = now;
        this.frames++;
        const settled = Math.abs(this.mixTarget - this.mix) < .004;
        const scroll = this.scroller.scrollTop;
        const still = !this.dirty && settled && scroll === this.scroll && (this.con?.p ?? 1) >= 1 && !this.ticks.size;
        if (this.reduced && still) {
            return;
        }
        if (!this.reduced) {
            this.time += dt;
        }
        this.px += (this.tx - this.px) * Math.min(1, dt * 4);
        this.py += (this.ty - this.py) * Math.min(1, dt * 4);
        this.warp += (this.warpTarget - this.warp) * Math.min(1, rdt * (this.warpTarget > this.warp ? 9 : 3.2));
        if (this.warp < .003 && !this.warpTarget) {
            this.warp = 0;
        }
        this.mix += (this.mixTarget - this.mix) * Math.min(1, rdt * 3.5);
        if (settled) {
            this.mix = this.mixTarget;
        }
        this.offX += (this.offTargetX - this.offX) * Math.min(1, dt * 2.2);
        this.offY += (this.offTargetY - this.offY) * Math.min(1, dt * 2.2);
        this.scroll = scroll;
        this.updateSun(this.reduced ? 1 : dt);
        if (Math.abs(this.px - this.lastPx) > .004 || Math.abs(this.py - this.lastPy) > .004) {
            this.lastPx = this.px;
            this.lastPy = this.py;
            this.root.style.setProperty("--px", this.px.toFixed(3));
            this.root.style.setProperty("--py", this.py.toFixed(3));
        }
        if (this.frames % 2 === 0 || this.dirty) {
            this.drawNebula();
        }
        const c = this.ctx;
        c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        c.clearRect(0, 0, this.w, this.h);
        this.drawEcliptic();
        this.drawStars(now, dt);
        this.drawConstellation(now, dt);
        this.drawShoots(dt);
        this.ticks.forEach((tick) => tick(now, dt));
        this.dirty = false;
    };
}
