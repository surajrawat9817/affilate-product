const getColor = (value, maxValue) => {
  if (!maxValue) {
    return "rgba(255,255,255,0.04)";
  }

  const intensity = value / maxValue;
  return `rgba(249, 115, 22, ${0.08 + intensity * 0.7})`;
};

export function HeatmapGrid({ data }) {
  const maxValue = Math.max(
    ...data.flatMap((row) => row.hours.map((item) => item.clicks)),
    0,
  );

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[900px]">
        <div className="grid grid-cols-[90px_repeat(24,minmax(32px,1fr))] gap-2 text-xs text-slate-400">
          <div />
          {Array.from({ length: 24 }).map((_, hour) => (
            <div key={hour} className="text-center">
              {hour}
            </div>
          ))}

          {data.map((row) => (
            <div key={row.dayLabel} className="contents">
              <div className="flex items-center text-sm font-semibold text-white">
                {row.dayLabel}
              </div>
              {row.hours.map((hour) => (
                <div
                  key={`${row.dayLabel}-${hour.hour}`}
                  className="flex h-9 items-center justify-center rounded-lg border border-white/5 text-[11px] font-semibold text-white"
                  style={{ backgroundColor: getColor(hour.clicks, maxValue) }}
                  title={`${row.dayLabel} ${hour.hour}:00 - ${hour.clicks} clicks`}
                >
                  {hour.clicks}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
