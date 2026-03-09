export function Loader({ label = "Loading..." }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <div className="flex items-center gap-3 text-slate-600">
        <span className="h-3 w-3 animate-pulse rounded-full bg-brand-500" />
        <span className="text-sm font-semibold">{label}</span>
      </div>
    </div>
  );
}

