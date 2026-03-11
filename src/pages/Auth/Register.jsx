import { useState } from "react";
import Authnavbar from "./Authnavbar";
import EyeIcon from "./EyeIcon";
import "../../styles/auth.css";

export default function Register() {
	const [formData, setFormData] = useState({
		firstName: "",
		lastName: "",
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

	const handleSubmit = (event) => {
		event.preventDefault();
		setError("");
		setSuccess("");

		if (!formData.firstName || !formData.lastName || !formData.email || !formData.password || !formData.confirmPassword) {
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

		setSuccess("Compte cree avec succes.");
		setFormData({
			firstName: "",
			lastName: "",
			email: "",
			password: "",
			confirmPassword: "",
		});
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
						<label htmlFor="firstName">Prenom</label>
						<div className="form-input-wrap">
							<input
								id="firstName"
								name="firstName"
								type="text"
								placeholder="Votre prenom"
								value={formData.firstName}
								onChange={handleChange}
								autoComplete="given-name"
								required
								className="form-input"
							/>
						</div>
					</div>

					<div className="form-field">
						<label htmlFor="lastName">Nom</label>
						<div className="form-input-wrap">
							<input
								id="lastName"
								name="lastName"
								type="text"
								placeholder="Votre nom"
								value={formData.lastName}
								onChange={handleChange}
								autoComplete="family-name"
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
