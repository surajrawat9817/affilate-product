import { Link } from "react-router-dom";

import { Seo } from "../components/common/Seo.jsx";

export function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page Not Found | AffiFlow"
        description="The requested page does not exist."
        path="/404"
      />

      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-lg rounded-[2rem] border border-stone-200 bg-white p-10 text-center shadow-card">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">
            404
          </p>
          <h1 className="mt-4 font-display text-5xl font-bold text-ink">Page not found</h1>
          <p className="mt-4 text-lg text-slate-600">
            The page you requested is missing or was moved.
          </p>
          <div className="mt-8">
            <Link to="/" className="btn-primary">
              Return to home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
