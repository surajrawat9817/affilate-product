import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export function TrendingSlideshow({ items = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [items.length]);

  if (items.length === 0) {
    return (
      <div className="card-surface flex min-h-[420px] items-center justify-center p-8 text-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">
            Spotlight
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold text-ink">
            Trending picks will appear here
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Add or mark products as trending to populate the homepage slideshow.
          </p>
        </div>
      </div>
    );
  }

  const activeItem = items[activeIndex];

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-stone-200 bg-slate-950 shadow-card">
      <div className="absolute inset-0">
        <img
          src={activeItem.image}
          alt={activeItem.imageAlt || activeItem.name}
          className="h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/25" />
      </div>

      <div className="relative flex min-h-[460px] flex-col justify-between p-6 sm:p-8 lg:p-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur">
              Trending now
            </span>
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-300">
              {activeItem.category?.name}
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight text-white md:text-5xl">
              {activeItem.name}
            </h1>
            <p className="mt-5 max-w-2xl text-base text-slate-200 md:text-lg">
              {activeItem.shortDescription}
            </p>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              className="rounded-full border border-white/20 bg-white/10 p-3 text-white backdrop-blur transition hover:bg-white/20"
              onClick={() =>
                setActiveIndex((current) => (current - 1 + items.length) % items.length)
              }
              aria-label="Previous trending item"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="rounded-full border border-white/20 bg-white/10 p-3 text-white backdrop-blur transition hover:bg-white/20"
              onClick={() => setActiveIndex((current) => (current + 1) % items.length)}
              aria-label="Next trending item"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_280px] lg:items-end">
          <div>
            <p className="max-w-2xl text-sm text-slate-300 md:text-base">
              {activeItem.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`/product/${activeItem.slug}`} className="btn-primary gap-2">
                View Product
                <ArrowRight size={18} />
              </Link>
              <a href="#catalog" className="btn-secondary border-white/20 bg-white/10 text-white">
                Browse Catalog
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
              Up next
            </p>
            <div className="mt-4 space-y-3">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
                    index === activeIndex
                      ? "bg-white text-slate-950"
                      : "bg-white/5 text-white hover:bg-white/15"
                  }`}
                  onClick={() => setActiveIndex(index)}
                >
                  <img
                    src={item.image}
                    alt={item.imageAlt || item.name}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p
                      className={`mt-1 truncate text-xs ${
                        index === activeIndex ? "text-slate-600" : "text-white/65"
                      }`}
                    >
                      {item.category?.name}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 sm:hidden">
          <button
            type="button"
            className="rounded-full border border-white/20 bg-white/10 p-3 text-white backdrop-blur transition hover:bg-white/20"
            onClick={() =>
              setActiveIndex((current) => (current - 1 + items.length) % items.length)
            }
            aria-label="Previous trending item"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="rounded-full border border-white/20 bg-white/10 p-3 text-white backdrop-blur transition hover:bg-white/20"
            onClick={() => setActiveIndex((current) => (current + 1) % items.length)}
            aria-label="Next trending item"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

