import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { exchangeCodeForToken } from "../lib/auth";

export default function LoginCallback() {
  const nav = useNavigate();
  const [msg, setMsg] = useState("Procesando autenticación...");

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    (async () => {
      try {
        if (error) throw new Error(`OAuth error: ${error}`);
        if (!code || !state) throw new Error("Faltan parámetros code/state.");

        await exchangeCodeForToken(code, state);

        setMsg("Login OK. Redirigiendo...");
        nav("/dashboard", { replace: true });
      } catch (e) {
        setMsg(e?.message || "Error en login/callback");
      }
    })();
  }, [nav]);

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <div style={{ width: "min(520px, 100%)", padding: 24 }}>
        <h2>OAuth Callback</h2>
        <p style={{ opacity: 0.8 }}>{msg}</p>
      </div>
    </div>
  );
}