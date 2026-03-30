import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";


function Authnavbar(props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isAuthenticated = Boolean(localStorage.getItem("token"));

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/auth/login", { replace: true });
  }

  return (

      <nav className="auth-nav">
        <h3 className="auth-nav-title">{t('auth.navbar.title')}</h3>

        {isAuthenticated ? (
            <div className="auth-nav-links">
              <Link to="/experience" className="link">
                {t('auth.navbar.experience')}
              </Link>
              <button type="button" onClick={handleLogout}>
                {t('auth.navbar.logout')}
              </button>
            </div>
        ) : null}

        {props.type === "signup" ? (
            <div className="auth-nav-links">
              {t('auth.navbar.has_account')}
              <Link to="/auth/login" className="link">
                {t('auth.navbar.login')}
              </Link>
            </div>
        ) : props.type === "login" ? (
            <div className="auth-nav-links">
              {t('auth.navbar.no_account')}
              <Link to="/auth/register" className="link">
                {t('auth.navbar.register')}
              </Link>
            </div>
        ) : null}
      </nav>
  );
}

export default Authnavbar;