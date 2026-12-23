import type {MouseEvent, ReactNode} from "react";
import type {TFunction} from "i18next";
import {Link, useLocation} from "react-router-dom";
import {useApp, vars} from "../AppContext";
import {PATHS} from "../data/site";
import type {PageId} from "../sky/constellations";

type InternalPage = Exclude<PageId, "introuvable">;

interface GoProps {
    page: InternalPage;
    className?: string;
    label?: string;
    index?: number;
    current?: boolean;
    children: ReactNode;
}

export function Go({page, className, label, index, current, children}: GoProps) {
    const {scroller, reduced} = useApp();
    const location = useLocation();
    const to = PATHS[page];

    const onClick = (e: MouseEvent<HTMLAnchorElement>): void => {
        if (location.pathname === to) {
            e.preventDefault();
            scroller?.scrollTo({top: 0, behavior: reduced ? "auto" : "smooth"});
        }
    };

    return (
        <Link aria-current={current ? "page" : undefined} aria-label={label} className={className} onClick={onClick}
              style={index === undefined ? undefined : vars({"--i": index})} to={to}>
            {children}
        </Link>
    );
}

interface SplitProps {
    text: string;
    start?: number;
}

export function Split({text, start = 0}: SplitProps) {
    let index = start;
    const words = text.split(" ");
    return (
        <>
            {words.map((word, w) => (
                <span key={`${word}-${w}`}>
                    <span className="cz-w">
                        {Array.from(word).map((char, c) => (
                            <span className="cz-ch" key={c} style={vars({"--i": index++})}>{char}</span>
                        ))}
                    </span>
                    {w < words.length - 1 ? " " : null}
                </span>
            ))}
        </>
    );
}

export function Title({text, className = "cz-title"}: { text: string; className?: string }) {
    return (
        <h1 aria-label={text} className={className}>
            <span aria-hidden="true"><Split text={text}/></span>
        </h1>
    );
}

export function PageHead({eyebrow, title}: { eyebrow: string; title: string }) {
    return (
        <header className="cz-head">
            <p className="cz-eyebrow" data-rv="">{eyebrow}</p>
            <Title text={title}/>
        </header>
    );
}

export type JourneyPage = "experience" | "etudes" | "groupes" | "apropos";

const ICONS: Record<JourneyPage, ReactNode> = {
    experience: (
        <>
            <rect height="13" rx="2" width="18" x="3" y="7"/>
            <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18M11 12.5v2h2v-2"/>
        </>
    ),
    etudes: (
        <>
            <path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/>
            <path d="M6.5 11.6v4.4c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4.4M21.5 9.5v5.5"/>
        </>
    ),
    groupes: (
        <>
            <circle cx="9" cy="8.5" r="3"/>
            <path d="M3.5 19.5c0-3 2.5-5.4 5.5-5.4s5.5 2.4 5.5 5.4"/>
            <circle cx="16.8" cy="9.4" r="2.4"/>
            <path d="M16 14.3c2.6.3 4.5 2.4 4.5 5.2"/>
        </>
    ),
    apropos: (
        <>
            <circle cx="12" cy="12" r="8.5"/>
            <path d="m15.4 8.6-2.1 4.7-4.7 2.1 2.1-4.7z"/>
        </>
    ),
};

export function PageIcon({id}: { id: JourneyPage }) {
    return (
        <svg aria-hidden="true" className="cz-door-ico" fill="none" stroke="currentColor" strokeLinecap="round"
             strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24">
            {ICONS[id]}
        </svg>
    );
}

interface LogoPlateProps {
    img: string;
    imgDark?: string;
    alt: string;
    className?: string;
}

export function LogoPlate({img, imgDark, alt, className}: LogoPlateProps) {
    const {mode} = useApp();
    return (
        <div className={className ? `cz-plate ${className}` : "cz-plate"} data-has-dark={imgDark ? "" : undefined}>
            <img alt={alt} decoding="async" loading="lazy" src={imgDark && mode === "dark" ? imgDark : img}/>
        </div>
    );
}

export function DownloadIcon() {
    return (
        <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
             strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>
        </svg>
    );
}

export function list(t: TFunction, key: string): string[] {
    const value = t(key, {returnObjects: true}) as unknown;
    return Array.isArray(value) ? (value as string[]) : [];
}
