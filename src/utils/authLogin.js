import { buildApiEndpoints } from "./apiEndpoint";
import { postJsonWithFallback } from "./postJsonWithFallback";
import { saveAuthSession } from "./authSession";

const LOGIN_ENDPOINTS = buildApiEndpoints([
  import.meta.env.VITE_LOGIN_PATH,
  "/api/auth/login",
  "/api/login",
]);

function normalizeLoginError(status, data) {
  if (status === 400) return data?.error || data?.message || "Requete invalide. Verifiez les champs saisis.";
  if (status === 401) return data?.error || data?.message || "Email ou mot de passe incorrect.";
  if (status === 405) return data?.error || data?.message || "Methode non autorisee sur l'endpoint de connexion.";
  if (status >= 500) return data?.error || data?.message || "Echec de connexion. Le serveur est temporairement indisponible.";
  return data?.error || data?.message || "Echec de connexion. Veuillez reessayer.";
}

export async function loginAndStoreSession({ email, password }) {
  const payload = {
	email: (email || "").trim().toLowerCase(),
	password: password || "",
  };

  if (!payload.email || !payload.password) {
	throw new Error("Veuillez renseigner l'email et le mot de passe.");
  }

  const { response, data, allNotFound } = await postJsonWithFallback(LOGIN_ENDPOINTS, payload);

  if (allNotFound) {
	throw new Error("L'API de connexion n'a pas ete trouvee sur le serveur.");
  }

  if (!response.ok) {
	throw new Error(normalizeLoginError(response.status, data));
  }

  if (!data?.token) {
	throw new Error("Echec de connexion. Token manquant dans la reponse.");
  }

  saveAuthSession({ token: data.token, account: data?.account });
  return data;
}

