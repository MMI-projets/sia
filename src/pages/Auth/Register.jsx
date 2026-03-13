import { useNavigate } from "react-router";
import { useState } from "react";
import Authnavbar from "./Authnavbar";
import EyeIcon from "./EyeIcon";
import "../../styles/auth.css";


const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").trim();
const REGISTER_PATH = (import.meta.env.VITE_REGISTER_PATH || "/api/register").trim();

const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
const REGISTER_ENDPOINT = isLocal ? "/api/register" : (REGISTER_PATH.startsWith("http") ? REGISTER_PATH : `${API_BASE_URL}${REGISTER_PATH}`);
// ------------------------------

export default function Register() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "",
        surname: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!formData.name || !formData.surname || !formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
            setError("Veuillez remplir tous les champs.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Le mot de passe doit contenir au moins 8 caracteres.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Les mots de passe ne correspondent pas.");
            return;
        }

        try {
            const res = await fetch(REGISTER_ENDPOINT, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    name: formData.name,
                    surname: formData.surname,
                    username: formData.username,
                    email: formData.email,
                    password: formData.password,
                }),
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
                if (res.status === 409) {
                    setError("Cet email ou nom d'utilisateur est déjà utilisé.");
                    return;
                }

                if (res.status >= 500) {
                    setError("Erreur serveur. Veuillez réessayer plus tard.");
                    return;
                }

                setError(data?.message || "Erreur lors de l'inscription. Veuillez réessayer.");
                return;
            }

            setSuccess("Compte créé avec succès. Redirection...");
            setTimeout(() => {
                navigate("/auth/login", { replace: true });
            }, 1500);
        } catch (err) {
            console.error("Register request failed", err);
            setError("Impossible de joindre le serveur. Vérifiez votre connexion.");
        }
    };

    return (
        <div className="login-shell">
            <Authnavbar type="signup" />

            <header className="login-title">
                <h1>Inscription</h1>
                <p>Creez votre compte</p>
            </header>

            <div className="login-card">
                <form onSubmit={handleSubmit} noValidate className="login-form">
                    <div className="form-field">
                        <label htmlFor="name">Prénom</label>
                        <div className="form-input-wrap">
                            <input
                                id="name"
                                name="name"
                                type="text"
                                placeholder="Votre prénom"
                                value={formData.name}
                                onChange={handleChange}
                                autoComplete="given-name"
                                required
                                className="form-input"
                            />
                        </div>
                    </div>

                    <div className="form-field">
                        <label htmlFor="surname">Nom</label>
                        <div className="form-input-wrap">
                            <input
                                id="surname"
                                name="surname"
                                type="text"
                                placeholder="Votre nom"
                                value={formData.surname}
                                onChange={handleChange}
                                autoComplete="family-name"
                                required
                                className="form-input"
                            />
                        </div>
                    </div>

                    <div className="form-field">
                        <label htmlFor="username">Nom d'utilisateur</label>
                        <div className="form-input-wrap">
                            <input
                                id="username"
                                name="username"
                                type="text"
                                placeholder="Votre nom d'utilisateur"
                                value={formData.username}
                                onChange={handleChange}
                                autoComplete="username"
                                required
                                className="form-input"
                            />
                        </div>
                    </div>

                    <div className="form-field">
                        <label htmlFor="email">E-mail</label>
                        <div className="form-input-wrap">
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Votre e-mail"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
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
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Votre mot de passe"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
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

                    <div className="form-field">
                        <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
                        <div className="form-input-wrap">
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Confirmez votre mot de passe"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                                className="form-input form-input--password"
                            />
                            <button
                                type="button"
                                className="eye-button"
                                onClick={() => setShowConfirmPassword((prev) => !prev)}
                                aria-label={showConfirmPassword ? "Masquer" : "Afficher"}
                            >
                                <EyeIcon open={showConfirmPassword} />
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="submit-button">
                        S'inscrire
                    </button>

                    {error ? <p className="form-error">{error}</p> : null}
                    {success ? <p className="form-success">{success}</p> : null}
                </form>
            </div>
        </div>
    );
}