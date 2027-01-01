import {type MouseEvent, useEffect, useLayoutEffect, useRef} from "react";
import {useTranslation} from "react-i18next";
import {useApp} from "../AppContext";
import {LOGO, NAV_PAGES, PARENTS} from "../data/site";
import type {Mode} from "../sky/SkyEngine";
import {Go} from "./Common";

interface NavBarProps {
    scrolled: boolean;
    menuOpen: boolean;
    animated: boolean;
    onMenu: (open: boolean) => void;
    onMode: (mode: Mode) => void;
    onMotion: () => void;
}

export function NavBar({scrolled, menuOpen, animated, onMenu, onMode, onMotion}: NavBarProps) {
    const {t, i18n} = useTranslation();
    const {mode, page, scroller} = useApp();
    const linksRef = useRef<HTMLElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const burgerRef = useRef<HTMLButtonElement>(null);
    const active = PARENTS[page] ?? page;
    const language = i18n.resolvedLanguage ?? "fr";

    useEffect(() => {
        const menu = menuRef.current;
        const burger = burgerRef.current;
        if (!menuOpen || !menu || !burger) {
            return;
        }
        menu.querySelector("a")?.focus({preventScroll: true});
        return () => {
            if (menu.contains(document.activeElement) || document.activeElement === document.body) {
                (burger.offsetWidth ? burger : scroller)?.focus({preventScroll: true});
            }
        };
    }, [menuOpen, scroller]);

    useEffect(() => {
        const burger = burgerRef.current;
        if (!menuOpen || !burger) {
            return;
        }
        const observer = new ResizeObserver(() => {
            if (!burger.offsetWidth) {
                onMenu(false);
            }
        });
        observer.observe(burger);
        return () => observer.disconnect();
    }, [menuOpen, onMenu]);

    const closeOnLink = (e: MouseEvent): void => {
        if ((e.target as Element).closest("a")) {
            onMenu(false);
        }
    };

    useLayoutEffect(() => {
        const links = linksRef.current;
        if (!links) {
            return;
        }
        const place = (): void => {
            const found = links.querySelector<HTMLElement>("a[aria-current='page']");
            if (found) {
                links.style.setProperty("--sx", `${found.offsetLeft + found.offsetWidth / 2}px`);
                links.style.setProperty("--so", "1");
            } else {
                links.style.setProperty("--so", "0");
            }
        };
        place();
        const observer = new ResizeObserver(place);
        observer.observe(links);
        void document.fonts.ready.then(place);
        return () => observer.disconnect();
    }, [active, language]);

    return (
        <>
            <div aria-label={t("nav.menu")} className="cz-menu" ref={menuRef} onClick={closeOnLink}>
                <Go current={page === "accueil"} index={0} page="accueil">{t("nav.home")}</Go>
                {NAV_PAGES.map((id, i) => (
                    <Go current={active === id} index={i + 1} key={id} page={id}>{t(`pages.${id}`)}</Go>
                ))}
            </div>
            <header className={scrolled ? "cz-nav cz-scrolled" : "cz-nav"} onClick={closeOnLink}>
                <Go className="cz-brand" label={t("nav.homeLabel")} page="accueil">
                    <img alt="" className="cz-on-dark" src={LOGO.onDark}/>
                    <img alt="" className="cz-on-light" src={LOGO.onLight}/>
                </Go>
                <nav aria-label={t("nav.main")} className="cz-links" ref={linksRef}>
                    {NAV_PAGES.map((id) => (
                        <Go current={active === id} key={id} page={id}>{t(`pages.${id}`)}</Go>
                    ))}
                    <span aria-hidden="true" className="cz-nav-star"/>
                </nav>
                <div className="cz-tools">
                    <button aria-label={t("nav.lang")} className="cz-tool cz-lang" title={t("nav.lang")} type="button"
                            onClick={() => void i18n.changeLanguage(language === "fr" ? "en" : "fr")}>
                        {t("nav.langShort")}
                    </button>
                    <button aria-label={t("nav.motion")} aria-pressed={animated} className="cz-tool cz-motion"
                            title={t(animated ? "nav.motionOn" : "nav.motionOff")} type="button" onClick={onMotion}>
                        <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round"
                             strokeLinejoin="round" strokeWidth="1.6" viewBox="0 0 24 24">
                            <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>
                            {!animated && <path d="M4 20L20 4"/>}
                        </svg>
                    </button>
                    <button aria-label={t("nav.mode")} className="cz-tool cz-mode" title={t("nav.mode")} type="button"
                            onClick={() => onMode(mode === "dark" ? "light" : "dark")}>
                        <svg aria-hidden="true" className="cz-on-dark" fill="none" stroke="currentColor"
                             strokeLinecap="round" strokeWidth="1.6" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="4"/>
                            <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>
                        </svg>
                        <svg aria-hidden="true" className="cz-on-light" fill="none" stroke="currentColor"
                             strokeLinejoin="round" strokeWidth="1.6" viewBox="0 0 24 24">
                            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>
                        </svg>
                    </button>
                    <button aria-expanded={menuOpen} aria-label={t("nav.menu")} className="cz-tool cz-burger"
                            ref={burgerRef} type="button" onClick={() => onMenu(!menuOpen)}>
                        <i/><i/>
                    </button>
                </div>
            </header>
        </>
    );
}
