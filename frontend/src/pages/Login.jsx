import { useState } from "react";
import { startLogin } from "../lib/auth";

export default function Login() {
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    setLoading(true);
    try {
      // ✅ Debe iniciar /oauth2/authorize (NO navegar a /oauth/login)
      await startLogin();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "linear-gradient(135deg, #0ea5e9, #1e3a8a)",
        padding: 24,
      }}
    >
      <div
        style={{
          width: "min(520px, 100%)",
          background: "white",
          borderRadius: 18,
          padding: 28,
          boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 24, fontWeight: 800 }}>Pharmacy Manager</div>
          <div style={{ opacity: 0.75, marginTop: 6 }}>
            Inicia sesión para acceder al sistema de farmacias.
          </div>
        </div>

        <div
          style={{
            border: "1px solid rgba(0,0,0,0.08)",
            borderRadius: 14,
            padding: 16,
            marginTop: 16,
            background: "rgba(15, 23, 42, 0.02)",
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Acceso seguro</div>
          <div style={{ fontSize: 14, opacity: 0.8, lineHeight: 1.4 }}>
            Te redirigiremos al servidor de autenticación. Al finalizar, cerrarás sesión y regresarás aquí con tu sesión inactiva.
          </div>
        </div>

        <button
          onClick={onLogin}
          disabled={loading}
          style={{
            marginTop: 18,
            width: "100%",
            height: 46,
            borderRadius: 12,
            border: "none",
            background: "#111827",
            color: "white",
            fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Redirigiendo..." : "Iniciar sesión"}
        </button>

        <div style={{ marginTop: 12, fontSize: 12, opacity: 0.7 }}>
          * En este entorno se usan diferentes usuarios de prueba (ej: <b>leninb/admin123</b>).
        </div>
      </div>
    </div>
  );
}