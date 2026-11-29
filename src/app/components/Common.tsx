import type {MouseEvent, ReactNode} from "react";
import type {TFunction} from "i18next";
import {Link, useLocation} from "react-router-dom";
import {useApp, vars} from "../AppContext";
import {PATHS} from "../data/site";
import {CONSTELLATIONS, type PageId} from "../sky/constellations";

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

export function Glyph({id}: { id: PageId }) {
    const c = CONSTELLATIONS[id];
    const x = (p: [number, number]): string => (p[0] * 100).toFixed(1);
    const y = (p: [number, number]): string => (p[1] * 62).toFixed(1);
    return (
        <svg aria-hidden="true" className="cz-glyph" viewBox="-6 -6 112 74">
            {c.edges.map((e, i) => (
                <line key={`e${i}`} pathLength={1} style={vars({"--i": i})} x1={x(c.pts[e[0]])} x2={x(c.pts[e[1]])}
                      y1={y(c.pts[e[0]])} y2={y(c.pts[e[1]])}/>
            ))}
            {c.pts.map((p, i) => (
                <circle className={i === c.main ? "cz-main-star" : undefined} cx={x(p)} cy={y(p)} key={`p${i}`}
                        r={i === c.main ? 3.2 : 1.9}/>
            ))}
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
            <img alt={alt} loading="lazy" src={imgDark && mode === "dark" ? imgDark : img}/>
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
