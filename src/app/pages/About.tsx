import {useEffect, useRef, useState} from "react";
import {useTranslation} from "react-i18next";
import {clamp, useApp, vars} from "../AppContext";
import {list, PageHead} from "../components/Common";
import {CHAPTERS} from "../data/site";

export function About() {
    const {t} = useTranslation();
    const {scroller, reduced} = useApp();
    const [active, setActive] = useState(0);
    const railRef = useRef<HTMLElement>(null);
    const boxRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const rail = railRef.current;
        const box = boxRef.current;
        if (!scroller || !rail || !box) {
            return;
        }
        const sync = (): void => {
            const view = scroller.getBoundingClientRect();
            const line = view.top + view.height * .5;
            let current = 0;
            box.querySelectorAll<HTMLElement>(".cz-chap").forEach((chapter, i) => {
                if (chapter.getBoundingClientRect().top < line) {
                    current = i;
                }
            });
            setActive(current);
            const bounds = box.getBoundingClientRect();
            rail.style.setProperty("--vp", clamp((line - bounds.top) / Math.max(1, bounds.height), 0, 1).toFixed(3));
        };
        const timer = window.setTimeout(sync, 60);
        scroller.addEventListener("scroll", sync, {passive: true});
        window.addEventListener("resize", sync);
        return () => {
            window.clearTimeout(timer);
            scroller.removeEventListener("scroll", sync);
            window.removeEventListener("resize", sync);
        };
    }, [scroller]);

    const goTo = (index: number): void => {
        const chapter = boxRef.current?.querySelectorAll<HTMLElement>(".cz-chap")[index];
        if (!scroller || !chapter) {
            return;
        }
        const top = chapter.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 150;
        scroller.scrollTo({top: Math.max(0, top), behavior: reduced ? "auto" : "smooth"});
    };

    return (
        <>
            <PageHead eyebrow={t("about.eyebrow", {count: CHAPTERS.length})} title={t("about.title")}/>
            <div className="cz-voy">
                <nav aria-label={t("about.rail")} className="cz-rail" ref={railRef}>
                    {CHAPTERS.map((id, i) => {
                        const state = i === active ? " cz-on" : i < active ? " cz-past" : "";
                        return (
                            <button aria-current={i === active ? "step" : undefined} className={`cz-way${state}`}
                                    key={id} type="button" onClick={() => goTo(i)}>
                                <b>{t(`about.chapters.${id}.when`)}</b>
                                <span>{t(`about.chapters.${id}.heading`)}</span>
                            </button>
                        );
                    })}
                </nav>
                <div className="cz-chaps" ref={boxRef}>
                    {CHAPTERS.map((id, i) => {
                        const skills = list(t, `about.chapters.${id}.skills`);
                        return (
                            <section className={i === active ? "cz-chap cz-on" : "cz-chap"} key={id}>
                                <p aria-hidden="true" className="cz-chap-when" data-plx="-26">
                                    {t(`about.chapters.${id}.when`)}
                                </p>
                                <h2 data-rv="">{t(`about.chapters.${id}.heading`)}</h2>
                                <p className="cz-chap-text" data-rv="">{t(`about.chapters.${id}.text`)}</p>
                                {skills.length ? (
                                    <ul aria-label={t("about.skills")} className="cz-skills" data-rv="">
                                        {skills.map((skill, j) => <li key={skill} style={vars({"--i": j})}>{skill}</li>)}
                                    </ul>
                                ) : null}
                            </section>
                        );
                    })}
                </div>
            </div>
        </>
    );
}
