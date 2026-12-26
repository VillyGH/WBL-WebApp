import badminton from "../../assets/images/badminton.webp";
import badmintonBlanc from "../../assets/images/badminton-blanc.webp";
import battleship from "../../assets/images/battleship.webp";
import camaradiere from "../../assets/images/camaradiere.webp";
import cegep from "../../assets/images/cegep.webp";
import ciaul from "../../assets/images/ciaul2.webp";
import cnesst from "../../assets/images/cnesst.webp";
import coveo from "../../assets/images/coveo.webp";
import coveoBlanc from "../../assets/images/coveo-blanc.webp";
import decide4action from "../../assets/images/decide4action.png";
import decide4actionBlanc from "../../assets/images/decide4action-blanc.png";
import dynamiques from "../../assets/images/dynamiques.webp";
import eperviers from "../../assets/images/eperviers.webp";
import faceflow from "../../assets/images/faceflow.webp";
import factionwar from "../../assets/images/factionwar.webp";
import factionwarSettings from "../../assets/images/factionwar2.webp";
import factionwarGame from "../../assets/images/factionwar3.webp";
import flapeeg from "../../assets/images/flapeeg.webp";
import gardien from "../../assets/images/gardien.webp";
import heat from "../../assets/images/heat.webp";
import grimoire from "../../assets/images/grimoire.webp";
import infinitecraft from "../../assets/images/infinitecraft.webp";
import logoDark from "../../assets/images/logo-dark.webp";
import logoLight from "../../assets/images/logo.webp";
import lolpickban from "../../assets/images/lolpickban.webp";
import movieapp from "../../assets/images/movieapp.webp";
import peps from "../../assets/images/peps.webp";
import ramq from "../../assets/images/ramq.webp";
import progressul from "../../assets/images/progressul.webp";
import revolvair from "../../assets/images/revolvair.webp";
import rq from "../../assets/images/rq.webp";
import seigneurs from "../../assets/images/seigneurs.webp";
import skyjo from "../../assets/images/skyjo.webp";
import taskmaster from "../../assets/images/taskmaster.webp";
import tennis from "../../assets/images/tennis.svg";
import tennisBlanc from "../../assets/images/tennis-blanc.webp";
import ufood from "../../assets/images/ufood.webp";
import ugram from "../../assets/images/ugram.webp";
import ulaval from "../../assets/images/ulaval.webp";
import utasks from "../../assets/images/utasks.webp";
import flapeegDemo from "../../assets/videos/FlapEEGDemo.mp4";
import type {PageId} from "../sky/constellations";

export type Category = "web" | "ia" | "jeux" | "mobile" | "auto";

export interface Project {
    id: string;
    img: string;
    cats: Category[];
    path?: string;
    url?: string;
    award?: boolean;
}

export interface Experience {
    id: string;
    org: string;
    years: number[];
    img: string;
    imgDark?: string;
    logo?: boolean;
    current?: boolean;
    mention?: boolean;
}

export interface Study {
    id: string;
    school: string;
    from: number;
    to: number;
    img: string;
    current?: boolean;
}

export interface Group {
    id: string;
    team: boolean;
    from: number;
    to?: number;
    img: string;
    imgDark?: string;
    sport?: boolean;
    role?: boolean;
}

export const NAME = "William Blanchet Lafrenière";
export const SITE = "willbl.ca";
export const LOGO = {onDark: logoLight, onLight: logoDark};

export const PATHS: Record<Exclude<PageId, "introuvable">, string> = {
    accueil: "/",
    projets: "/projets",
    flapeeg: "/projets/flapeeg",
    factionwar: "/projets/factionwar",
    peps: "/projets/pepsreservationbot",
    experience: "/experience",
    etudes: "/etudes",
    groupes: "/groupes",
    contact: "/contact",
    apropos: "/apropos",
};

export const NAV_PAGES: Exclude<PageId, "introuvable">[] = ["projets", "experience", "etudes", "groupes", "contact", "apropos"];

export const PARENTS: Partial<Record<PageId, PageId>> = {flapeeg: "projets", factionwar: "projets", peps: "projets"};

export function pageFromPath(pathname: string): PageId {
    const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const match = (Object.keys(PATHS) as (keyof typeof PATHS)[]).find((id) => PATHS[id] === clean.toLowerCase());
    return match ?? "introuvable";
}

export const GITHUB = {
    accounts: [
        {handle: "VillyGH", url: "https://github.com/VillyGH"},
        {handle: "WBLD4A", url: "https://github.com/WBLD4A"},
    ],
    facts: [
        {id: "contributions", value: 13497},
        {id: "pullRequests", value: 625},
        {id: "repos", value: 55},
        {id: "years", value: 6},
    ],
    years: [
        {year: 2021, counts: [200, 0]},
        {year: 2022, counts: [552, 0]},
        {year: 2023, counts: [790, 0]},
        {year: 2024, counts: [323, 0]},
        {year: 2025, counts: [774, 0]},
        {year: 2026, counts: [675, 10183]},
    ],
    languages: [
        {name: "JavaScript", pct: 85.8},
        {name: "HTML", pct: 6.2},
        {name: "Java", pct: 2},
        {name: "C#", pct: 1.3},
        {name: "PHP", pct: 1.2},
        {name: "", pct: 3.5},
    ],
};

export const SKILL_GROUPS = ["web", "data", "devops", "ia"];

export const AWARDS: { id: string; year: number; page: Exclude<PageId, "introuvable"> }[] = [
    {id: "flapeeg", year: 2025, page: "flapeeg"},
    {id: "ramq", year: 2024, page: "experience"},
    {id: "revolvair", year: 2022, page: "projets"},
];

