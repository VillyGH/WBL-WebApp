export const NAME = "William Blanchet Lafrenière";

export const NAV_ROUTES = [
    {id: "projets", path: "/projets"},
    {id: "experience", path: "/experience"},
    {id: "etudes", path: "/etudes"},
    {id: "groupes", path: "/groupes"},
    {id: "contact", path: "/contact"},
    {id: "apropos", path: "/apropos"},
] as const;

export const ALL_ROUTES = [
    {id: "accueil", path: "/"},
    ...NAV_ROUTES,
    {id: "flapeeg", path: "/projets/flapeeg"},
    {id: "factionwar", path: "/projets/factionwar"},
    {id: "peps", path: "/projets/pepsreservationbot"},
] as const;

export const FEATURED = [
    {id: "progressul", href: "https://progressul.pages.dev"},
    {id: "skyjo", href: "https://skyjoblitz.willbl.ca"},
    {id: "flapeeg", href: "/projets/flapeeg"},
] as const;

export const DETAIL_PROJECTS = [
    {id: "flapeeg", href: "/projets/flapeeg"},
    {id: "factionwar", href: "/projets/factionwar"},
    {id: "peps", href: "/projets/pepsreservationbot"},
] as const;

export const NEW_PROJECTS = [
    {id: "progressul", href: "https://progressul.pages.dev"},
    {id: "heat", href: "https://heat.villy.workers.dev"},
    {id: "skyjo", href: "https://skyjoblitz.willbl.ca"},
] as const;

export const AWARD_PROJECTS = ["flapeeg", "factionwar", "revolvair"] as const;

export const CATEGORY_MEMBERS = {
    web: ["progressul", "ugram", "ufood", "utasks", "heat", "taskmaster"],
    ia: ["flapeeg", "faceflow", "skyjo"],
    jeux: ["lolpickban", "flapeeg", "battleship", "factionwar", "gardien", "heat", "skyjo"],
    mobile: ["revolvair", "movieapp"],
    auto: ["peps", "infinitecraft"],
} as const;

export const FILTER_ORDER = ["tous", "web", "ia", "jeux", "mobile", "auto"] as const;

export const AWARDS = [
    {id: "flapeeg", year: "2025", path: "/projets/flapeeg"},
    {id: "ramq", year: "2024", path: "/experience"},
    {id: "revolvair", year: "2022", path: "/projets"},
] as const;

export const DOORS = [
    {id: "experience", path: "/experience"},
    {id: "etudes", path: "/etudes"},
    {id: "groupes", path: "/groupes"},
    {id: "apropos", path: "/apropos"},
] as const;

export const SKILL_GROUPS = ["web", "data", "devops", "ia"] as const;

export const GITHUB_ACCOUNTS = ["https://github.com/VillyGH", "https://github.com/WBLD4A"] as const;
export const GITHUB_FACTS = ["13497", "625", "55", "6"] as const;
export const GITHUB_YEARS = ["2021", "2022", "2023", "2024", "2025", "2026"] as const;
export const GITHUB_2026_TOTAL = "10858";

export const ORGANISATIONS = [
    "Decide4action",
    "Coveo",
    "Régie de l'assurance maladie du Québec (RAMQ)",
    "Revenu Québec",
    "Commission des normes, de l'équité, de la santé et de la sécurité du travail (CNESST)",
] as const;

export const SCHOOLS = ["Université Laval", "Cégep de Sainte-Foy", "École secondaire La Camaradière"] as const;

export const EXPERIENCE_IDS = ["d4a", "coveo", "ramq", "rq", "cnesst"] as const;
export const STUDY_IDS = ["ulaval", "cegep", "camaradiere"] as const;
export const CHAPTER_IDS = ["debuts", "secondaire", "cegep", "universite", "aujourdhui"] as const;

export const SOCIALS = [
    {name: "GitHub", url: "https://github.com/VillyGH"},
    {name: "Instagram", url: "https://www.instagram.com/william_blanchet_lafreniere/"},
    {name: "Facebook", url: "https://www.facebook.com/william.blanchetlafreniere/"},
] as const;

export const CONTACT_ENDPOINT = "https://formspree.io/f/mgvoeeoe";
export const MESSAGE_MAX = 750;

export const PEPS = {
    site: "https://pepsreservationbot.willbl.ca",
    embed: "https://www.youtube-nocookie.com/embed/2xLY_uGdiH4",
    video: "https://www.youtube.com/watch?v=2xLY_uGdiH4",
    downloads: ["PepsReservationBot", "PepsReservationBotChromium"],
} as const;

export const FACTIONWAR_JAR = "https://gitlab.com/glo2004-ift2007/H24-IFT-Equipe1/-/raw/remise_5/equipe01.jar";

export const VALID_MESSAGE = {
    name: "Jean Tremblay",
    email: "jean.tremblay@exemple.com",
    subject: "Offre de stage",
    message: "Bonjour, j'aimerais discuter d'un mandat.",
};
