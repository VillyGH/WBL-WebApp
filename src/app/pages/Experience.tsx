import {useRef} from "react";
import {useTranslation} from "react-i18next";
import {vars} from "../AppContext";
import {list, LogoPlate, PageHead} from "../components/Common";
import {EXPERIENCES} from "../data/site";
import {useTrack} from "../hooks/useTrack";

export function Experience() {
    const {t} = useTranslation();
    const boxRef = useRef<HTMLDivElement>(null);
    const years = EXPERIENCES.flatMap((experience) => experience.years);
    useTrack(boxRef, false);

    return (
        <>
            <PageHead
                eyebrow={t("experience.eyebrow", {
                    count: EXPERIENCES.length,
                    from: Math.min(...years),
                    to: Math.max(...years),
                })}
                title={t("experience.title")}/>
            <div className="cz-traj" ref={boxRef}>
                <svg aria-hidden="true" className="cz-traj-svg">
                    <path className="cz-traj-ghost"/>
                    <path className="cz-traj-line"/>
                </svg>
                <span aria-hidden="true" className="cz-ship"/>
                {EXPERIENCES.map((experience, i) => {
                    const key = `experience.items.${experience.id}`;
                    return (
                        <article className={i % 2 ? "cz-stop cz-r" : "cz-stop cz-l"} data-stop="" key={experience.id}>
                            <span aria-hidden="true" className="cz-node" data-node=""/>
                            <p aria-hidden="true" className="cz-years">{experience.years.join(" · ")}</p>
                            <div className="cz-stop-card" data-rv={i % 2 ? "right" : "left"}>
                                {experience.logo
                                    ? <LogoPlate alt={experience.org} className="cz-stop-media" img={experience.img}
                                                 imgDark={experience.imgDark}/>
                                    : (
                                        <div className="cz-stop-media">
                                            <img alt={experience.org} loading="lazy" src={experience.img}/>
                                        </div>
                                    )}
                                <p className="cz-role">{t(`${key}.role`)}</p>
                                <h2>{experience.org}</h2>
                                <p className="cz-period">{t(`${key}.period`)}</p>
                                <p className="cz-team">{t(`${key}.meta`)}</p>
                                {experience.current ? <span className="cz-now">{t("experience.current")}</span> : null}
                                {experience.mention ? <span className="cz-award">{t(`${key}.mention`)}</span> : null}
                                <p className="cz-tasks-t">{t("experience.tasks")}</p>
                                <ul className="cz-tasks">
                                    {list(t, `${key}.tasks`).map((task, j) => (
                                        <li key={task} style={vars({"--i": j})}>{task}</li>
                                    ))}
                                </ul>
                            </div>
                        </article>
                    );
                })}
            </div>
        </>
    );
}