export const PROJECTS: Project[] = [
    {id: "progressul", img: progressul, cats: ["web"], url: "https://progressul.pages.dev"},
    {id: "heat", img: heat, cats: ["jeux", "web"], url: "https://heat.villy.workers.dev"},
    {id: "skyjo", img: skyjo, cats: ["ia", "jeux"], url: "https://skyjoblitz.willbl.ca"},
    {id: "peps", img: peps, cats: ["auto"], path: PATHS.peps, url: "https://pepsreservationbot.willbl.ca"},
    {id: "ugram", img: ugram, cats: ["web"], url: "https://ugram-equipe6.pages.dev"},
    {id: "ufood", img: ufood, cats: ["web"], url: "https://ufood-equipe2.pages.dev"},
    {id: "utasks", img: utasks, cats: ["web"], url: "https://utasks-equipe3.pages.dev"},
    {id: "lolpickban", img: lolpickban, cats: ["jeux"], url: "https://github.com/cia-ulaval/lol-pick-ban-ui"},
    {id: "flapeeg", img: flapeeg, cats: ["ia", "jeux"], path: PATHS.flapeeg, award: true},
    {id: "battleship", img: battleship, cats: ["jeux"], url: "https://github.com/VillyGH/BattleshipGameplay"},
    {id: "factionwar", img: factionwar, cats: ["jeux"], path: PATHS.factionwar, award: true},
    {id: "revolvair", img: revolvair, cats: ["mobile"], url: "https://gitlab.com/VillyGH/tp3-wbl-fl", award: true},
    {id: "taskmaster", img: taskmaster, cats: ["web"], url: "https://drfwclient.pages.dev"},
    {id: "faceflow", img: faceflow, cats: ["ia"], url: "https://github.com/VillyGH/FaceFlow"},
    {id: "infinitecraft", img: infinitecraft, cats: ["auto"], url: "https://www.automa.site/workflow/D4y36oIbejMmDfscMJH4e"},
    {id: "gardien", img: gardien, cats: ["jeux"], url: "https://github.com/VillyGH/TP2-Gardien-Legend"},
    {id: "movieapp", img: movieapp, cats: ["mobile"], url: "https://github.com/VillyGH/MovieApp"},
];

export const FEATURED = ["progressul", "skyjo", "flapeeg"];

export const MEDIA = {
    flapeegDemo,
    flapeegGame: "/game/index.html",
    flapeegDownload: "/game/flapeeg.exe",
    factionwarSettings,
    factionwarGame,
    factionwarDownload: "https://gitlab.com/glo2004-ift2007/H24-IFT-Equipe1/-/raw/remise_5/equipe01.jar",
    pepsVideo: "https://www.youtube.com/watch?v=2xLY_uGdiH4",
    pepsEmbed: "https://www.youtube-nocookie.com/embed/2xLY_uGdiH4",
    pepsDownloads: [
        {name: "PepsReservationBot", href: "https://github.com/VillyGH/PepsReservationBot/releases/latest/download/PepsReservationBot.zip"},
        {name: "PepsReservationBotChromium", href: "https://github.com/VillyGH/PepsReservationBot/releases/latest/download/PepsReservationBotChromium.zip"},
    ],
};

export const EXPERIENCES: Experience[] = [
    {id: "d4a", org: "Decide4action", years: [2026], img: decide4action, imgDark: decide4actionBlanc, logo: true, current: true},
    {id: "coveo", org: "Coveo", years: [2025], img: coveo, imgDark: coveoBlanc, logo: true},
    {id: "ramq", org: "Régie de l'assurance maladie du Québec (RAMQ)", years: [2022, 2024], img: ramq, mention: true},
    {id: "rq", org: "Revenu Québec", years: [2023], img: rq},
    {id: "cnesst", org: "Commission des normes, de l'équité, de la santé et de la sécurité du travail (CNESST)", years: [2021], img: cnesst},
];

export const STUDIES: Study[] = [
    {id: "ulaval", school: "Université Laval", from: 2024, to: 2026, img: ulaval, current: true},
    {id: "cegep", school: "Cégep de Sainte-Foy", from: 2020, to: 2023, img: cegep},
    {id: "camaradiere", school: "École secondaire La Camaradière", from: 2015, to: 2020, img: camaradiere},
];

export const GROUPS: Group[] = [
    {id: "dynamiques", team: true, from: 2019, to: 2022, img: dynamiques, sport: true},
    {id: "eperviers", team: true, from: 2016, to: 2019, img: eperviers, sport: true},
    {id: "cia", team: false, from: 2023, img: ciaul, role: true},
    {id: "badminton", team: false, from: 2024, img: badminton, imgDark: badmintonBlanc},
    {id: "seigneurs", team: false, from: 2023, img: seigneurs},
    {id: "grimoire", team: false, from: 2019, to: 2023, img: grimoire},
    {id: "tennis", team: false, from: 2017, to: 2019, img: tennis, imgDark: tennisBlanc},
];

export const SOCIALS = [
    {name: "GitHub", short: "GH", handle: "VillyGH", url: "https://github.com/VillyGH"},
    {name: "Instagram", short: "IG", handle: "william_blanchet_lafreniere", url: "https://www.instagram.com/william_blanchet_lafreniere/"},
    {name: "Facebook", short: "FB", handle: "william.blanchetlafreniere", url: "https://www.facebook.com/william.blanchetlafreniere/"},
];

export const CHAPTERS = ["debuts", "secondaire", "cegep", "universite", "aujourdhui"];

export const CONTACT_ENDPOINT = "https://formspree.io/f/mgvoeeoe";
export const MESSAGE_MAX = 750;
