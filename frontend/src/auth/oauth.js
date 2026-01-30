// src/auth/oauth.js
import { ENV } from "../lib/env";
import { pkceChallengeFromVerifier, randomString } from "./pkce";

const VERIFIER_KEY = "pharmacy.pkce.verifier";
const STATE_KEY = "pharmacy.pkce.state";

export async function buildAuthorizeUrl() {
  const verifier = randomString(64);
  const challenge = await pkceChallengeFromVerifier(verifier);
  const state = randomString(24);

  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);

  const url = new URL(`${ENV.AUTH_BASE}/oauth2/authorize`);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", ENV.OAUTH_CLIENT_ID);
  url.searchParams.set("scope", ENV.OAUTH_SCOPES);
  url.searchParams.set("redirect_uri", ENV.OAUTH_REDIRECT_URI);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("state", state);

  return url.toString();
}

export function validateState(returnedState) {
  const expected = sessionStorage.getItem(STATE_KEY);
  return expected && returnedState && expected === returnedState;
}

export function consumeVerifier() {
  const v = sessionStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
  return v;
}

export async function exchangeCodeForTokens(code) {
  const verifier = consumeVerifier();
  if (!verifier) throw new Error("Missing PKCE verifier");

  const body = new URLSearchParams();
  body.set("grant_type", "authorization_code");
  body.set("client_id", ENV.OAUTH_CLIENT_ID);
  body.set("redirect_uri", ENV.OAUTH_REDIRECT_URI);
  body.set("code", code);
  body.set("code_verifier", verifier);

  // Importante: si tu client sigue con CLIENT_SECRET_BASIC, aquí NO lo uses en SPA (browser).
  // Por eso, para SPA profesional: el cliente debe ser PUBLIC (sin secret) + PKCE.
  // Si aún tienes secret en el AS, igual el flujo authorization_code+PKCE funciona SIN mandarlo,
  // siempre que el servidor no exija auth del cliente para token.
  const resp = await fetch(`${ENV.AUTH_BASE}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    throw new Error(`Token exchange failed (${resp.status}): ${text}`);
  }

  return await resp.json(); // {access_token, refresh_token, expires_in, token_type, scope, id_token?}
}