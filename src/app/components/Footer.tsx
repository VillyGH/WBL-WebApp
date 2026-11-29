import {useTranslation} from "react-i18next";

export function Footer() {
    const {t} = useTranslation();
    return (
        <footer className="cz-foot">
            <span>{t("site.footer")}</span>
            <span>{t("site.coords")}</span>
        </footer>
    );
}
