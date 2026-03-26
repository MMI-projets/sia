export function clearAuthSession() {
  try {
    window.localStorage.removeItem("token");
    window.localStorage.removeItem("account");
    window.localStorage.removeItem("role");
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export function isStoredTokenValid() {
  const token = window.localStorage.getItem("token");
  if (!token) {
    return false;
  }

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const isExpired = payload.exp && Date.now() / 1000 > payload.exp;
    if (isExpired) {
      clearAuthSession();
      return false;
    }

    return true;
  } catch {
    clearAuthSession();
    return false;
  }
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

