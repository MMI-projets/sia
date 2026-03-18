import {Link} from "react-router";

const Skip = ({ lang = "en" }) => {
    const translations = {
        en: {
            skipToMainContent: "Skip to main content",
            skipToSidebar: "Skip to sidebar"
        },
        fr: {
            skipToMainContent: "Aller au contenu principal",
            skipToSidebar: "Aller à la barre latérale"
        }
    };

    const t = translations[lang] || translations.en;

    return (
        <div className="skip-links">
        <Link to="#backOfficeMain" className="skip-link">
            {t.skipToMainContent}
        </Link>
        <Link to="#sidebar" className="skip-link">
            {t.skipToSidebar}
        </Link>
    </div>
    );
}

export default Skip;