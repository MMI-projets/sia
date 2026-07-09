import { useState } from "react";
import { useTranslation } from "react-i18next";
import Authnavbar from "./Authnavbar";
import AuthTextField from "../../components/auth/AuthTextField";
import pharaonImg from "../../assets/image/pharaon.webp";
import { buildApiEndpoints } from "../../utils/apiEndpoint";
import { postJsonWithFallback } from "../../utils/postJsonWithFallback";
import "../../styles/auth.css";

const FORGOT_PASSWORD_ENDPOINTS = buildApiEndpoints([
  import.meta.env.VITE_FORGOT_PASSWORD_PATH,
  "/api/auth/forgot-password",
  "/api/forgot-password",
]);

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const { response: res, data, allNotFound } = await postJsonWithFallback(FORGOT_PASSWORD_ENDPOINTS, {
        email,
      });

      if (allNotFound) {
        setError(t('auth.forgot_password.errors.api_not_found'));
        return;
      }

      if (res.status >= 400 && res.status < 500 && res.status !== 404) {
        setError(data?.error || data?.message || t('auth.forgot_password.errors.invalid_request'));
        return;
      }

      if (!res.ok && res.status >= 500) {
        setError(t('auth.forgot_password.errors.server_unavailable'));
        return;
      }

      setSuccess(t('auth.forgot_password.success'));
      setEmail("");
    } catch (err) {
      console.error("Forgot password request failed", err);
      setError(t('auth.forgot_password.errors.connection_failed'));
    } finally {
      setLoading(false);
    }
  }

  return (
      <div className="login-shell">
        <Authnavbar type="login" />

        <header className="login-title">
          <h1>{t('auth.forgot_password.title')}</h1>
          <p>{t('auth.forgot_password.subtitle')}</p>
        </header>

        <div className="login-card login-card--ornate">
          <div className="login-art" aria-hidden="true">
            <span className="login-orb" />
            <img src={pharaonImg} alt="" className="login-pharaon" />
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <AuthTextField
                id="email"
                name="email"
                label={t('auth.forgot_password.email_label')}
                type="email"
                placeholder={t('auth.forgot_password.email_placeholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
            />

            <button type="submit" disabled={loading} className="submit-button">
              {loading ? t('auth.forgot_password.loading') : t('auth.forgot_password.submit')}
            </button>

            {error ? <p className="form-error">{error}</p> : null}
            {success ? <p className="form-success">{success}</p> : null}
          </form>
        </div>
      </div>
  );
}