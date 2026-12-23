import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LocationProvider } from './context/LocationContext';
import { WishlistProvider } from './context/WishlistContext';

import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import DeliveryLayout from './layouts/DeliveryLayout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/customer/HomePage';
import CategoriesPage from './pages/customer/CategoriesPage';
import ProductListingPage from './pages/customer/ProductListingPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderConfirmationPage from './pages/customer/OrderConfirmationPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import AccountPage from './pages/customer/AccountPage';
import {
  CustomerLoginPage,
  CustomerRegisterPage,
  RolePortalLoginPage,
} from './pages/customer/AuthPages';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminPartnersPage from './pages/admin/AdminPartnersPage';
import AdminCouponsPage from './pages/admin/AdminCouponsPage';
import AdminInventoryPage from './pages/admin/AdminInventoryPage';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

import DeliveryDashboardPage from './pages/delivery/DeliveryDashboardPage';
import DeliveryHistoryPage from './pages/delivery/DeliveryHistoryPage';
import DeliveryEarningsPage from './pages/delivery/DeliveryEarningsPage';
import DeliveryProfilePage from './pages/delivery/DeliveryProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LocationProvider>
          <CartProvider>
            <WishlistProvider>
              <Toaster
                position="top-center"
                toastOptions={{
                  duration: 2600,
                  style: {
                    background: '#111111',
                    color: '#FFFFFF',
                    borderRadius: '14px',
                    fontSize: '13px',
                    fontWeight: 600,
                  },
                  success: { iconTheme: { primary: '#F7D51D', secondary: '#111111' } },
                }}
              />

              <Routes>
                {/* Portal Logins */}
                <Route path="/admin/login" element={<RolePortalLoginPage role="admin" />} />
                <Route path="/delivery/login" element={<RolePortalLoginPage role="delivery_partner" />} />

                {/* Customer Application */}
                <Route element={<CustomerLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/category/:slug" element={<ProductListingPage />} />
                  <Route path="/products" element={<ProductListingPage />} />
                  <Route path="/search" element={<ProductListingPage isSearch />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/login" element={<CustomerLoginPage />} />
                  <Route path="/register" element={<CustomerRegisterPage />} />

                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute roles={['customer']}>
                        <CheckoutPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/order-confirmation/:id"
                    element={
                      <ProtectedRoute roles={['customer', 'admin']}>
                        <OrderConfirmationPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/track/:id"
                    element={
                      <ProtectedRoute roles={['customer', 'admin']}>
                        <OrderTrackingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/account/*"
                    element={
                      <ProtectedRoute roles={['customer']}>
                        <AccountPage />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                {/* Admin Console */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="customers" element={<AdminCustomersPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route path="delivery-partners" element={<AdminPartnersPage />} />
                  <Route path="coupons" element={<AdminCouponsPage />} />
                  <Route path="inventory" element={<AdminInventoryPage />} />
                  <Route path="payments" element={<AdminPaymentsPage />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                {/* Delivery Partner Panel */}
                <Route
                  path="/delivery"
                  element={
                    <ProtectedRoute roles={['delivery_partner']}>
                      <DeliveryLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DeliveryDashboardPage />} />
                  <Route path="history" element={<DeliveryHistoryPage />} />
                  <Route path="earnings" element={<DeliveryEarningsPage />} />
                  <Route path="profile" element={<DeliveryProfilePage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </WishlistProvider>
          </CartProvider>
        </LocationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
