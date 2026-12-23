import {useTranslation} from "react-i18next";
import {LogoPlate, PageHead} from "../components/Common";
import {STUDIES} from "../data/site";

export function Studies() {
    const {t} = useTranslation();

    return (
        <>
            <PageHead
                eyebrow={t("studies.eyebrow", {
                    count: STUDIES.length,
                    from: Math.min(...STUDIES.map((study) => study.from)),
                    to: Math.max(...STUDIES.map((study) => study.to)),
                })}
                title={t("studies.title")}/>
            <div className="cz-line">
                {STUDIES.map((study) => (
                    <article className={study.current ? "cz-step cz-current" : "cz-step"} data-rv="" key={study.id}>
                        <p className="cz-step-years">{study.from} – {study.to}</p>
                        <span aria-hidden="true" className="cz-step-dot"/>
                        <div className="cz-step-card">
                            <LogoPlate alt={study.school} img={study.img}/>
                            <div className="cz-step-body">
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
