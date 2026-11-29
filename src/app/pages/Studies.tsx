import {useRef} from "react";
import {useTranslation} from "react-i18next";
import {vars} from "../AppContext";
import {LogoPlate, PageHead} from "../components/Common";
import {STUDIES} from "../data/site";
import {useTrack} from "../hooks/useTrack";

export function Studies() {
    const {t} = useTranslation();
    const boxRef = useRef<HTMLDivElement>(null);
    const steps = [...STUDIES].reverse();
    useTrack(boxRef, true);

    return (
        <>
            <PageHead
                eyebrow={t("studies.eyebrow", {
                    count: STUDIES.length,
                    from: Math.min(...STUDIES.map((study) => study.from)),
                    to: Math.max(...STUDIES.map((study) => study.to)),
                })}
                title={t("studies.title")}/>
            <div className="cz-asc" ref={boxRef}>
                <svg aria-hidden="true" className="cz-traj-svg">
                    <path className="cz-traj-ghost"/>
                    <path className="cz-traj-line"/>
                </svg>
                <span aria-hidden="true" className="cz-ship"/>
                {steps.map((study, k) => (
                    <article className={study.current ? "cz-step cz-current" : "cz-step"} data-stop="" key={study.id}
                             style={vars({"--k": k})}>
                        <span aria-hidden="true" className="cz-planet" data-node=""/>
                        <div className="cz-rvw" data-rv="" style={{width: "100%"}}>
                            <div className="cz-step-card">
                                <LogoPlate alt={study.school} img={study.img}/>
                                <p className="cz-period">{study.from} – {study.to}</p>
                                <h2>{study.school}</h2>
                                <p className="cz-deg">{t(`studies.items.${study.id}.degree`)}</p>
                                <p>{t(`studies.items.${study.id}.program`)}</p>
                                {study.current ? <span className="cz-now">{t("studies.current")}</span> : null}
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </>
    );
}
