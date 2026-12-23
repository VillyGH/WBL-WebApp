import {useTranslation} from "react-i18next";
import {vars} from "../AppContext";
import {SKILL_GROUPS} from "../data/site";
import {list} from "./Common";

export function SkillCards() {
    const {t} = useTranslation();

    return (
        <div className="cz-skillgrid">
            {SKILL_GROUPS.map((id, g) => {
                const items = list(t, `skills.${id}.items`);
                return (
                    <article className="cz-skill" data-rv="" key={id}>
                        <p className="cz-skill-top">
                            <span aria-hidden="true" className="cz-skill-n">{String(g + 1).padStart(2, "0")}</span>
                            <span>{t("home.skillsCount", {count: items.length})}</span>
                        </p>
                        <h3>{t(`skills.${id}.title`)}</h3>
                        <ul className="cz-tags">
                            {items.map((item, i) => <li key={`${i}-${item}`}style={vars({"--i": i})}>{item}</li>)}
                        </ul>
                    </article>
                );
            })}
        </div>
    );
}
