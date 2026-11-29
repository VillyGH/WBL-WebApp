import {useTranslation} from "react-i18next";
import {formatNumber, vars} from "../AppContext";
import {Glyph, Go, list, Split} from "../components/Common";
import {ProjectCard} from "../components/ProjectCard";
import {SkillsMap} from "../components/SkillsMap";
import {AWARDS, CHAPTERS, EXPERIENCES, FEATURED, GITHUB, GROUPS, NAME, PROJECTS, STUDIES} from "../data/site";

const LANGUAGE_COLORS = [
    "var(--cz-accent)",
    "var(--cz-accent-2)",
    "color-mix(in srgb, var(--cz-accent) 50%, var(--cz-accent-2))",
    "color-mix(in srgb, var(--cz-ink) 70%, transparent)",
    "var(--cz-dim)",
    "color-mix(in srgb, var(--cz-dim) 45%, transparent)",
];

export function Home() {
    const {t, i18n} = useTranslation();
    const lang = i18n.resolvedLanguage ?? "fr";
    const french = lang === "fr";
    const [first, middle, last] = NAME.split(" ");
    const percent = (value: number): string => french
        ? `${String(value).replace(".", ",")} %`
        : `${value}%`;
    const languages = GITHUB.languages.map((language) => ({
        name: language.name || t("github.others"),
        pct: language.pct,
    }));
    const years = EXPERIENCES.flatMap((experience) => experience.years);
    const study = STUDIES[0];
    const activeClubs = GROUPS.filter((group) => group.to === undefined)
        .map((group) => t(`groups.items.${group.id}.short`));
    const featured = FEATURED.map((id) => PROJECTS.find((project) => project.id === id))
        .filter((project) => project !== undefined);

    return (
        <>
            <section className="cz-hero cz-hero-astre">
                <div className="cz-hero-txt">
                    <p className="cz-eyebrow" data-rv="">{t("home.eyebrow")}</p>
                    <h1 aria-label={NAME} className="cz-name">
                        <span aria-hidden="true">
                            <Split text={first}/>
                            <br/>
                            <Split start={first.length} text={middle}/>
                            {" "}
                            <em><Split start={first.length + middle.length} text={last}/></em>
                        </span>
                    </h1>
                    <p className="cz-lead" data-rv="">{t("home.intro")}</p>
                    <div className="cz-ctas" data-rv="">
                        <Go className="cz-btn cz-btn-main" page="projets">{t("home.explore")} →</Go>
                        <Go className="cz-btn" page="contact">{t("home.contact")}</Go>
                    </div>
                </div>
                <div aria-hidden="true" className="cz-sunbox">
                    <p className="cz-suncap">{list(t, "site.domains").join(" · ")}</p>
                </div>
                <span aria-hidden="true" className="cz-cue"><i/>{t("home.scroll")}</span>
            </section>

            <section className="cz-sec cz-tele">
                <div className="cz-sec-head">
                    <h2 className="cz-h2" data-rv="">{t("home.githubTitle")}</h2>
                    <span className="cz-accts">
                        {GITHUB.accounts.map((account) => (
                            <a className="cz-more" href={account.url} key={account.handle} rel="noopener noreferrer"
                               target="_blank">@{account.handle} ↗</a>
                        ))}
                    </span>
                </div>
                <div className="cz-facts">
                    {GITHUB.facts.map((fact) => (
                        <div className="cz-fact" data-rv="" key={fact.id}>
                            <b className="cz-num" data-count={fact.value}>{formatNumber(fact.value, lang)}</b>
                            <span>{t(`github.${fact.id}`)}</span>
                        </div>
                    ))}
                </div>
                <div className="cz-yrs" data-rv="">
                    <table aria-label={t("github.byYear")}>
                        <thead>
                        <tr>
                            <th scope="col">{t("github.year")}</th>
                            {GITHUB.accounts.map((account) => (
                                <th key={account.handle} scope="col">@{account.handle}</th>
                            ))}
                            <th scope="col">{t("github.total")}</th>
                        </tr>
                        </thead>
                        <tbody>
                        {GITHUB.years.map((row) => (
                            <tr key={row.year}>
                                <th scope="row">{row.year}</th>
                                {row.counts.map((value, i) => (
                                    <td key={GITHUB.accounts[i].handle}>{value ? formatNumber(value, lang) : "—"}</td>
                                ))}
                                <td><b>{formatNumber(row.counts.reduce((a, b) => a + b, 0), lang)}</b></td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
                <div className="cz-langs" data-rv="">
                    <p className="cz-langs-t">{t("github.languages")}</p>
                    <div aria-label={languages.map((language) => `${language.name} ${percent(language.pct)}`).join(", ")}
                         className="cz-langbar" role="img">
                        {languages.map((language, i) => (
                            <i key={language.name}
                               style={vars({"--w": language.pct, "--i": i, "--c": LANGUAGE_COLORS[i % LANGUAGE_COLORS.length]})}/>
                        ))}
                    </div>
                    <ul className="cz-langkey">
                        {languages.map((language, i) => (
                            <li key={language.name}>
                                <i style={vars({"--c": LANGUAGE_COLORS[i % LANGUAGE_COLORS.length]})}/>
                                {language.name}
                                <b>{percent(language.pct)}</b>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="cz-sec">
                <h2 className="cz-h2" data-rv="">{t("home.skillsTitle")}</h2>
                <SkillsMap/>
            </section>

            <section className="cz-sec">
                <div className="cz-sec-head">
                    <h2 className="cz-h2" data-rv="">{t("home.featTitle")}</h2>
                    <Go className="cz-more" page="projets">{t("home.allProjects", {count: PROJECTS.length})} →</Go>
                </div>
                <div className="cz-feat">
                    {featured.map((project) => <ProjectCard key={project.id} project={project}/>)}
                </div>
            </section>

            <section className="cz-sec">
                <h2 className="cz-h2" data-rv="">{t("home.awardsTitle")}</h2>
                <div className="cz-awards">
                    {AWARDS.map((award) => (
                        <div className="cz-rvw" data-rv="orbit" key={award.id}>
                            <Go className="cz-aw" page={award.page}>
                                <span className="cz-aw-y">{award.year}</span>
                                <b>{t(`awards.${award.id}.title`)}</b>
                                <span>{t(`awards.${award.id}.text`)}</span>
                            </Go>
                        </div>
                    ))}
                </div>
            </section>

            <section className="cz-sec">
                <h2 className="cz-h2" data-rv="">{t("home.mapTitle")}</h2>
                <div className="cz-doors">
                    <div className="cz-rvw" data-rv="orbit">
                        <Go className="cz-door" page="experience">
                            <Glyph id="experience"/>
                            <b>{t("pages.experience")}</b>
                            <span>{t(`experience.items.${EXPERIENCES[0].id}.role`)} — {EXPERIENCES[0].org}</span>
                            <small>
                                {t("home.doorExperience", {
                                    count: EXPERIENCES.length,
                                    from: Math.min(...years),
                                    to: Math.max(...years),
                                })}
                            </small>
                        </Go>
                    </div>
                    <div className="cz-rvw" data-rv="orbit">
                        <Go className="cz-door" page="etudes">
                            <Glyph id="etudes"/>
                            <b>{t("pages.etudes")}</b>
                            <span>{t(`studies.items.${study.id}.degree`)} — {study.school}</span>
                            <small>{study.from} → {study.to}</small>
                        </Go>
                    </div>
                    <div className="cz-rvw" data-rv="orbit">
                        <Go className="cz-door" page="groupes">
                            <Glyph id="groupes"/>
                            <b>{t("pages.groupes")}</b>
                            <span>{activeClubs.join(" · ")}</span>
                            <small>{t("home.doorGroups", {count: GROUPS.length})}</small>
                        </Go>
                    </div>
                    <div className="cz-rvw" data-rv="orbit">
                        <Go className="cz-door" page="apropos">
                            <Glyph id="apropos"/>
                            <b>{t("pages.apropos")}</b>
                            <span>{t("home.doorAbout")}</span>
                            <small>{t("home.doorAboutMeta", {count: CHAPTERS.length})}</small>
                        </Go>
                    </div>
                </div>
            </section>

            <section className="cz-cta" data-rv="">
                <div>
                    <h2>{t("home.ctaTitle")}</h2>
                    <p>{t("home.ctaText")}</p>
                </div>
                <Go className="cz-btn cz-btn-main" page="contact">{t("home.ctaButton")}</Go>
            </section>
        </>
    );
}
