import { NavLink, Outlet } from "react-router-dom";

export function MainLayout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/80 backdrop-blur">
        <div className="section-shell flex h-20 items-center justify-between">
          <NavLink to="/" className="font-display text-2xl font-bold tracking-tight text-ink">
            Affi<span className="text-brand-500">Flow</span>
          </NavLink>

          <nav className="flex items-center gap-3">
            <NavLink
              to="/"
              className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:text-brand-700"
            >
              Browse
            </NavLink>
            <a
              href="/#spotlight"
              className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:text-brand-700"
            >
              Trending
            </a>
            <a
              href="/#catalog"
              className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:text-brand-700"
            >
              Catalog
            </a>
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 bg-white/80 py-10">
        <div className="section-shell flex flex-col gap-4 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>Curated product discovery across electronics, fashion, home, books, and beauty.</p>
          <a href="/#catalog" className="font-semibold text-brand-700">
            Browse catalog
          </a>
        </div>
      </footer>
    </div>
  );
}
