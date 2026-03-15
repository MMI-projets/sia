const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").trim().replace(/\/$/, "");
const IS_DEV = import.meta.env.DEV;

function normalizeEndpoint(path) {
  const value = (path || "").trim();

  if (!value) {
    return "";
  }

  if (/^https?:\/\//i.test(value)) {
    if (IS_DEV && API_BASE_URL && value.startsWith(API_BASE_URL)) {
      const relativePath = value.slice(API_BASE_URL.length);
      return relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
    }

    return value;
  }

  if (value.startsWith("/")) {
    if (IS_DEV) {
      return value;
    }

    return API_BASE_URL ? `${API_BASE_URL}${value}` : value;
  }

  return API_BASE_URL ? `${API_BASE_URL}/${value}` : `/${value}`;
}

export function buildApiEndpoints(candidates = []) {
  return candidates
    .map(normalizeEndpoint)
    .filter(Boolean)
    .filter((endpoint, index, list) => list.indexOf(endpoint) === index);
}
