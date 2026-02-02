import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div style={styles.page}>
      {/* Fondo decorativo */}
      <div style={styles.bgGlowA} />
      <div style={styles.bgGlowB} />

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.brand}>
          <div style={styles.logoMark}>PM</div>
          <div>
            <div style={styles.brandTitle}>Pharmacy Manager</div>
            <div style={styles.brandSubtitle}>Farmacia moderna • Atención • Control • Confianza</div>
          </div>
        </div>

        <nav style={styles.nav}>
          <a href="#servicios" style={styles.navLink}>Servicios</a>
          <a href="#beneficios" style={styles.navLink}>Beneficios</a>
          <a href="#contacto" style={styles.navLink}>Contacto</a>

          <Link to="/login" style={styles.loginBtn}>
            Login
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main style={styles.main}>
        <section style={styles.hero}>
          <div style={styles.heroLeft}>
            <div style={styles.pill}>Sistema web + microservicios • Seguro • Escalable</div>

            <h1 style={styles.h1}>
              Tu farmacia, más ordenada y rentable con una gestión clara y en tiempo real.
            </h1>

            <p style={styles.lead}>
              Un home genérico para presentar la plataforma: catálogo, inventario, clientes y ventas.
              Accede con OAuth2 + PKCE desde el botón de Login.
            </p>

            <div style={styles.ctaRow}>
              <Link to="/login" style={styles.primaryCta}>
                Entrar al sistema
              </Link>
              <a href="#servicios" style={styles.secondaryCta}>
                Ver funcionalidades
              </a>
            </div>

            <div style={styles.miniStats}>
              <div style={styles.statCard}>
                <div style={styles.statValue}>Catálogo</div>
                <div style={styles.statLabel}>Medicamentos • CRUD</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>Inventario</div>
                <div style={styles.statLabel}>Sucursales • Stock</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>Ventas</div>
                <div style={styles.statLabel}>POS • Totales</div>
              </div>
            </div>
          </div>

          <div style={styles.heroRight}>
            <div style={styles.previewCard}>
              <div style={styles.previewHeader}>
                <div>
                  <div style={styles.previewTitle}>Vista general</div>
                  <div style={styles.previewSub}>Panel ejecutivo (demo)</div>
                </div>
                <div style={styles.badges}>
                  <span style={styles.badge}>E2E</span>
                  <span style={styles.badge}>Docker</span>
                  <span style={styles.badge}>Vite + React</span>
                </div>
              </div>

              <div style={styles.previewGrid}>
                {[
                  { title: "Catálogo", desc: "Crear, listar, editar, eliminar." },
                  { title: "Inventario", desc: "Stock por medicamento y sucursal." },
                  { title: "Clientes", desc: "Registro + prescripciones asociadas." },
                  { title: "Ventas", desc: "Registrar ventas y consultar totales." },
                ].map((x) => (
                  <div key={x.title} style={styles.featureTile}>
                    <div style={styles.featureIcon} />
                    <div>
                      <div style={styles.featureTitle}>{x.title}</div>
                      <div style={styles.featureDesc}>{x.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={styles.previewFooter}>
                <div style={styles.note}>
                  Seguridad integrada: OAuth2 + PKCE, ideal para separar frontend y backend.
                </div>
                <Link to="/login" style={styles.smallBtn}>
                  Ir a Login →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Sección servicios */}
        <section id="servicios" style={styles.section}>
          <h2 style={styles.h2}>Funcionalidades principales</h2>
          <p style={styles.sectionLead}>
            Un home pensado para presentación institucional: claro, rápido y con enfoque en operación.
          </p>

          <div style={styles.cardsGrid}>
            {[
              {
                title: "Control de inventario",
                desc: "Stock por sucursal, alertas de mínimos y trazabilidad para decisiones rápidas.",
              },
              {
                title: "Ventas y POS",
                desc: "Registro de ventas, totales por período y base para analítica posterior.",
              },
              {
                title: "Clientes y prescripciones",
                desc: "Historial del cliente y relación con recetas/prescripciones según el modelo.",
              },
              {
                title: "Seguridad de acceso",
                desc: "Inicio de sesión seguro con redirección al servidor de autenticación.",
              },
              {
                title: "Arquitectura escalable",
                desc: "Listo para gateway, múltiples microservicios y políticas de acceso por token.",
              },
              {
                title: "Base para métricas",
                desc: "Sienta base para KPIs: rotación, quiebres de stock, ticket promedio y más.",
              },
            ].map((x) => (
              <div key={x.title} style={styles.infoCard}>
                <div style={styles.infoCardTop}>
                  <div style={styles.dot} />
                  <div style={styles.infoTitle}>{x.title}</div>
                </div>
                <div style={styles.infoDesc}>{x.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Beneficios */}
        <section id="beneficios" style={styles.section}>
          <div style={styles.split}>
            <div>
              <h2 style={styles.h2}>Beneficios para una farmacia</h2>
              <p style={styles.sectionLead}>
                Una portada que comunica valor: orden operativo, control y una experiencia moderna.
              </p>

              <ul style={styles.ul}>
                <li style={styles.li}>Menos errores por control de procesos y pantallas simples.</li>
                <li style={styles.li}>Mejor visibilidad del stock y reposición oportuna.</li>
                <li style={styles.li}>Base sólida para reportes y escalamiento a nuevas sedes.</li>
                <li style={styles.li}>Seguridad lista para ambientes reales con OIDC/OAuth2.</li>
              </ul>

              <div style={styles.ctaRow}>
                <Link to="/login" style={styles.primaryCta}>
                  Acceder ahora
                </Link>
                <a href="#contacto" style={styles.secondaryCta}>
                  Solicitar demo
                </a>
              </div>
            </div>

            <div style={styles.glassPanel}>
              <div style={styles.panelTitle}>Checklist rápido (home)</div>
              <div style={styles.panelItem}>
                <span style={styles.check} /> Header con Login a <b>/login</b>
              </div>
              <div style={styles.panelItem}>
                <span style={styles.check} /> Estilo azul con “glass cards”
              </div>
              <div style={styles.panelItem}>
                <span style={styles.check} /> Secciones: servicios, beneficios, contacto
              </div>
              <div style={styles.panelItem}>
                <span style={styles.check} /> CTA directo al flujo OAuth2 + PKCE
              </div>
            </div>
          </div>
        </section>

        {/* Contacto */}
        <section id="contacto" style={styles.section}>
          <div style={styles.footerCard}>
            <div>
              <h2 style={styles.h2}>Contacto</h2>
              <p style={styles.sectionLead}>
                Aquí puedes dejar un bloque genérico de contacto institucional (demo).
              </p>
              <div style={styles.contactRow}>
                <div style={styles.contactItem}>
                  <div style={styles.contactLabel}>Correo</div>
                  <div style={styles.contactValue}>contacto@pharmacymanager.local</div>
                </div>
                <div style={styles.contactItem}>
                  <div style={styles.contactLabel}>Teléfono</div>
                  <div style={styles.contactValue}>+593 00 000 0000</div>
                </div>
                <div style={styles.contactItem}>
                  <div style={styles.contactLabel}>Ciudad</div>
                  <div style={styles.contactValue}>Quito • Ecuador</div>
                </div>
              </div>
            </div>

            <div style={styles.footerCtas}>
              <Link to="/login" style={styles.primaryCta}>
                Login
              </Link>
              <a href="#servicios" style={styles.secondaryCta}>
                Volver a servicios
              </a>
            </div>
          </div>

          <div style={styles.copyright}>
            © {new Date().getFullYear()} Pharmacy Manager — Demo institucional
          </div>
        </section>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0ea5e9 0%, #1e3a8a 55%, #0b1220 100%)",
    color: "#0b1220",
    position: "relative",
    overflow: "hidden",
  },
  bgGlowA: {
    position: "absolute",
    width: 520,
    height: 520,
    borderRadius: 999,
    filter: "blur(60px)",
    opacity: 0.35,
    background: "radial-gradient(circle at 30% 30%, #7dd3fc, transparent 60%)",
    top: -140,
    left: -140,
    pointerEvents: "none",
  },
  bgGlowB: {
    position: "absolute",
    width: 680,
    height: 680,
    borderRadius: 999,
    filter: "blur(70px)",
    opacity: 0.28,
    background: "radial-gradient(circle at 60% 40%, #60a5fa, transparent 60%)",
    bottom: -220,
    right: -220,
    pointerEvents: "none",
  },
  header: {
    maxWidth: 1180,
    margin: "0 auto",
    padding: "18px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { display: "flex", gap: 12, alignItems: "center", color: "white" },
  logoMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    display: "grid",
    placeItems: "center",
    fontWeight: 900,
    letterSpacing: 0.5,
    background: "rgba(255,255,255,0.14)",
    border: "1px solid rgba(255,255,255,0.18)",
    boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
    backdropFilter: "blur(10px)",
  },
  brandTitle: { fontWeight: 900, fontSize: 16, lineHeight: 1.1 },
  brandSubtitle: { opacity: 0.85, fontSize: 12, marginTop: 2 },
  nav: { display: "flex", alignItems: "center", gap: 16 },
  navLink: {
    color: "rgba(255,255,255,0.88)",
    textDecoration: "none",
    fontSize: 13,
    fontWeight: 600,
  },
  loginBtn: {
    textDecoration: "none",
    color: "white",
    fontWeight: 800,
    fontSize: 13,
    padding: "10px 14px",
    borderRadius: 12,
    background: "rgba(17,24,39,0.72)",
    border: "1px solid rgba(255,255,255,0.14)",
    boxShadow: "0 10px 24px rgba(0,0,0,0.28)",
    backdropFilter: "blur(10px)",
  },
  main: { maxWidth: 1180, margin: "0 auto", padding: "0 20px 40px" },
  hero: {
    marginTop: 10,
    display: "grid",
    gridTemplateColumns: "1.2fr 1fr",
    gap: 22,
    alignItems: "center",
  },
  heroLeft: {
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.16)",
    borderRadius: 22,
    padding: 26,
    boxShadow: "0 22px 70px rgba(0,0,0,0.28)",
    backdropFilter: "blur(14px)",
    color: "white",
  },
  pill: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "8px 12px",
    borderRadius: 999,
    background: "rgba(255,255,255,0.14)",
    border: "1px solid rgba(255,255,255,0.18)",
    fontSize: 12,
    fontWeight: 700,
    opacity: 0.95,
  },
  h1: { margin: "14px 0 10px", fontSize: 36, lineHeight: 1.1, fontWeight: 950 },
  lead: { margin: 0, opacity: 0.9, lineHeight: 1.5, fontSize: 14.5, maxWidth: 560 },
  ctaRow: { display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" },
  primaryCta: {
    textDecoration: "none",
    background: "#111827",
    color: "white",
    padding: "12px 16px",
    borderRadius: 14,
    fontWeight: 800,
    boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
  },
  secondaryCta: {
    textDecoration: "none",
    background: "rgba(255,255,255,0.14)",
    color: "white",
    padding: "12px 16px",
    borderRadius: 14,
    fontWeight: 800,
    border: "1px solid rgba(255,255,255,0.18)",
    backdropFilter: "blur(10px)",
  },
  miniStats: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 18 },
  statCard: {
    padding: 12,
    borderRadius: 16,
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.16)",
  },
  statValue: { fontWeight: 900, fontSize: 14 },
  statLabel: { opacity: 0.88, fontSize: 12, marginTop: 4 },
  heroRight: { color: "white" },
  previewCard: {
    borderRadius: 22,
    background: "rgba(255,255,255,0.92)",
    color: "#0b1220",
    border: "1px solid rgba(0,0,0,0.06)",
    boxShadow: "0 24px 70px rgba(0,0,0,0.30)",
    overflow: "hidden",
  },
  previewHeader: {
    padding: 18,
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
    borderBottom: "1px solid rgba(0,0,0,0.06)",
  },
  previewTitle: { fontWeight: 950, fontSize: 16 },
  previewSub: { opacity: 0.75, fontSize: 12, marginTop: 3 },
  badges: { display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" },
  badge: {
    fontSize: 12,
    fontWeight: 800,
    padding: "6px 10px",
    borderRadius: 999,
    background: "rgba(30, 58, 138, 0.10)",
    border: "1px solid rgba(30, 58, 138, 0.14)",
  },
  previewGrid: {
    padding: 18,
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12,
  },
  featureTile: {
    display: "flex",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    border: "1px solid rgba(0,0,0,0.06)",
    background: "white",
  },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    background: "linear-gradient(135deg, rgba(14,165,233,0.22), rgba(30,58,138,0.22))",
    border: "1px solid rgba(14,165,233,0.18)",
  },
  featureTitle: { fontWeight: 900 },
  featureDesc: { opacity: 0.75, fontSize: 12, marginTop: 3, lineHeight: 1.35 },
  previewFooter: {
    padding: 18,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    borderTop: "1px solid rgba(0,0,0,0.06)",
    background: "rgba(15,23,42,0.02)",
  },
  note: { fontSize: 12, opacity: 0.75, lineHeight: 1.35 },
  smallBtn: {
    textDecoration: "none",
    fontWeight: 900,
    padding: "10px 12px",
    borderRadius: 12,
    background: "#111827",
    color: "white",
    whiteSpace: "nowrap",
  },
  section: { marginTop: 24 },
  h2: { margin: "0 0 8px", color: "white", fontSize: 22, fontWeight: 950 },
  sectionLead: { margin: 0, color: "rgba(255,255,255,0.86)", maxWidth: 760, lineHeight: 1.5 },
  cardsGrid: {
    marginTop: 14,
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 12,
  },
  infoCard: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid rgba(0,0,0,0.06)",
    borderRadius: 20,
    padding: 16,
    boxShadow: "0 18px 50px rgba(0,0,0,0.22)",
  },
  infoCardTop: { display: "flex", alignItems: "center", gap: 10 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    background: "linear-gradient(135deg, #0ea5e9, #1e3a8a)",
  },
  infoTitle: { fontWeight: 950 },
  infoDesc: { marginTop: 8, opacity: 0.75, lineHeight: 1.45, fontSize: 13 },
  split: {
    display: "grid",
    gridTemplateColumns: "1.3fr 1fr",
    gap: 14,
    alignItems: "start",
  },
  ul: {
    margin: "12px 0 0",
    paddingLeft: 18,
    color: "rgba(255,255,255,0.88)",
    lineHeight: 1.55,
  },
  li: { marginBottom: 8 },
  glassPanel: {
    borderRadius: 22,
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.16)",
    padding: 18,
    color: "white",
    boxShadow: "0 22px 70px rgba(0,0,0,0.22)",
    backdropFilter: "blur(14px)",
  },
  panelTitle: { fontWeight: 950, marginBottom: 10 },
  panelItem: { display: "flex", alignItems: "center", gap: 10, padding: "8px 0", opacity: 0.95 },
  check: {
    width: 18,
    height: 18,
    borderRadius: 8,
    background: "rgba(255,255,255,0.18)",
    border: "1px solid rgba(255,255,255,0.18)",
    display: "inline-block",
  },
  footerCard: {
    borderRadius: 22,
    background: "rgba(255,255,255,0.92)",
    border: "1px solid rgba(0,0,0,0.06)",
    padding: 18,
    boxShadow: "0 18px 50px rgba(0,0,0,0.22)",
    display: "grid",
    gridTemplateColumns: "1.2fr 0.8fr",
    gap: 12,
    alignItems: "start",
  },
  contactRow: {
    marginTop: 12,
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 10,
  },
  contactItem: {
    padding: 12,
    borderRadius: 16,
    background: "rgba(15,23,42,0.02)",
    border: "1px solid rgba(0,0,0,0.06)",
  },
  contactLabel: { fontSize: 12, opacity: 0.7, fontWeight: 800 },
  contactValue: { marginTop: 6, fontWeight: 900, fontSize: 13 },
  footerCtas: { display: "flex", flexDirection: "column", gap: 10, alignItems: "stretch" },
  copyright: {
    marginTop: 14,
    textAlign: "center",
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
  },
};