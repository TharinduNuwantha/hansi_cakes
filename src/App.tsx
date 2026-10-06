import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Cakes from './pages/Cakes';
import CakeDetails from './pages/CakeDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Orders from './pages/Orders';
import Favorites from './pages/Favorites';
import About from './pages/About';
import Contact from './pages/Contact';
import CustomCake from './pages/CustomCake';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyAccount from './pages/VerifyAccount';

import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProducts from './pages/admin/AdminProducts';
import AdminProductBuilder from './pages/admin/AdminProductBuilder';
import AdminUsers from './pages/admin/AdminUsers';
import AdminSettings from './pages/admin/AdminSettings';

import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { OrderProvider } from './context/OrderContext';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { APIProvider } from '@vis.gl/react-google-maps';
import { GoogleOAuthProvider } from '@react-oauth/google';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAP_API || '';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'placeholder-client-id';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY} libraries={['places']}>
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <AuthProvider>
            <OrderProvider>
              <CartProvider>
                <FavoritesProvider>
                <Toaster 
                position="top-center"
                toastOptions={{
                  style: {
                    background: '#ffffff',
                    color: '#2d2d2d',
                    fontFamily: 'Inter, sans-serif',
                    borderRadius: '16px',
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)',
                    border: '1px solid #FFE4E6',
                  },
                  success: {
                    iconTheme: {
                      primary: '#10b981', // emerald-500 (positive green)
                      secondary: '#ffffff',
                    },
                  },
                }}
              />
              <Routes>
                {/* Admin Routes */}
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="products/build" element={<AdminProductBuilder />} />
                  <Route path="products/build/:id" element={<AdminProductBuilder />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>

                {/* Public Routes with standard Layout */}
                <Route path="/*" element={
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/cakes" element={<Cakes />} />
                      <Route path="/cakes/:slug" element={<CakeDetails />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/order-success/:orderId" element={<OrderSuccess />} />
                      <Route path="/orders" element={<Orders />} />
                      <Route path="/favorites" element={<Favorites />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/custom-cake" element={<CustomCake />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
                      <Route path="/verify" element={<VerifyAccount />} />
                    </Routes>
                  </Layout>
                } />
              </Routes>
              </FavoritesProvider>
            </CartProvider>
          </OrderProvider>
        </AuthProvider>
        </GoogleOAuthProvider>
      </APIProvider>
    </Router>
  );
}

export default App;

