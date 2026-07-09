/**
 * Source unique de vérité pour la session : lecture du token, décodage du
 * payload JWT et construction des en-têtes d'authentification.
 */

const TOKEN_KEYS = ["token", "access_token"];

export function clearAuthSession() {
  try {
    [...TOKEN_KEYS, "account", "role"].forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

/**
 * Lit le token brut, en tolérant les valeurs mal persistées : token sérialisé
 * en JSON (donc entouré de guillemets) ou déjà préfixé par "Bearer ".
 * Renvoie "" si aucun token exploitable n'est présent.
 */
export function getAuthToken() {
  let token = "";

  try {
    for (const key of TOKEN_KEYS) {
      token = String(window.localStorage.getItem(key) || "").trim();
      if (token) break;
    }
  } catch {
    return "";
  }

  if (!token) {
    return "";
  }

  const isQuoted =
    (token.startsWith('"') && token.endsWith('"')) ||
    (token.startsWith("'") && token.endsWith("'"));
  if (isQuoted) {
    token = token.slice(1, -1).trim();
  }

  if (token.toLowerCase().startsWith("bearer ")) {
    token = token.slice(7).trim();
  }

  return token;
}

/**
 * Décode le payload du JWT sans vérifier la signature. Renvoie null si le
 * token est absent ou illisible. Ne jamais s'en servir pour autoriser quoi que
 * ce soit côté serveur : c'est purement indicatif pour l'UI.
 */
export function readTokenPayload() {
  const token = getAuthToken();
  if (!token) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  try {
    return JSON.parse(atob(parts[1]));
  } catch {
    return null;
  }
}

/**
 * Vrai si un token présent est lisible et non expiré. Purge la session dès
 * qu'un token est illisible ou périmé, pour éviter d'appeler l'API avec.
 */
export function isStoredTokenValid() {
  if (!getAuthToken()) {
    return false;
  }

  const payload = readTokenPayload();
  if (!payload) {
    clearAuthSession();
    return false;
  }

  if (payload.exp && Date.now() / 1000 > payload.exp) {
    clearAuthSession();
    return false;
  }

  return true;
}

export function getStoredRole() {
  return readTokenPayload()?.role || "";
}

/**
 * Le token seulement s'il est encore utilisable, "" sinon. C'est ce qu'il faut
 * appeler avant un appel API : les appelants traitent "" comme « non connecté »
 * et redirigent vers /login plutôt que d'essuyer un 401.
 */
export function getValidAuthToken() {
  return isStoredTokenValid() ? getAuthToken() : "";
}

export function buildAuthHeaders(token = getValidAuthToken()) {
  if (!token) {
    return {};
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

export function saveAuthSession({ token, account }) {
  if (!token) {
    throw new Error("Token manquant.");
  }

  window.localStorage.setItem("token", token);

  if (account) {
    window.localStorage.setItem("account", JSON.stringify(account));
    if (account.role) {
      window.localStorage.setItem("role", account.role);
    }
  }
}

export function readStoredAccount() {
  try {
    const value = window.localStorage.getItem("account") || "{}";
    return JSON.parse(value);
  } catch {
    return {};
  }
}
