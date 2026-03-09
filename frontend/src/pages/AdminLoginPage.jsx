import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole } from "lucide-react";

import { Seo } from "../components/common/Seo.jsx";
import { useAuth } from "../hooks/useAuth.js";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuth();
  const [adminId, setAdminId] = useState("admin");
  const [password, setPassword] = useState("ChangeMe123!");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await login({ adminId, password });
      const targetPath = location.state?.from?.pathname || "/admin/dashboard";
      navigate(targetPath, { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to sign in with those credentials.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo
        title="Admin Login | AffiFlow"
        description="Authenticate into the AffiFlow admin dashboard."
        path="/admin/login"
      />

      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12">
        <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/5 p-8 text-white shadow-2xl backdrop-blur">
          <div className="inline-flex rounded-2xl bg-brand-500/20 p-3 text-brand-300">
            <LockKeyhole size={22} />
          </div>
          <h1 className="mt-6 font-display text-4xl font-bold">Admin portal</h1>
          <p className="mt-3 text-slate-300">
            Sign in to manage products, monitor affiliate clicks, and review category
            performance.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <label className="block space-y-2">
              <span className="text-sm font-semibold text-slate-300">Admin ID</span>
              <input
                type="text"
                value={adminId}
                onChange={(event) => setAdminId(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-slate-300">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
              />
            </label>

            {error ? (
              <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
