import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";

i18n
    .use(HttpBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        fallbackLng: "fr",
        supportedLngs: ["fr", "en"],
        nonExplicitSupportedLngs: true,
        load: "languageOnly",
        debug: import.meta.env.DEV,
        interpolation: {
            escapeValue: false,
        },
        backend: {
            loadPath: "/locales/{{lng}}/{{ns}}.json",
        },
    });

// RGAA 8.3 : l'attribut lang du document doit refléter la langue réellement
// affichée, sans quoi les lecteurs d'écran lisent l'anglais avec la prosodie
// française. i18next ne le fait pas de lui-même. Le titre et la description
// suivent, sinon la page reste annoncée en français dans l'onglet et l'historique.
function syncDocumentMetadata(language) {
    const lang = (language || i18n.resolvedLanguage || "fr").split("-")[0];
    document.documentElement.setAttribute("lang", lang);

    const title = i18n.t("meta.title");
    if (title && title !== "meta.title") {
        document.title = title;
    }

    const description = i18n.t("meta.description");
    const tag = document.querySelector('meta[name="description"]');
    if (tag && description && description !== "meta.description") {
        tag.setAttribute("content", description);
    }
}

// Les traductions sont chargées en HTTP : on attend qu'elles soient prêtes.
i18n.on("initialized", () => syncDocumentMetadata(i18n.resolvedLanguage));
i18n.on("loaded", () => syncDocumentMetadata(i18n.resolvedLanguage));
i18n.on("languageChanged", syncDocumentMetadata);

export default i18n;