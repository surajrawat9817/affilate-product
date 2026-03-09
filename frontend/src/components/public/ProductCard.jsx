import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function ProductCard({ product }) {
  return (
    <article className="card-surface group overflow-hidden">
      <div className="aspect-[4/3] overflow-hidden bg-stone-100">
        <img
          src={product.image}
          alt={product.imageAlt || product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="space-y-4 p-6">
        <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
          {product.category?.name}
        </span>
        <div>
          <h3 className="font-display text-2xl font-semibold text-ink">{product.name}</h3>
          <p className="mt-3 text-base text-slate-600">{product.shortDescription}</p>
        </div>

        <Link to={`/product/${product.slug}`} className="btn-primary w-full gap-2">
          View Product
          <ArrowRight size={18} />
        </Link>
      </div>
    </article>
  );
}

