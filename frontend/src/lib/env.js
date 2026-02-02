// src/lib/env.js
export const ENV = {
  // API (Nginx -> api-gateway)
  API_BASE: import.meta.env.VITE_API_BASE || "/api",

  // OIDC/OAuth2 (Nginx -> oauth-server)
  OIDC_DISCOVERY: "/.well-known/openid-configuration",
  OAUTH_AUTHORIZE: "/oauth2/authorize",
  OAUTH_TOKEN: "/oauth2/token",
  OAUTH_LOGOUT: "/connect/logout",

  OAUTH_CLIENT_ID: import.meta.env.VITE_OAUTH_CLIENT_ID || "pharmacy-spa",
  OAUTH_SCOPES: import.meta.env.VITE_OAUTH_SCOPES || "openid profile",

  // dinámico por host/puerto actual
  OAUTH_REDIRECT_URI:
    import.meta.env.VITE_OAUTH_REDIRECT_URI || `${window.location.origin}/login/callback`,

  POST_LOGOUT_REDIRECT_URI:
    import.meta.env.VITE_POST_LOGOUT_REDIRECT_URI || `${window.location.origin}/login`,
};