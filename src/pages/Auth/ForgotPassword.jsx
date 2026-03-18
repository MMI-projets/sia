import { useState } from "react";
import Authnavbar from "./Authnavbar";
import pharaonImg from "../../assets/image/pharaon.png";
import { buildApiEndpoints } from "../../utils/apiEndpoint";
import { postJsonWithFallback } from "../../utils/postJsonWithFallback";
import "../../styles/auth.css";

const FORGOT_PASSWORD_ENDPOINTS = buildApiEndpoints([
  import.meta.env.VITE_FORGOT_PASSWORD_PATH,
  "/api/auth/forgot-password",
  "/api/forgot-password",
]);

export default function ForgotPassword() {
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
        setError("L'API de mot de passe oublie n'a pas ete trouvee sur le serveur.");
        return;
      }

      if (res.status >= 400 && res.status < 500 && res.status !== 404) {
        setError(data?.error || data?.message || "Requete invalide. Verifiez votre e-mail.");
        return;
      }

      if (!res.ok && res.status >= 500) {
        setError("Le serveur est temporairement indisponible. Veuillez réessayer.");
        return;
      }

      // Keep response generic for account privacy.
      setSuccess("Si un compte existe avec cet e-mail, un lien de reinitialisation a été envoyé.");
      setEmail("");
    } catch (err) {
      console.error("Forgot password request failed", err);
      setError("Impossible de joindre le serveur. Veuillez reessayer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <Authnavbar type="login" />

      <header className="login-title">
        <h1>Mot de passe oublie</h1>
        <p>Recevez un lien de réinitialisation</p>
      </header>

      <div className="login-card login-card--ornate">
        <div className="login-art" aria-hidden="true">
          <span className="login-orb" />
          <img src={pharaonImg} alt="" className="login-pharaon" />
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="email">E-mail</label>
            <div className="form-input-wrap">
              <input
                id="email"
                type="email"
                placeholder="Votre e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                className="form-input"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="submit-button">
            {loading ? "Envoi..." : "Envoyer le lien"}
          </button>

          {error ? <p className="form-error">{error}</p> : null}
          {success ? <p className="form-success">{success}</p> : null}
        </form>
      </div>
    </div>
  );
}
