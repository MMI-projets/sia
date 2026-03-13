import { useState } from "react";
import Authnavbar from "./Authnavbar";
import "../../styles/auth.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").trim();
const FORGOT_PASSWORD_PATH = (import.meta.env.VITE_FORGOT_PASSWORD_PATH || "/api/forgot-password").trim();
const FORGOT_PASSWORD_ENDPOINT = FORGOT_PASSWORD_PATH.startsWith("http")
  ? FORGOT_PASSWORD_PATH
  : `${API_BASE_URL}${FORGOT_PASSWORD_PATH}`;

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
      const res = await fetch(FORGOT_PASSWORD_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email }),
      });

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

      <div className="login-card">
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
