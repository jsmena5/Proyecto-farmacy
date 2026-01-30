import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppShell({ children }) {
  return (
    <div className="h-screen bg-slate-50 overflow-hidden flex">
      <Sidebar />

      {/* ✅ ESTE main ocupa TODO el ancho restante y maneja el scroll */}
      <main className="flex-1 h-full overflow-y-auto">
        {/* ✅ SOLO el contenido va centrado */}
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-8">
          <Header />
          <div className="mt-6">{children}</div>
          <footer className="mt-10 text-xs text-slate-400">
            Actualmente: backend arriba con docker compose y frontend único como cliente.
          </footer>
        </div>
      </main>
    </div>
  );
}