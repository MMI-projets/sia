import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Authnavbar from "./Authnavbar";
import BeamOverlay from "./BeamOverlay";
import AuthTextField from "../../components/auth/AuthTextField";
import AuthPasswordField from "../../components/auth/AuthPasswordField";
import pharaonImg from "../../assets/image/pharaon.png";
import { loginAndStoreSession } from "../../utils/authLogin";
import { isStoredTokenValid, clearAuthSession } from "../../utils/authSession";
import "../../styles/auth.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";


export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [beamOrigin, setBeamOrigin] = useState({ x: 0, y: 0 });
  const [beamTarget, setBeamTarget] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const cardRef = useRef(null);
  const eyeRef = useRef(null);

  useEffect(() => {
    if (isStoredTokenValid()) {
      navigate("/auth/profile", { replace: true });
      return;
    }
    clearAuthSession();
  }, [navigate]);

  useEffect(() => {
    if (!showPassword || !eyeRef.current || !cardRef.current) {
      return;
    }
    const cardRect = cardRef.current.getBoundingClientRect();
    const eyeRect = eyeRef.current.getBoundingClientRect();
    const origin = {
      x: eyeRect.left - cardRect.left + eyeRect.width / 2,
      y: eyeRect.top - cardRect.top + eyeRect.height / 2,
    };
    setBeamOrigin(origin);
    setBeamTarget(origin.y);
  }, [showPassword]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await loginAndStoreSession({ email, password });
      navigate("/auth/profile");
    } catch (err) {
      console.error("Login request failed", err);
      const message = err instanceof Error ? err.message : t('auth.login.errors.default');
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function handleMouseMove(e) {
    if (!showPassword || !cardRef.current) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top;
    setBeamTarget(Math.max(0, Math.min(rect.height, y)));
  }

  return (
    <>
      <SiteNavbar backgroundColor="transparent" />

      <div className="login-shell">
        <Authnavbar type="login" />

        <header className="login-title">
          <h1>{t('auth.login.title')}</h1>
          <p>{t('auth.login.subtitle')}</p>
        </header>

        <div
          ref={cardRef}
          className="login-card login-card--ornate login-card--login"
          onMouseMove={handleMouseMove}
        >
          {showPassword ? (
            <BeamOverlay
              originX={beamOrigin.x}
              originY={beamOrigin.y}
              targetY={beamTarget}
            />
          ) : null}

          <div className="login-art" aria-hidden="true">
            <img src={pharaonImg} alt="" className="login-pharaon" />
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <AuthTextField
              id="email"
              name="email"
              label={t('auth.login.email_label')}
              type="text"
              placeholder={t('auth.login.email_placeholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              required
              hideLabel
            />

            <AuthPasswordField
              id="password"
              name="password"
              label={t('auth.login.password_label')}
              placeholder={t('auth.login.password_placeholder')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="off"
              required
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword((prev) => !prev)}
              buttonRef={eyeRef}
              hideLabel
            />

            <button type="submit" disabled={loading} className="submit-button">
              {loading ? t('auth.login.loading') : t('auth.login.submit')}
            </button>

            <div className="form-helper-links">
              <Link to="/auth/forgot-password" className="form-helper-link">
                {t('auth.login.forgot_password')}
              </Link>
            </div>

            {error ? <p className="form-error">{error}</p> : null}
          </form>
        </div>
      </div>
    </>
  );
}