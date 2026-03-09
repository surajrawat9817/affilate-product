import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { AdminLayout } from "./components/layout/AdminLayout.jsx";
import { Loader } from "./components/common/Loader.jsx";
import { MainLayout } from "./components/layout/MainLayout.jsx";
import { ProtectedRoute } from "./components/admin/ProtectedRoute.jsx";

const HomePage = lazy(() =>
  import("./pages/HomePage.jsx").then((module) => ({ default: module.HomePage })),
);
const CategoryPage = lazy(() =>
  import("./pages/CategoryPage.jsx").then((module) => ({ default: module.CategoryPage })),
);
const ProductPage = lazy(() =>
  import("./pages/ProductPage.jsx").then((module) => ({ default: module.ProductPage })),
);
const AdminLoginPage = lazy(() =>
  import("./pages/AdminLoginPage.jsx").then((module) => ({
    default: module.AdminLoginPage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import("./pages/AdminDashboardPage.jsx").then((module) => ({
    default: module.AdminDashboardPage,
  })),
);
const AdminProductsPage = lazy(() =>
  import("./pages/AdminProductsPage.jsx").then((module) => ({
    default: module.AdminProductsPage,
  })),
);
const AdminAnalyticsPage = lazy(() =>
  import("./pages/AdminAnalyticsPage.jsx").then((module) => ({
    default: module.AdminAnalyticsPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage.jsx").then((module) => ({ default: module.NotFoundPage })),
);

export default function App() {
  return (
    <Suspense fallback={<Loader label="Loading page..." />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
