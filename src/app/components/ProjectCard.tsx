import type {ReactNode} from "react";
import {useTranslation} from "react-i18next";
import {Link} from "react-router-dom";
import type {Project} from "../data/site";
import {list} from "./Common";

export function ProjectCard({project}: { project: Project }) {
    const {t} = useTranslation();
    const key = `projects.items.${project.id}`;
    const external = !project.path;
    const body: ReactNode = (
        <>
            <div className="cz-card-img">
                <img alt="" loading="lazy" src={project.img}/>
                {project.award ? <span className="cz-award">{t(`${key}.award`)}</span> : null}
            </div>
            <div className="cz-card-body">
                <div className="cz-card-top">
                    <h3 className="cz-card-t">{t(`${key}.title`)}</h3>
                    <span aria-hidden="true" className="cz-card-go">{external ? "↗" : "→"}</span>
                </div>
                <div className="cz-tags">
                    {list(t, `${key}.tags`).map((tag) => <i key={tag}>{tag}</i>)}
                </div>
                <p className="cz-card-p">{t(`${key}.text`)}</p>
            </div>
            <span aria-hidden="true" className="cz-halo"/>
        </>
    );

    return (
        <article className="cz-card cz-tilt" data-rv="zoom">
            {project.path
                ? <Link className="cz-card-a" to={project.path}>{body}</Link>
                : <a className="cz-card-a" href={project.url} rel="noopener noreferrer" target="_blank">{body}</a>}
        </article>
    );
}
