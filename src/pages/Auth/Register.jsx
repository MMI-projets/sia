import { useNavigate } from "react-router";
import { useState } from "react";
import Authnavbar from "./Authnavbar";
import EyeIcon from "./EyeIcon";
import pharaonImg from "../../assets/image/pharaon.png";
import { buildApiEndpoints } from "../../utils/apiEndpoint";
import { postJsonWithFallback } from "../../utils/postJsonWithFallback";
import "../../styles/auth.css";

const REGISTER_ENDPOINTS = buildApiEndpoints([
    import.meta.env.VITE_REGISTER_PATH,
    "/api/register",
]);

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

        const firstName = formData.name.trim();
        const lastName = formData.surname.trim();
        const username = formData.username.trim();
        const email = formData.email.trim().toLowerCase();
        const password = formData.password;
        const confirmPassword = formData.confirmPassword;

        const payload = {
            surname: lastName,
            name: firstName,
            username,
            email,
            password,
        };

        if (!firstName || !lastName || !username || !email || !password || !confirmPassword) {
            setError("Veuillez remplir tous les champs.");
            return;
        }

        if (password.length < 8) {
            setError("Le mot de passe doit contenir au moins 8 caracteres.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Les mots de passe ne correspondent pas.");
            return;
        }

        try {
            const { response: res, data, attemptedEndpoints, allNotFound } = await postJsonWithFallback(REGISTER_ENDPOINTS, payload);

            if (allNotFound) {
                console.error("Register endpoints not found", attemptedEndpoints);
                setError("L'API d'inscription n'a pas ete trouvee sur le serveur.");
                return;
            }

            if (!res.ok) {
                if (res.status === 400) {
                    setError(data?.error || data?.message || "Requête invalide. Verifiez les champs saisis.");
                    return;
                }

                if (res.status === 409) {
                    setError(data?.error || data?.message || "Cet email ou nom d'utilisateur est déjà utilisé.");
                    return;
                }

                if (res.status === 405) {
                    setError(data?.error || data?.message || "Méthode non autorisée sur l'endpoint d'inscription.");
                    return;
                }

                if (res.status >= 500) {
                    setError(data?.error || data?.message || "Erreur serveur. Veuillez réessayer plus tard.");
                    return;
                }

                setError(data?.error || data?.message || "Erreur lors de l'inscription. Veuillez reessayer.");
                return;
            }

            setSuccess(data?.message || "Compte cree avec succes. Redirection...");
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

            <div className="login-card login-card--ornate login-card--login">
                <div className="login-art" aria-hidden="true">
                    <span className="login-orb" />
                    <img src={pharaonImg} alt="" className="login-pharaon" />
                </div>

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