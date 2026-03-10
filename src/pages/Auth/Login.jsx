import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import Authnavbar from "./Authnavbar";
import BeamOverlay from "./BeamOverlay";
import EyeIcon from "./EyeIcon";
import "../../styles/auth.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").trim();
const LOGIN_PATH = (import.meta.env.VITE_LOGIN_PATH || "/api/login").trim();
const LOGIN_ENDPOINT = LOGIN_PATH.startsWith("http") ? LOGIN_PATH : `${API_BASE_URL}${LOGIN_PATH}`;

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [beamY, setBeamY] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const cardRef = useRef(null);
  const pwFieldRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/experience", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (!showPassword || !pwFieldRef.current || !cardRef.current) {
      return;
    }

    const cardRect = cardRef.current.getBoundingClientRect();
    const fieldRect = pwFieldRef.current.getBoundingClientRect();
    setBeamY(fieldRect.top - cardRect.top + fieldRect.height / 2);
  }, [showPassword]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(LOGIN_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const rawBody = await res.text();
      let data = null;

      if (rawBody) {
        try {
          data = JSON.parse(rawBody);
        } catch {
          data = null;
        }
      }

      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(`Route API introuvable (${LOGIN_ENDPOINT}). Definis VITE_API_BASE_URL et VITE_LOGIN_PATH dans .env`);
        }
        throw new Error(data?.message || `Erreur serveur (${res.status})`);
      }

      if (!data?.token) {
        throw new Error("Reponse serveur invalide: token manquant");
      }

      localStorage.setItem("token", data.token);
      navigate("/experience");
    } catch (err) {
      if (err instanceof TypeError) {
        setError("Impossible de joindre le serveur. Verifiez votre connexion ou la configuration de l'API.");
      } else {
        setError(err.message);
      }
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
    setBeamY(Math.max(0, Math.min(rect.height, y)));
  }

  return (
    <div className="login-shell">
      <Authnavbar type="login" />

      <header className="login-title">
        <h1>Connexion</h1>
        <p>Accedez a votre espace</p>
      </header>

      <div ref={cardRef} className="login-card" onMouseMove={handleMouseMove}>
        {showPassword ? <BeamOverlay beamY={beamY} /> : null}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">E-mail</label>
            <div className="form-input-wrap">
              <input
                id="email"
                type="text"
                placeholder="Votre identifiant"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                required
                className="form-input"
              />
            </div>
          </div>

          <div ref={pwFieldRef} className="form-field">
            <label htmlFor="password">Mot de passe</label>
            <div className="form-input-wrap">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="off"
                required
                className="form-input form-input--password"
              />
              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Masquer" : "Afficher"}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="submit-button">
            {loading ? "Connexion..." : "Sign in"}
          </button>

          {error ? <p className="form-error">{error}</p> : null}
        </form>
      </div>
    </div>
  );
}
