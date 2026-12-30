import {type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import {useTranslation} from "react-i18next";
import {NavigationType, useLocation, useNavigationType} from "react-router-dom";
import {AppContext, type AppState} from "./AppContext";
import {Footer} from "./components/Footer";
import {NavBar} from "./components/NavBar";
import {NAME, pageFromPath} from "./data/site";
import {usePageMeta} from "./hooks/usePageMeta";
import {usePageMotion} from "./hooks/usePageMotion";
import {useSmoothWheel} from "./hooks/useSmoothWheel";
import {detectLowEnd, type MotionChoice, readMotion, storeMotion} from "./motion";
import {About} from "./pages/About";
import {Contact} from "./pages/Contact";
import {Experience} from "./pages/Experience";
import {Groups} from "./pages/Groups";
import {Home} from "./pages/Home";
import {NotFound} from "./pages/NotFound";
import {FactionWar, FlapEEG, PepsReservationBot} from "./pages/ProjectDetails";
import {Projects} from "./pages/Projects";
import {Studies} from "./pages/Studies";
import type {PageId} from "./sky/constellations";
import {type Mode, SkyEngine} from "./sky/SkyEngine";

type Phase = "idle" | "out" | "pre";

const MODE_KEY = "wbl-mode";
const OUT_MS = 430;

const PAGES: Record<PageId, () => ReactNode> = {
    accueil: Home,
    projets: Projects,
    flapeeg: FlapEEG,
    factionwar: FactionWar,
    peps: PepsReservationBot,
    experience: Experience,
    etudes: Studies,
    groupes: Groups,
    contact: Contact,
    apropos: About,
    introuvable: NotFound,
};

function initialMode(): Mode {
    try {
        const stored = window.localStorage.getItem(MODE_KEY);
        if (stored === "dark" || stored === "light") {
            return stored;
        }
    } catch (_error) {
        return "dark";
    }
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function App() {
    const location = useLocation();
    const {t, i18n} = useTranslation();
    const systemReduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
    const lowEnd = useMemo(detectLowEnd, []);
    const [motion, setMotion] = useState<MotionChoice>(readMotion);
    const [struggling, setStruggling] = useState(false);
    const lite = motion === "lite" || (motion === "auto" && (lowEnd || struggling));
    const reduced = motion !== "full" && (lite || systemReduced);
    const [mode, setMode] = useState<Mode>(initialMode);
    const [shown, setShown] = useState(location.pathname);
    const [phase, setPhase] = useState<Phase>("pre");
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [sky, setSky] = useState<SkyEngine | null>(null);
    const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const nebulaRef = useRef<HTMLCanvasElement>(null);
    const starsRef = useRef<HTMLCanvasElement>(null);
    const pageRef = useRef<HTMLDivElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const navigationType = useNavigationType();
    const previous = useRef(location);
    const focused = useRef(shown);
    const positions = useRef(new Map<string, number>());
    const modeRef = useRef(mode);
    const motionRef = useRef(motion);
    const page = pageFromPath(shown);
    const label = t(`pages.${page}`);
    const Page = PAGES[page];

    usePageMeta(page, t("meta.description"));

    useEffect(() => {
        const root = rootRef.current;
        const nebula = nebulaRef.current;
        const stars = starsRef.current;
        if (!root || !nebula || !stars || !scroller) {
            return;
        }
        const onStruggle = (): boolean => {
            if (motionRef.current !== "auto") {
                return false;
            }
            setStruggling(true);
            return true;
        };
        const engine = new SkyEngine({root, nebula, stars, scroller, reduced, lite, mode: modeRef.current, onStruggle});
        setSky(engine);
        return () => {
            engine.destroy();
            setSky(null);
        };
    }, [scroller, reduced, lite]);

    const onMotion = useCallback(() => {
        const next: MotionChoice = reduced ? "full" : "lite";
        motionRef.current = next;
        storeMotion(next);
        setMotion(next);
    }, [reduced]);

    useEffect(() => {
        if (location.pathname === shown) {
            setPhase((current) => current === "out" ? "idle" : current);
            return;
        }
        setMenuOpen(false);
        if (reduced) {
            setShown(location.pathname);
            return;
        }
        setPhase("out");
        sky?.setWarp(1);
        const timer = window.setTimeout(() => {
            sky?.setWarp(0);
            setPhase("pre");
            setShown(location.pathname);
        }, OUT_MS);
        return () => {
            window.clearTimeout(timer);
            sky?.setWarp(0);
        };
    }, [location.pathname, shown, reduced, sky]);

    useLayoutEffect(() => {
        const before = previous.current;
        previous.current = location;
        if (scroller && before.key !== location.key && before.pathname === shown) {
            positions.current.set(before.key, scroller.scrollTop);
        }
    }, [location]);

    useLayoutEffect(() => {
        if (scroller) {
            const saved = navigationType === NavigationType.Pop ? positions.current.get(location.key) : undefined;
            scroller.scrollTop = saved ?? 0;
        }
    }, [shown, scroller]);

    useLayoutEffect(() => {
        sky?.setPage(page, "");
        const frame = requestAnimationFrame(() => setPhase("idle"));
        return () => cancelAnimationFrame(frame);
    }, [page, shown, sky]);

    useEffect(() => {
        if (document.activeElement === document.body) {
            scroller?.focus({preventScroll: true});
        }
    }, [scroller]);

    useEffect(() => {
        if (focused.current === shown) {
            return;
        }
        focused.current = shown;
        const title = pageRef.current?.querySelector("h1");
        if (title) {
            title.tabIndex = -1;
            title.focus({preventScroll: true});
        }
    }, [shown]);

    useEffect(() => {
        sky?.setLabel(label);
    }, [sky, label, page]);

    useEffect(() => {
        document.title = `${label} - ${NAME}`;
    }, [label]);

    const onMode = useCallback((next: Mode) => {
        setMode(next);
        try {
            window.localStorage.setItem(MODE_KEY, next);
        } catch (_error) {
            return;
        }
    }, []);

    useEffect(() => {
        modeRef.current = mode;
        sky?.setMode(mode);
    }, [sky, mode]);

    useEffect(() => {
        document.documentElement.lang = i18n.resolvedLanguage ?? "fr";
    }, [i18n.resolvedLanguage]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent): void => {
            if (e.key === "Escape") {
                setMenuOpen(false);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const onScrolled = useCallback((value: boolean) => setScrolled(value), []);
    usePageMotion({root: rootRef, scroller, page: pageRef, progress: progressRef, reduced, pageKey: shown, onScrolled});
    useSmoothWheel(scroller, !reduced);

    const state = useMemo<AppState>(() => ({sky, scroller, reduced, mode, page}), [sky, scroller, reduced, mode, page]);
    const rootClass = ["cz-root", reduced ? "cz-reduced" : "", lite ? "cz-lite" : "", menuOpen ? "cz-menu-open" : ""].filter(Boolean).join(" ");
    const pageClass = phase === "idle" ? "cz-page" : `cz-page cz-${phase}`;

    return (
        <AppContext.Provider value={state}>
            <div className={rootClass} data-mode={mode} ref={rootRef}>
                <div aria-hidden="true" className="cz-sky">
                    <canvas className="cz-neb" ref={nebulaRef}/>
                    <canvas className="cz-stars" ref={starsRef}/>
                </div>
                <div className="cz-scroll" inert={menuOpen} ref={setScroller} tabIndex={-1}>
                    <main className="cz-main">
                        <div className={pageClass} data-page={page} key={shown} ref={pageRef}>
                            <Page/>
                        </div>
                    </main>
                    <Footer/>
                </div>
                <NavBar animated={!reduced} menuOpen={menuOpen} onMenu={setMenuOpen} onMode={onMode} onMotion={onMotion}
                        scrolled={scrolled}/>
                <div aria-hidden="true" className="cz-progress" ref={progressRef}><i/></div>
            </div>
        </AppContext.Provider>
    );
}
