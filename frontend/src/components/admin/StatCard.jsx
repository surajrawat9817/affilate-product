export function StatCard({ title, value, hint, icon: Icon }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">
            {title}
          </p>
          <p className="mt-4 font-display text-4xl font-bold text-white">{value}</p>
          {hint ? <p className="mt-2 text-sm text-slate-400">{hint}</p> : null}
        </div>
        {Icon ? (
          <div className="rounded-2xl bg-brand-500/20 p-3 text-brand-300">
            <Icon size={20} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

