import { useEffect, useState } from "react";
import {
  Activity,
  Boxes,
  CalendarDays,
  MousePointerClick,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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

import { Loader } from "../components/common/Loader.jsx";
import { Seo } from "../components/common/Seo.jsx";
import { StatCard } from "../components/admin/StatCard.jsx";
import { analyticsService } from "../services/analyticsService.js";
import { formatCompactNumber, formatReadableNumber } from "../utils/formatters.js";

const chartColors = ["#f97316", "#14b8a6", "#fb7185", "#a855f7", "#3b82f6"];

const ChartPanel = ({ title, description, children }) => (
  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
    <div className="mb-6">
      <h2 className="font-display text-2xl font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
    {children}
  </div>
);

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    analyticsService
      .getDashboard()
      .then((response) => {
        if (!ignore) {
          setDashboard(response.data);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return <Loader label="Loading dashboard..." />;
  }

  if (!dashboard) {
    return <div className="text-slate-300">Unable to load dashboard metrics.</div>;
  }

  return (
    <>
      <Seo
        title="Admin Dashboard | AffiFlow"
        description="Overview of clicks, products, and category performance."
        path="/admin/dashboard"
      />

      <div>
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-300">
            Overview
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white">
            Affiliate analytics dashboard
          </h1>
          <p className="mt-3 max-w-3xl text-slate-400">
            Monitor click performance, identify top categories, and watch how click
            demand changes across the month.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total clicks"
            value={formatReadableNumber(dashboard.totalClicks)}
            hint="All recorded outbound affiliate redirects"
            icon={MousePointerClick}
          />
          <StatCard
            title="Today"
            value={formatReadableNumber(dashboard.clicksToday)}
            hint="Clicks recorded since midnight"
            icon={Activity}
          />
          <StatCard
            title="This month"
            value={formatReadableNumber(dashboard.clicksThisMonth)}
            hint="Month-to-date traffic"
            icon={CalendarDays}
          />
          <StatCard
            title="Products"
            value={formatReadableNumber(dashboard.totalProducts)}
            hint={`${dashboard.totalCategories} categories managed`}
            icon={Boxes}
          />
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <ChartPanel
            title="Daily click trend"
            description="Trailing 30-day outbound click activity."
          >
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboard.dailyClicks}>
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
          </ChartPanel>

          <ChartPanel
            title="Monthly click trend"
            description="12-month view of click volume growth."
          >
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboard.monthlyClicks}>
                  <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    stroke="#14b8a6"
                    fill="#14b8a6"
                    fillOpacity={0.25}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartPanel>

          <ChartPanel
            title="Top products"
            description="Top 10 products by outbound clicks."
          >
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.topProducts}>
                  <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                  <XAxis dataKey="productName" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="clicks" radius={[10, 10, 0, 0]}>
                    {dashboard.topProducts.map((item, index) => (
                      <Cell key={item._id || item.productId} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartPanel>

          <ChartPanel
            title="Category performance"
            description="Which categories drive the most outbound intent."
          >
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboard.categoryPerformance}
                    dataKey="clicks"
                    nameKey="categoryName"
                    innerRadius={70}
                    outerRadius={105}
                    paddingAngle={4}
                  >
                    {dashboard.categoryPerformance.map((item, index) => (
                      <Cell key={item.categoryName} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid gap-3">
              {dashboard.categoryPerformance.map((category) => (
                <div
                  key={category.categoryName}
                  className="flex items-center justify-between rounded-2xl border border-white/10 px-4 py-3 text-sm"
                >
                  <span className="text-slate-300">{category.categoryName}</span>
                  <span className="font-semibold text-white">
                    {formatCompactNumber(category.clicks)} clicks
                  </span>
                </div>
              ))}
            </div>
          </ChartPanel>
        </div>
      </div>
    </>
  );
}

