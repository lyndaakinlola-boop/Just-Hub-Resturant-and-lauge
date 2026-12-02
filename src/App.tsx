import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { CartProvider } from './context/CartContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { ToastProvider } from './context/ToastContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrderPage } from './pages/OrderPage';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
};

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SiteSettingsProvider>
          <CartProvider>
            <ScrollToTop />
            <div className="flex min-h-screen flex-col bg-[#F8F3EB] text-[#25201F]">
              <Navbar />
              <CartDrawer />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/menu" element={<MenuPage />} />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/order" element={<OrderPage />} />
                  <Route
                    path="/order-confirmation/:orderNumber"
                    element={<OrderConfirmationPage />}
                  />
                  <Route path="/contact" element={<ContactPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </CartProvider>
        </SiteSettingsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
