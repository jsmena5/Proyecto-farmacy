// src/lib/http.js
import axios from "axios";
import { getAccessToken, logoutLocal } from "./auth";

export function createHttp(baseURL) {
  const client = axios.create({
    baseURL,
    timeout: 12000,
    headers: { "Content-Type": "application/json" },
  });

  client.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err?.response?.status;

      // 401 = token inválido/ausente/expirado -> limpiar local y mandar a /login
      if (status === 401) {
        const path = window.location.pathname
        if (!path.startsWith("/login/callback")) {
          logoutLocal()
          if (!path.startsWith("/login")) window.location.assign("/login")
        }
      }

      // 403 = prohibido por rol -> NO cerrar sesión
      // aquí solo devolvemos error, y el UI puede mostrar “No autorizado”.

      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        err?.message ||
        "Error de red";

      return Promise.reject(new Error(msg));
    }
  );

  return client;
}