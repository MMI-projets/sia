import { useNavigate } from "react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Authnavbar from "./Authnavbar";
import AuthTextField from "../../components/auth/AuthTextField";
import AuthPasswordField from "../../components/auth/AuthPasswordField";
import pharaonImg from "../../assets/image/pharaon.png";
import { buildApiEndpoints } from "../../utils/apiEndpoint";
import { postJsonWithFallback } from "../../utils/postJsonWithFallback";
import "../../styles/auth.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";

const REGISTER_ENDPOINTS = buildApiEndpoints([
    import.meta.env.VITE_REGISTER_PATH,
    "/api/register",
]);

export default function Register() {
    const { t } = useTranslation();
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

        if (!firstName || !lastName || !username || !email || !password || !confirmPassword) {
            setError(t('auth.register.errors.empty_fields'));
            return;
        }

        if (password.length < 8) {
            setError(t('auth.register.errors.password_short'));
            return;
        }

        if (password !== confirmPassword) {
            setError(t('auth.register.errors.password_mismatch'));
            return;
        }

        const payload = {
            surname: lastName,
            name: firstName,
            username,
            email,
            password,
        };

        try {
            const { response: res, data, allNotFound } = await postJsonWithFallback(REGISTER_ENDPOINTS, payload);

            if (allNotFound) {
                setError(t('auth.register.errors.api_not_found'));
                return;
            }

            if (!res.ok) {
                if (res.status === 400) {
                    setError(data?.error || data?.message || t('auth.register.errors.invalid_request'));
                    return;
                }
                if (res.status === 409) {
                    setError(data?.error || data?.message || t('auth.register.errors.conflict'));
                    return;
                }
                if (res.status === 405) {
                    setError(data?.error || data?.message || t('auth.register.errors.method_not_allowed'));
                    return;
                }
                if (res.status >= 500) {
                    setError(data?.error || data?.message || t('auth.register.errors.server_error'));
                    return;
                }
                setError(data?.error || data?.message || t('auth.register.errors.default'));
                return;
            }

            setSuccess(data?.message || t('auth.register.success'));
            setTimeout(() => {
                navigate("/auth/login", { replace: true });
            }, 1500);
        } catch (err) {
            console.error("Register request failed", err);
            setError(t('auth.register.errors.connection_failed'));
        }
    };

    return (
        <>
            <SiteNavbar backgroundColor="transparent" />
            <div className="login-shell">
                <Authnavbar type="signup" />

                <header className="login-title">
                    <h1>{t('auth.register.title')}</h1>
                    <p>{t('auth.register.subtitle')}</p>
                </header>

                <div className="login-card login-card--ornate login-card--login">
                    <div className="login-art" aria-hidden="true">
                        <span className="login-orb" />
                        <img src={pharaonImg} alt="" className="login-pharaon" />
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="login-form">
                        <AuthTextField
                            id="name"
                            name="name"
                            label={t('auth.register.fields.name')}
                            type="text"
                            placeholder={t('auth.register.fields.name_placeholder')}
                            value={formData.name}
                            onChange={handleChange}
                            autoComplete="given-name"
                            required
                        />

                        <AuthTextField
                            id="surname"
                            name="surname"
                            label={t('auth.register.fields.surname')}
                            type="text"
                            placeholder={t('auth.register.fields.surname_placeholder')}
                            value={formData.surname}
                            onChange={handleChange}
                            autoComplete="family-name"
                            required
                        />

                        <AuthTextField
                            id="username"
                            name="username"
                            label={t('auth.register.fields.username')}
                            type="text"
                            placeholder={t('auth.register.fields.username_placeholder')}
                            value={formData.username}
                            onChange={handleChange}
                            autoComplete="username"
                            required
                        />

                        <AuthTextField
                            id="email"
                            name="email"
                            label={t('auth.register.fields.email')}
                            type="email"
                            placeholder={t('auth.register.fields.email_placeholder')}
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />

                        <AuthPasswordField
                            id="password"
                            name="password"
                            label={t('auth.register.fields.password')}
                            placeholder={t('auth.register.fields.password_placeholder')}
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                            showPassword={showPassword}
                            onTogglePassword={() => setShowPassword((prev) => !prev)}
                        />

                        <AuthPasswordField
                            id="confirmPassword"
                            name="confirmPassword"
                            label={t('auth.register.fields.confirm_password')}
                            placeholder={t('auth.register.fields.confirm_password_placeholder')}
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                            showPassword={showConfirmPassword}
                            onTogglePassword={() => setShowConfirmPassword((prev) => !prev)}
                        />

                        <button type="submit" className="submit-button">
                            {t('auth.register.submit')}
                        </button>

                        {error ? <p className="form-error">{error}</p> : null}
                        {success ? <p className="form-success">{success}</p> : null}
                    </form>
                </div>
            </div>
        </>
    );
}