import {useTranslation} from "react-i18next";
import {vars} from "../AppContext";
import {LogoPlate, PageHead} from "../components/Common";
import {type Group, GROUPS} from "../data/site";

export function Groups() {
    const {t} = useTranslation();
    const now = new Date().getFullYear();
    const teams = GROUPS.filter((group) => group.team);
    const clubs = GROUPS.filter((group) => !group.team);
    const rows = GROUPS.map((group) => ({group, start: group.from, end: group.to ?? now}))
        .sort((a, b) => a.start - b.start || a.end - b.end);
    const min = Math.min(...rows.map((row) => row.start));
    const max = Math.max(now, ...rows.map((row) => row.end));
    const span = Math.max(1, max - min);
    const step = 2 * Math.ceil(span / 14);
    const years: number[] = [];
    for (let year = min; year <= max; year += step) {
        years.push(year);
    }
    const last = years[years.length - 1];
    if (last !== max) {
        if (max - last < step) {
            years.pop();
        }
        years.push(max);
    }
    const percent = (value: number): string => `${(value * 100).toFixed(2)}%`;
    const period = (group: Group): string => `${group.from} – ${group.to ?? t("groups.present")}`;

    const card = (group: Group, i: number) => {
        const key = `groups.items.${group.id}`;
        return (
            <div className="cz-rvw" data-rv="orbit" key={group.id}>
                <article className="cz-grp" style={vars({"--i": i})}>
                    <LogoPlate alt={t(`${key}.short`)} img={group.img} imgDark={group.imgDark}/>
                    <div className="cz-grp-txt">
                        <h3>{t(`${key}.title`)}</h3>
                        {group.role ? <span className="cz-grp-role">{t(`${key}.role`)}</span> : null}
                        <div className="cz-grp-meta">
                            <span className="cz-period">{period(group)}</span>
                            {group.sport ? <span className="cz-tags"><i>{t(`${key}.sport`)}</i></span> : null}
                            {group.to === undefined ? <span className="cz-now">{t("groups.active")}</span> : null}
                        </div>
                        <p>{t(`${key}.text`)}</p>
                    </div>
                </article>
            </div>
        );
    };

    return (
        <>
            <PageHead eyebrow={t("groups.eyebrow", {teams: teams.length, clubs: clubs.length})}
                      title={t("groups.title")}/>
            <section aria-label={t("groups.timeline")} className="cz-gantt">
                <div className="cz-legend" data-rv="">
                    <span><i className="cz-team"/>{t("groups.legendTeams")}</span>
                    <span><i/>{t("groups.legendClubs")}</span>
                </div>
                <div className="cz-gaxis" data-rv="">
                    {years.map((year) => (
                        <span key={year} style={vars({"--x": percent((year - min) / span)})}>{year}</span>
                    ))}
                </div>
                {rows.map(({group, start, end}) => {
                    const bar = ["cz-gr-bar", group.team ? "cz-team" : "", group.to === undefined ? "cz-active" : ""]
                        .filter(Boolean).join(" ");
                    return (
                        <div className="cz-gr" data-rv="" key={group.id}>
                            <span className="cz-gr-l">
                                {t(`groups.items.${group.id}.short`)}
                                <em>{period(group)}</em>
                            </span>
                            <span className="cz-gr-track">
                                <i className={bar} style={vars({
                                    "--s": percent((start - min) / span),
                                    "--w": percent(Math.max(.04, (end - start) / span)),
                                })}/>
                            </span>
                        </div>
                    );
                })}
            </section>
            <section className="cz-sec">
                <h2 className="cz-h2" data-rv="">{t("groups.teams")}</h2>
                <div className="cz-groups">{teams.map((group, i) => card(group, i))}</div>
            </section>
            <section className="cz-sec">
                <h2 className="cz-h2" data-rv="">{t("groups.clubs")}</h2>
                <div className="cz-groups">{clubs.map((group, i) => card(group, i + teams.length))}</div>
            </section>
        </>
    );
}
