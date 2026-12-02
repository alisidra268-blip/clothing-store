import { Route, Routes } from "react-router-dom";

import StoreLayout from "./layouts/store/StoreLayout";
import AdminLayout from "./layouts/admin/AdminLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import HomePage from "./pages/store/HomePage";
import CollectionPage from "./pages/store/CollectionPage";
import ProductPage from "./pages/store/ProductPage";
import CartPage from "./pages/store/CartPage";
import NotFoundPage from "./pages/store/NotFoundPage";

import LoginPage from "./pages/admin/LoginPage";
import OverviewPage from "./pages/admin/OverviewPage";
import ProductsPage from "./pages/admin/ProductsPage";
import OrdersPage from "./pages/admin/OrdersPage";
import SettingsPage from "./pages/admin/SettingsPage";

export default function App() {
  return (
    <Routes>
      {/* Storefront */}
      <Route element={<StoreLayout />}>
        <Route index element={<HomePage />} />
        <Route path="collection" element={<CollectionPage />} />
        <Route path="collection/:category" element={<CollectionPage />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin dashboard */}
      <Route path="admin/login" element={<LoginPage />} />
      <Route
        path="admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OverviewPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
