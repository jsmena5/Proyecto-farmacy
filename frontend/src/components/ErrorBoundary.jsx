// src/components/ErrorBoundary.jsx
import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error("UI crashed:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
          <div style={{ width: "min(720px, 100%)", background: "white", borderRadius: 14, padding: 20, border: "1px solid #e5e7eb" }}>
            <h2 style={{ margin: 0 }}>Se produjo un error en la interfaz</h2>
            <p style={{ opacity: 0.8 }}>
              Revisa la consola del navegador (F12 → Console). Este mensaje evita que la app quede en blanco.
            </p>
            <pre style={{ whiteSpace: "pre-wrap", background: "#0b1220", color: "white", padding: 12, borderRadius: 10, overflow: "auto" }}>
              {String(this.state.error?.message || this.state.error || "Unknown error")}
            </pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}