import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, CartProvider } from './context';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { PageLoader } from './components/ui/PageLoader';
import { Layout } from './components/layout/Layout';

const HomePage = React.lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const CollectionsPage = React.lazy(() => import('./pages/CollectionsPage').then(m => ({ default: m.CollectionsPage })));
const CollectionDetailPage = React.lazy(() => import('./pages/CollectionsPage').then(m => ({ default: m.CollectionDetailPage })));
const ProductPage = React.lazy(() => import('./pages/ProductPage').then(m => ({ default: m.ProductPage })));
const FabricsPage = React.lazy(() => import('./pages/FabricsPage').then(m => ({ default: m.FabricsPage })));
const PortfolioPage = React.lazy(() => import('./pages/PortfolioPage').then(m => ({ default: m.PortfolioPage })));
const AppointmentsPage = React.lazy(() => import('./pages/AppointmentsPage').then(m => ({ default: m.AppointmentsPage })));
const ContactPage = React.lazy(() => import('./pages/ContactPage').then(m => ({ default: m.ContactPage })));
const CartPage = React.lazy(() => import('./pages/CartPage').then(m => ({ default: m.CartPage })));
const MeasurementsPage = React.lazy(() => import('./pages/MeasurementsPage').then(m => ({ default: m.MeasurementsPage })));
const AboutPage = React.lazy(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));
const LoginPage = React.lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const BlogPage = React.lazy(() => import('./pages/BlogPage').then(m => ({ default: m.BlogPage })));
const BlogPostPage = React.lazy(() => import('./pages/BlogPostPage').then(m => ({ default: m.BlogPostPage })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const OrderTrackerPage = React.lazy(() => import('./pages/OrderTrackerPage').then(m => ({ default: m.OrderTrackerPage })));
const MeasurementGuidePage = React.lazy(() => import('./pages/MeasurementGuidePage').then(m => ({ default: m.MeasurementGuidePage })));

const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const DesignManagerPage = React.lazy(() => import('./pages/admin/DesignManagerPage').then(m => ({ default: m.DesignManagerPage })));
const DesignFormPage = React.lazy(() => import('./pages/admin/DesignFormPage').then(m => ({ default: m.DesignFormPage })));
const AdminAppointmentsPage = React.lazy(() => import('./pages/admin/AdminAppointmentsPage').then(m => ({ default: m.AdminAppointmentsPage })));
const AdminMessagesPage = React.lazy(() => import('./pages/admin/AdminMessagesPage').then(m => ({ default: m.AdminMessagesPage })));
const AdminCollectionsPage = React.lazy(() => import('./pages/admin/AdminCollectionsPage').then(m => ({ default: m.AdminCollectionsPage })));
const AdminClientsPage = React.lazy(() => import('./pages/admin/AdminClientsPage').then(m => ({ default: m.AdminClientsPage })));
const AdminHomepagePage = React.lazy(() => import('./pages/admin/AdminHomepagePage').then(m => ({ default: m.AdminHomepagePage })));
const AdminAnalyticsPage = React.lazy(() => import('./pages/admin/AdminAnalyticsPage').then(m => ({ default: m.AdminAnalyticsPage })));
const AdminSettingsPage = React.lazy(() => import('./pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));
const AdminBlogPage = React.lazy(() => import('./pages/admin/AdminBlogPage').then(m => ({ default: m.AdminBlogPage })));
const AdminTestimonialsPage = React.lazy(() => import('./pages/admin/AdminTestimonialsPage').then(m => ({ default: m.AdminTestimonialsPage })));
const AdminSeoPage = React.lazy(() => import('./pages/admin/AdminSeoPage').then(m => ({ default: m.AdminSeoPage })));
const AdminSecurityPage = React.lazy(() => import('./pages/admin/AdminSecurityPage').then(m => ({ default: m.AdminSecurityPage })));

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Auth routes - no layout */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/admin" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />
                <Route path="/admin/designs" element={<ProtectedRoute><DesignManagerPage /></ProtectedRoute>} />
                <Route path="/admin/designs/new" element={<ProtectedRoute><DesignFormPage /></ProtectedRoute>} />
                <Route path="/admin/designs/:id/edit" element={<ProtectedRoute><DesignFormPage /></ProtectedRoute>} />
                <Route path="/admin/appointments" element={<ProtectedRoute><AdminAppointmentsPage /></ProtectedRoute>} />
                <Route path="/admin/messages" element={<ProtectedRoute><AdminMessagesPage /></ProtectedRoute>} />
                <Route path="/admin/collections" element={<ProtectedRoute><AdminCollectionsPage /></ProtectedRoute>} />
                <Route path="/admin/clients" element={<ProtectedRoute><AdminClientsPage /></ProtectedRoute>} />
                <Route path="/admin/homepage" element={<ProtectedRoute><AdminHomepagePage /></ProtectedRoute>} />
                <Route path="/admin/analytics" element={<ProtectedRoute><AdminAnalyticsPage /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute><AdminSettingsPage /></ProtectedRoute>} />
                <Route path="/admin/blog" element={<ProtectedRoute><AdminBlogPage /></ProtectedRoute>} />
                <Route path="/admin/testimonials" element={<ProtectedRoute><AdminTestimonialsPage /></ProtectedRoute>} />
                <Route path="/admin/seo" element={<ProtectedRoute><AdminSeoPage /></ProtectedRoute>} />
                <Route path="/admin/security" element={<ProtectedRoute><AdminSecurityPage /></ProtectedRoute>} />

                {/* Main routes with layout */}
                <Route element={<Layout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/collections" element={<CollectionsPage />} />
                  <Route path="/collections/:slug" element={<CollectionDetailPage />} />
                  <Route path="/product/:slug" element={<ProductPage />} />
                  <Route path="/fabrics" element={<FabricsPage />} />
                  <Route path="/portfolio" element={<PortfolioPage />} />
                  <Route path="/appointments" element={<AppointmentsPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/measurements" element={<MeasurementsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/tailoring" element={<AboutPage />} />
                  <Route path="/journal" element={<BlogPage />} />
                  <Route path="/journal/:slug" element={<BlogPostPage />} />
                  <Route path="/track-order" element={<OrderTrackerPage />} />
                  <Route path="/measurement-guide" element={<MeasurementGuidePage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
