import {useTranslation} from "react-i18next";
import {Go} from "../components/Common";

export function NotFound() {
    const {t} = useTranslation();
    return (
        <section className="cz-lost">
            <p className="cz-sig" data-rv="">{t("notFound.signal")}</p>
            <p aria-hidden="true" className="cz-404 cz-drift"><span>4</span><b className="cz-zero"><i/></b><span>4</span></p>
            <h1 data-rv="">{t("notFound.title")}</h1>
            <p data-rv="">{t("notFound.lead")}</p>
            <div data-rv=""><Go className="cz-btn cz-btn-main" page="accueil">{t("notFound.button")}</Go></div>
        </section>
    );
}
