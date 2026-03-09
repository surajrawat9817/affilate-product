import {
  BarChart3,
  LayoutGrid,
  LogOut,
  Package,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth.js";

const navigation = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const { admin, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 md:grid-cols-[260px_1fr]">
        <aside className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <NavLink to="/admin/dashboard" className="font-display text-2xl font-bold text-white">
            Affi<span className="text-brand-300">Flow</span>
          </NavLink>
          <p className="mt-3 text-sm text-slate-300">
            Signed in as <span className="font-semibold text-white">{admin?.adminId}</span>
          </p>

          <nav className="mt-8 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-brand-500 text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <button
            type="button"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white"
            onClick={() => {
              logout();
              navigate("/admin/login");
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </aside>

        <section className="min-w-0 rounded-3xl border border-white/10 bg-slate-900/80 p-6 backdrop-blur">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
