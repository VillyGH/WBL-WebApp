import {useState} from "react";
import {useTranslation} from "react-i18next";
import {useLocation, useSearchParams} from "react-router-dom";
import {PageHead} from "../components/Common";
import {ProjectCard} from "../components/ProjectCard";
import {type Category, pageFromPath, PROJECTS} from "../data/site";

type Filter = "tous" | Category;

const FILTERS: Filter[] = ["tous", "web", "ia", "jeux", "mobile", "auto"];

export function Projects() {
    const {t} = useTranslation();
    const [params, setParams] = useSearchParams();
    const {pathname} = useLocation();
    const wanted = FILTERS.find((id) => id === params.get("domaine")) ?? "tous";
    const [filter, setFilter] = useState<Filter>(wanted);
    if (filter !== wanted && pageFromPath(pathname) === "projets") {
        setFilter(wanted);
    }
    const select = (id: Filter): void => {
        setParams(id === "tous" ? {} : {domaine: id}, {replace: true});
    };
    const matching = (id: Filter) => id === "tous"
        ? PROJECTS
        : PROJECTS.filter((project) => project.cats.includes(id));

    return (
        <>
            <PageHead
                eyebrow={t("projects.eyebrow", {
                    count: PROJECTS.length,
                    awards: PROJECTS.filter((project) => project.award).length,
                })}
                title={t("projects.title")}/>
            <div aria-label={t("projects.filterLabel")} className="cz-filters" data-rv="" role="group">
                {FILTERS.map((id) => (
                    <button aria-pressed={filter === id} className="cz-chip" key={id} type="button"
                            onClick={() => select(id)}>
                        {t(`projects.filters.${id}`)}
                        <small>{matching(id).length}</small>
                    </button>
                ))}
            </div>
            <div className="cz-grid" key={filter}>
                {matching(filter).map((project) => <ProjectCard key={project.id} project={project}/>)}
            </div>
        </>
    );
}
