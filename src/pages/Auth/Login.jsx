import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useNavigate } from "react-router";
import Authnavbar from "./Authnavbar";
import BeamOverlay from "./BeamOverlay";
import EyeIcon from "./EyeIcon";
import pharaonImg from "../../assets/image/pharaon.png";
import { buildApiEndpoints } from "../../utils/apiEndpoint";
import { postJsonWithFallback } from "../../utils/postJsonWithFallback";
import "../../styles/auth.css";

const LOGIN_ENDPOINTS = buildApiEndpoints([
  import.meta.env.VITE_LOGIN_PATH,
  "/api/auth/login",
  "/api/login",
]);

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [beamOrigin, setBeamOrigin] = useState({ x: 0, y: 0 });
  const [beamTarget, setBeamTarget] = useState(0);
  const [orbShift, setOrbShift] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const cardRef = useRef(null);
  const eyeRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const isExpired = payload.exp && Date.now() / 1000 > payload.exp;
        if (isExpired) {
          localStorage.removeItem("token");
          localStorage.removeItem("account");
          localStorage.removeItem("role");
          return;
        }
      } catch {
        // Token malformé → on le supprime
        localStorage.removeItem("token");
        localStorage.removeItem("account");
        localStorage.removeItem("role");
        return;
      }
      navigate("/experience", { replace: true });
    }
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
    setOrbShift(0);
  }, [showPassword]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      email: email.trim().toLowerCase(),
      password,
    };

    if (!payload.email || !payload.password) {
      setError("Veuillez renseigner l'email et le mot de passe.");
      setLoading(false);
      return;
    }

    try {
      const { response: res, data, attemptedEndpoints, allNotFound } = await postJsonWithFallback(LOGIN_ENDPOINTS, payload);

      if (allNotFound) {
        console.error("Login endpoints not found", attemptedEndpoints);
        setError("L'API de connexion n'a pas ete trouvee sur le serveur.");
        return;
      }

      if (!res.ok) {
        if (res.status === 400) {
          setError(data?.error || data?.message || "Requete invalide. Verifiez les champs saisis.");
          return;
        }

        if (res.status === 401) {
          setError(data?.error || data?.message || "Email ou mot de passe incorrect.");
          return;
        }

        if (res.status === 405) {
          setError(data?.error || data?.message || "Methode non autorisee sur l'endpoint de connexion.");
          return;
        }

        if (res.status >= 500) {
          setError(data?.error || data?.message || "Echec de connexion. Le serveur est temporairement indisponible.");
          return;
        }

        setError(data?.error || data?.message || "Echec de connexion. Veuillez reessayer.");
        return;
      }

      if (!data?.token) {
        setError("Echec de connexion. Token manquant dans la reponse.");
        return;
      }

      localStorage.setItem("token", data.token);
      if (data?.account) {
        localStorage.setItem("account", JSON.stringify(data.account));
        if (data.account.role) {
          localStorage.setItem("role", data.account.role);
        }
      }
      navigate("/experience");
    } catch (err) {
      console.error("Login request failed", err);
      if (err instanceof TypeError) {
        setError("Echec de connexion. Impossible de joindre le serveur.");
      } else {
        setError("Echec de connexion. Veuillez reessayer.");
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
    setBeamTarget(Math.max(0, Math.min(rect.height, y)));

    const x = e.clientX - rect.left;
    const centerX = rect.width * 0.5;
    const deltaX = x - centerX;
    setOrbShift(Math.max(-36, Math.min(36, deltaX * 0.12)));
  }

  return (
    <div className="login-shell">
      <Authnavbar type="login" />

      <header className="login-title">
        <h1>Connexion</h1>
        <p>Accedez a votre espace</p>
      </header>

      <div
        ref={cardRef}
        className="login-card login-card--ornate login-card--login"
        style={{ "--login-orb-shift": `${showPassword ? orbShift : 0}px` }}
        onMouseMove={handleMouseMove}
      >
        {showPassword ? <BeamOverlay originX={beamOrigin.x} originY={beamOrigin.y} targetY={beamTarget} /> : null}

        <div className="login-art" aria-hidden="true">
          <span className={`login-orb${showPassword ? " is-awake" : ""}`} />
          <img src={pharaonImg} alt="" className="login-pharaon" />
        </div>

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

          <div className="form-field">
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
                ref={eyeRef}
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
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          <div className="form-helper-links">
            <Link to="/auth/forgot-password" className="form-helper-link">
              Mot de passe oublié ?
            </Link>
          </div>

          {error ? <p className="form-error">{error}</p> : null}
        </form>
      </div>
    </div>
  );
}
