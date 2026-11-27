import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import './footer.css';

const CONTACT_EMAIL = 'leo@leolesimple.fr';

const Footer = () => {
    const { t } = useTranslation();

    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-content">
                    <p>&copy; {new Date().getFullYear()} SIA. {t('footer.rights')}</p>

                    <nav className="footer-links" aria-label={t('footer.nav')}>
                        <Link to="/mentions-legales">{t('footer.legal')}</Link>
                        <Link to="/confidentialite">{t('footer.privacy')}</Link>
                        <Link to="/conditions-generales">{t('footer.terms')}</Link>

                        <a href={`mailto:${CONTACT_EMAIL}`}>{t('footer.contact')}</a>
                    </nav>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
