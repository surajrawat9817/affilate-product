import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { HeatmapGrid } from "../components/admin/HeatmapGrid.jsx";
import { Loader } from "../components/common/Loader.jsx";
import { Seo } from "../components/common/Seo.jsx";
import { analyticsService } from "../services/analyticsService.js";
import { formatReadableNumber } from "../utils/formatters.js";

const pieColors = ["#f97316", "#14b8a6", "#3b82f6", "#f43f5e"];

export function AdminAnalyticsPage() {
  const [dashboard, setDashboard] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [productAnalytics, setProductAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadOverview = async () => {
      try {
        const response = await analyticsService.getDashboard();

        if (!ignore) {
          setDashboard(response.data);
          setSelectedProductId(response.data.topProducts[0]?._id || "");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadOverview();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadProductAnalytics = async () => {
      if (!selectedProductId) {
        setProductAnalytics(null);
        return;
      }

      setDetailLoading(true);

      try {
        const response = await analyticsService.getProductAnalytics(selectedProductId, 30);

        if (!ignore) {
          setProductAnalytics(response.data);
        }
      } finally {
        if (!ignore) {
          setDetailLoading(false);
        }
      }
    };

    loadProductAnalytics();

    return () => {
      ignore = true;
    };
  }, [selectedProductId]);

  if (loading) {
    return <Loader label="Loading analytics..." />;
  }

  if (!dashboard) {
    return <div className="text-slate-300">Unable to load analytics.</div>;
  }

  return (
    <>
      <Seo
        title="Analytics | AffiFlow"
        description="Detailed click analytics, category performance, and heatmap reporting."
        path="/admin/analytics"
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-300">
            Deep analytics
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white">
            Click behavior breakdown
          </h1>
          <p className="mt-3 max-w-3xl text-slate-400">
            Review hourly heatmaps, device splits, referrer mix, and product-specific click
            trends to optimize placement and partner strategy.
          </p>
        </div>

        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] xl:items-start">
          <div className="min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5">
            <h2 className="font-display text-2xl font-semibold text-white">Click heatmap</h2>
            <p className="mt-2 text-sm text-slate-400">
              Last 30 days by weekday and hour.
            </p>
            <div className="mt-6">
              <HeatmapGrid data={dashboard.heatmap} />
            </div>
          </div>

          <div className="min-w-0 rounded-3xl border border-white/10 bg-white/5 p-5">
            <h2 className="font-display text-2xl font-semibold text-white">Top products</h2>
            <div className="mt-5 space-y-3">
              {dashboard.topProducts.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  className={`w-full rounded-2xl border px-4 py-4 text-left transition ${
                    selectedProductId === item._id
                      ? "border-brand-400 bg-brand-500/10"
                      : "border-white/10 bg-slate-950/40 hover:border-white/20"
                  }`}
                  onClick={() => setSelectedProductId(item._id)}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-white">{item.productName}</p>
                      <p className="mt-1 text-sm text-slate-400">{item.categoryName}</p>
                    </div>
                    <p className="text-sm font-semibold text-brand-300">
                      {formatReadableNumber(item.clicks)} clicks
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] xl:items-start">
          <div className="min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5">
            <h2 className="font-display text-2xl font-semibold text-white">
              Product detail analytics
            </h2>
            {detailLoading || !productAnalytics ? (
              <Loader label="Loading product analytics..." />
            ) : (
              <>
                <div className="mt-5 grid gap-4 lg:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-sm uppercase tracking-[0.16em] text-slate-400">
                      Product
                    </p>
                    <p className="mt-3 font-display text-2xl font-semibold text-white">
                      {productAnalytics.product?.name}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-sm uppercase tracking-[0.16em] text-slate-400">
                      Total clicks
                    </p>
                    <p className="mt-3 font-display text-2xl font-semibold text-white">
                      {formatReadableNumber(productAnalytics.totalClicks)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-sm uppercase tracking-[0.16em] text-slate-400">
                      Category
                    </p>
                    <p className="mt-3 font-display text-2xl font-semibold text-white">
                      {productAnalytics.product?.category?.name}
                    </p>
                  </div>
                </div>

                <div className="mt-6 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={productAnalytics.dailyClicks}>
                      <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                      <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="clicks"
                        stroke="#f97316"
                        strokeWidth={3}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </div>

          <div className="grid min-w-0 gap-6">
            <div className="min-w-0 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5">
              <h2 className="font-display text-2xl font-semibold text-white">Device split</h2>
              {detailLoading || !productAnalytics ? (
                <Loader label="Loading devices..." />
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={productAnalytics.deviceBreakdown}
                        dataKey="clicks"
                        nameKey="deviceType"
                        innerRadius={55}
                        outerRadius={90}
                      >
                        {productAnalytics.deviceBreakdown.map((item, index) => (
                          <Cell
                            key={item.deviceType}
                            fill={pieColors[index % pieColors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="min-w-0 rounded-3xl border border-white/10 bg-white/5 p-5">
              <h2 className="font-display text-2xl font-semibold text-white">Top referrers</h2>
              <div className="mt-5 space-y-3">
                {(productAnalytics?.topReferrers || []).map((item) => (
                  <div
                    key={item.referrer}
                    className="flex items-center justify-between rounded-2xl border border-white/10 px-4 py-3"
                  >
                    <span className="max-w-[70%] truncate text-slate-300">
                      {item.referrer}
                    </span>
                    <span className="font-semibold text-white">
                      {formatReadableNumber(item.clicks)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-white/10 bg-white/5 p-5">
          <h2 className="font-display text-2xl font-semibold text-white">
            Category leaderboard
          </h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {dashboard.categoryPerformance.map((item) => (
              <div
                key={item.categoryName}
                className="rounded-2xl border border-white/10 bg-slate-950/40 p-4"
              >
                <p className="text-sm text-slate-400">{item.categoryName}</p>
                <p className="mt-3 font-display text-3xl font-semibold text-white">
                  {formatReadableNumber(item.clicks)}
                </p>
                <p className="mt-2 text-sm text-slate-500">{item.productCount} products</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
