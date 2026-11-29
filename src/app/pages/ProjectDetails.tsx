import type {ReactNode} from "react";
import {useTranslation} from "react-i18next";
import {DownloadIcon, Go, list, Title} from "../components/Common";
import {MEDIA, PROJECTS} from "../data/site";

interface DetailProps {
    id: string;
    title: string;
    award?: string;
    visit?: string;
    children: ReactNode;
}

function Detail({id, title, award, visit, children}: DetailProps) {
    const {t} = useTranslation();
    const project = PROJECTS.find((item) => item.id === id);
    const key = `projects.items.${id}`;

    return (
        <>
            <Go className="cz-back" page="projets">← {t("projects.back")}</Go>
            <section className="cz-dhero">
                <div className="cz-dhero-txt">
                    <p className="cz-eyebrow" data-rv="">{list(t, `${key}.tags`).join(" · ")}</p>
                    <Title text={title}/>
                    {award ? <div data-rv=""><span className="cz-award">{award}</span></div> : null}
                    <p className="cz-lead" data-rv="">{t(`${key}.text`)}</p>
                    {visit ? (
                        <div data-rv="">
                            <a className="cz-btn" href={visit} rel="noopener noreferrer" target="_blank">
                                {t("projects.visit")} ↗
                            </a>
                        </div>
                    ) : null}
                </div>
                <div data-rv="zoom">
                    <div className="cz-port cz-tilt">
                        <img alt={t("projects.preview", {title: t(`${key}.title`)})} src={project?.img}/>
                    </div>
                </div>
            </section>
            {children}
        </>
    );
}

function Section({title, children}: { title: string; children: ReactNode }) {
    return (
        <section className="cz-dsec">
            <h2 className="cz-h2" data-rv="">{title}</h2>
            {children}
        </section>
    );
}

function Download({href, label, external}: { href: string; label: string; external?: boolean }) {
    return (
        <a className="cz-btn cz-btn-main" download={external ? undefined : ""} href={href}
           rel={external ? "noopener noreferrer" : undefined}>
            <DownloadIcon/>
            {label}
        </a>
    );
}

export function FlapEEG() {
    const {t} = useTranslation();
    return (
        <Detail award={t("details.flapeeg.award")} id="flapeeg" title={t("details.flapeeg.title")}>
            <Section title={t("details.flapeeg.video")}>
                <div data-rv="zoom">
                    <video className="cz-video" controls preload="metadata" src={MEDIA.flapeegDemo}/>
                </div>
            </Section>
            <Section title={t("details.flapeeg.game")}>
                <div data-rv="zoom">
                    <div className="cz-game">
                        <iframe loading="lazy" src={MEDIA.flapeegGame} title={t("projects.gameTitle")}/>
                    </div>
                </div>
            </Section>
            <Section title={t("details.download")}>
                <div className="cz-dl" data-rv="">
                    <Download href={MEDIA.flapeegDownload} label={t("details.flapeeg.file")}/>
                </div>
            </Section>
        </Detail>
    );
}

export function FactionWar() {
    const {t} = useTranslation();
    const figures = [
        {img: MEDIA.factionwarSettings, caption: t("details.factionwar.settings")},
        {img: MEDIA.factionwarGame, caption: t("details.factionwar.inGame")},
    ];
    return (
        <Detail award={t("details.factionwar.award")} id="factionwar" title={t("details.factionwar.title")}>
            {figures.map((figure) => (
                <Section key={figure.caption} title={figure.caption}>
                    <figure className="cz-fig" data-rv="">
                        <div className="cz-fig-img">
                            <img alt={figure.caption} data-plx="34" loading="lazy" src={figure.img}/>
                        </div>
                    </figure>
                </Section>
            ))}
            <Section title={t("details.download")}>
                <div className="cz-dl" data-rv="">
                    <Download external href={MEDIA.factionwarDownload} label={t("details.factionwar.file")}/>
                </div>
            </Section>
        </Detail>
    );
}

export function PepsReservationBot() {
    const {t} = useTranslation();
    const project = PROJECTS.find((item) => item.id === "peps");
    return (
        <Detail id="peps" title={t("details.peps.title")} visit={project?.url}>
            <Section title={t("details.peps.video")}>
                <div data-rv="zoom">
                    <iframe allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
                            className="cz-video" loading="lazy" src={MEDIA.pepsEmbed} title={t("details.peps.video")}/>
                </div>
                <p className="cz-note">
                    <a href={MEDIA.pepsVideo} rel="noopener noreferrer" target="_blank">{t("projects.youtube")} ↗</a>
                </p>
            </Section>
            <Section title={t("details.download")}>
                <div className="cz-dl" data-rv="">
                    {MEDIA.pepsDownloads.map((file) => (
                        <Download external href={file.href} key={file.name} label={file.name}/>
                    ))}
                </div>
            </Section>
        </Detail>
    );
}
