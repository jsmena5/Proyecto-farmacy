// src/auth/tokenStore.js
const KEY = "pharmacy.tokens.v1";

export function setTokens(tokens) {
  localStorage.setItem(KEY, JSON.stringify(tokens));
}

export function getTokens() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearTokens() {
  localStorage.removeItem(KEY);
}

export function getAccessToken() {
  return getTokens()?.access_token || null;
}

// opcional: útil para UI por roles
export function decodeJwt(token) {
  try {
    const [, payload] = token.split(".");
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch {
    return null;
  }
}