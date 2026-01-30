// src/lib/auth.js
import { ENV } from "./env";

// Storage keys
const KEY_ACCESS = "pm_access_token";
const KEY_REFRESH = "pm_refresh_token";
const KEY_EXPIRES_AT = "pm_expires_at";
const KEY_ID_TOKEN = "pm_id_token";
const KEY_PKCE_VERIFIER = "pm_pkce_verifier";
const KEY_STATE = "pm_oauth_state";

// ----------------------
// Helpers PKCE
// ----------------------
function base64UrlEncode(bytes) {
  const str = btoa(String.fromCharCode(...new Uint8Array(bytes)));
  return str.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(digest);
}

function randomString(length = 64) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  const array = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(array, (x) => chars[x % chars.length]).join("");
}

// ----------------------
// Token storage
// ----------------------
export function getAccessToken() {
  return localStorage.getItem(KEY_ACCESS);
}

export function getIdToken() {
  return localStorage.getItem(KEY_ID_TOKEN);
}

export function getRefreshToken() {
  return localStorage.getItem(KEY_REFRESH);
}

export function isAuthenticated() {
  const token = getAccessToken();
  const exp = Number(localStorage.getItem(KEY_EXPIRES_AT) || "0");
  return !!token && Date.now() < exp;
}

/**
 * Limpia SOLO la sesión del frontend (tokens + PKCE temp).
 * ⚠️ No redirige.
 */
export function clearLocalSession() {
  localStorage.removeItem(KEY_ACCESS);
  localStorage.removeItem(KEY_REFRESH);
  localStorage.removeItem(KEY_EXPIRES_AT);
  localStorage.removeItem(KEY_ID_TOKEN);
  sessionStorage.removeItem(KEY_PKCE_VERIFIER);
  sessionStorage.removeItem(KEY_STATE);
}

/**
 * Logout local (frontend).
 */
export function logoutLocal(redirectToLogin = true) {
  clearLocalSession();
  if (redirectToLogin) window.location.assign("/login");
}

/**
 * Logout real (OIDC RP-Initiated Logout):
 * - usa id_token_hint (requisito típico en Spring Authorization Server)
 * - usa post_logout_redirect_uri (debe estar registrado en RegisteredClient)
 */
export function logout() {
  // ✅ Lee el id_token ANTES de limpiar storage
  const idToken = getIdToken();

  // Siempre limpia tokens locales primero (evita sesiones “fantasma” en UI)
  clearLocalSession();

  const postLogout =
    ENV.POST_LOGOUT_REDIRECT_URI || `${window.location.origin}/login`;

  // Si no hay id_token, hacemos fallback a logout local (evita 400)
  if (!idToken) {
    window.location.assign("/login");
    return;
  }

  const logoutEndpoint = ENV.OAUTH_LOGOUT || "/connect/logout";

  // ✅ Construimos la URL con id_token_hint + post_logout_redirect_uri
  const url = new URL(logoutEndpoint, window.location.origin);
  url.searchParams.set("id_token_hint", idToken);
  url.searchParams.set("post_logout_redirect_uri", postLogout);

  window.location.assign(url.toString());
}

// ----------------------
// OAuth2 Authorization Code + PKCE
// ----------------------
export async function startLogin() {
  const verifier = randomString(64);
  const challenge = base64UrlEncode(await sha256(verifier));
  const state = randomString(32);

  sessionStorage.setItem(KEY_PKCE_VERIFIER, verifier);
  sessionStorage.setItem(KEY_STATE, state);

  const redirectUri =
    ENV.OAUTH_REDIRECT_URI || `${window.location.origin}/login/callback`;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: ENV.OAUTH_CLIENT_ID,
    scope: ENV.OAUTH_SCOPES,
    redirect_uri: redirectUri,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
  });

  window.location.assign(`${ENV.OAUTH_AUTHORIZE}?${params.toString()}`);
}

export async function exchangeCodeForToken(code, returnedState) {
  const expectedState = sessionStorage.getItem(KEY_STATE);
  if (!expectedState || expectedState !== returnedState) {
    throw new Error("OAuth state inválido o no coincide.");
  }

  const verifier = sessionStorage.getItem(KEY_PKCE_VERIFIER);
  if (!verifier) throw new Error("PKCE verifier no encontrado.");

  const redirectUri =
    ENV.OAUTH_REDIRECT_URI || `${window.location.origin}/login/callback`;

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: ENV.OAUTH_CLIENT_ID,
    redirect_uri: redirectUri,
    code,
    code_verifier: verifier,
  });

  const res = await fetch(ENV.OAUTH_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Token exchange failed (${res.status}): ${text}`);
  }

  const json = await res.json();

  const expiresInSec = Number(json.expires_in || 300);
  const expiresAt = Date.now() + (expiresInSec - 10) * 1000;

  localStorage.setItem(KEY_ACCESS, json.access_token);
  if (json.refresh_token) localStorage.setItem(KEY_REFRESH, json.refresh_token);
  localStorage.setItem(KEY_EXPIRES_AT, String(expiresAt));

  // ✅ CRÍTICO: guardar id_token para logout OIDC real
  if (json.id_token) {
    localStorage.setItem(KEY_ID_TOKEN, json.id_token);
  } else {
    // si por alguna razón no viene id_token, al menos borramos el anterior
    localStorage.removeItem(KEY_ID_TOKEN);
  }

  sessionStorage.removeItem(KEY_PKCE_VERIFIER);
  sessionStorage.removeItem(KEY_STATE);

  return json;
}

// ----------------------
// Decode roles (UI only)
// ----------------------
export function decodeJwt(token) {
  try {
    const [, payload] = token.split(".");
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getRolesFromToken(token) {
  const payload = decodeJwt(token);
  if (!payload) return [];
  if (Array.isArray(payload.roles)) return payload.roles;
  if (Array.isArray(payload.authorities)) return payload.authorities;
  return [];
}

// ----------------------
// Usuario / roles desde el access_token (UI only)
// ----------------------
export function getJwtPayload() {
  const token = getAccessToken()
  if (!token) return null
  return decodeJwt(token)
}

export function getUsernameFromToken() {
  const p = getJwtPayload()
  // en Spring Authorization Server, normalmente "sub" = username
  return p?.preferred_username || p?.username || p?.sub || "usuario"
}

export function getRoles() {
  const token = getAccessToken()
  return getRolesFromToken(token || "")
}

export function getPrimaryRole() {
  const roles = getRoles().map(r => String(r).replace("ROLE_", "").toUpperCase())
  const order = ["ADMIN", "PHARMACIST", "SELLER", "VIEWER"]
  for (const r of order) if (roles.includes(r)) return r
  return roles[0] || "VIEWER"
}

// --- helpers UI: user & role ---
export function getCurrentUser() {
  const token = getAccessToken();
  const payload = token ? decodeJwt(token) : null;
  // Spring suele usar "sub" o "preferred_username". Ajusta si tu AS usa otro claim.
  return (
    payload?.preferred_username ||
    payload?.username ||
    payload?.sub ||
    "usuario"
  );
}

export function getCurrentRoles() {
  const token = getAccessToken();
  const payload = token ? decodeJwt(token) : null;

  const raw = payload?.roles ?? payload?.authorities ?? [];
  if (Array.isArray(raw)) {
    return raw.map(String).map((r) => (r.startsWith("ROLE_") ? r.slice(5) : r));
  }
  return [];
}