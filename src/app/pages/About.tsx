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
        let frame = 0;
        let top = scroller.scrollTop;
        let view = 1;
        let boxTop = 0;
        let boxHeight = 1;
        let tops: number[] = [];
        const sync = (): void => {
            frame = 0;
            const line = top + view * .45;
            let current = 0;
            tops.forEach((at, i) => {
                if (at < line) {
                    current = i;
                }
            });
            setActive(current);
            rail.style.setProperty("--vp", clamp((line - boxTop) / boxHeight, 0, 1).toFixed(3));
        };
        const schedule = (): void => {
            if (!frame) {
                frame = requestAnimationFrame(sync);
            }
        };
        const onScroll = (): void => {
            top = scroller.scrollTop;
            schedule();
        };
        const measure = (): void => {
            const bounds = scroller.getBoundingClientRect();
            const origin = scroller.scrollTop - bounds.top;
            const area = box.getBoundingClientRect();
            top = scroller.scrollTop;
            view = Math.max(1, bounds.height);
            boxTop = area.top + origin;
            boxHeight = Math.max(1, area.height);
            tops = Array.from(box.querySelectorAll<HTMLElement>(".cz-chap"), (chapter) => chapter.getBoundingClientRect().top + origin);
            schedule();
        };
        const timers = [window.setTimeout(measure, 60), window.setTimeout(measure, 900)];
        const resize = new ResizeObserver(measure);
        resize.observe(box);
        resize.observe(scroller);
        scroller.addEventListener("scroll", onScroll, {passive: true});
        return () => {
            timers.forEach((timer) => window.clearTimeout(timer));
            cancelAnimationFrame(frame);
            resize.disconnect();
            scroller.removeEventListener("scroll", onScroll);
        };
    }, [scroller]);

    useEffect(() => {
        const rail = railRef.current;
        const tab = rail?.querySelectorAll<HTMLElement>(".cz-way")[active];
        if (!rail || !tab || rail.scrollWidth <= rail.clientWidth) {
            return;
        }
        const left = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2;
        rail.scrollTo({left: Math.max(0, left), behavior: reduced ? "auto" : "smooth"});
    }, [active, reduced]);

    const goTo = (index: number): void => {
        const chapter = boxRef.current?.querySelectorAll<HTMLElement>(".cz-chap")[index];
        if (!scroller || !chapter) {
            return;
        }
        const offset = railRef.current && railRef.current.scrollWidth > railRef.current.clientWidth ? 150 : 110;
        const top = chapter.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - offset;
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
                                <span aria-hidden="true" className="cz-chap-dot"/>
                                <div className="cz-chap-card" data-rv="">
                                    <p className="cz-chap-when">{t(`about.chapters.${id}.when`)}</p>
                                    <h2>{t(`about.chapters.${id}.heading`)}</h2>
                                    <p className="cz-chap-text">{t(`about.chapters.${id}.text`)}</p>
                                    {skills.length ? (
                                        <ul aria-label={t("about.skills")} className="cz-skills">
                                            {skills.map((skill, j) => <li key={`${j}-${skill}`}style={vars({"--i": j})}>{skill}</li>)}
                                        </ul>
                                    ) : null}
                                </div>
                            </section>
                        );
                    })}
                </div>
            </div>
        </>
    );
}
