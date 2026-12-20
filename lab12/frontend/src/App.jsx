import React from 'react';
import AddProductModal from './components/AddProductModal';
import ApiConnectivityPanel from './components/ApiConnectivityPanel';
import CartModal from './components/CartModal';
import CheckoutModal from './components/CheckoutModal';
import EditProductModal from './components/EditProductModal';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import LoginModal from './components/LoginModal';
import Navbar from './components/Navbar';
import NotificationBanner from './components/NotificationBanner';
import OrdersModal from './components/OrdersModal';
import ProductSection from './components/ProductSection';
import ReviewModal from './components/ReviewModal';
import ReviewSection from './components/ReviewSection';
import SignupModal from './components/SignupModal';
import StateOverviewBar from './components/StateOverviewBar';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import { ShopProvider } from './context/ShopContext';

export default function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <ShopProvider>
          <CartProvider>
            <div className="d-flex flex-column min-vh-100">
              <Navbar />
              <NotificationBanner />
              <HeroSection />
              <ApiConnectivityPanel />
              <StateOverviewBar />

              <main className="flex-grow-1">
                <ProductSection />
                <ReviewSection />
              </main>

              <Footer />

              {/* Declarative State-Driven Modal Components */}
              <LoginModal />
              <SignupModal />
              <CartModal />
              <CheckoutModal />
              <ReviewModal />
              <AddProductModal />
              <EditProductModal />
              <OrdersModal />
            </div>
          </CartProvider>
        </ShopProvider>
      </AuthProvider>
    </NotificationProvider>
  );
}
