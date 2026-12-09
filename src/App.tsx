/**
 * Componente App
 * Roteamento e estrutura principal da aplicação
 */

import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AppProvider, useAppContext } from "@context/AppContext";
import { Header, Footer, NotificationContainer } from "@components/index";
import {
  Home,
  Products,
  ProductDetail,
  Cart,
  Checkout,
  Contact,
  NotFound,
  Privacy,
  Terms,
  Returns,
} from "@pages/index";
import "@styles/index.css";
import { Admin } from "@pages/Admin";
import { TrackOrder } from "@pages/TrackOrder";

const AppRoutes: React.FC = () => {
  const { notifications, removeNotification } = useAppContext();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />

      <main className="min-h-[calc(100vh-180px)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacidade" element={<Privacy />} />
          <Route path="/termos" element={<Terms />} />
          <Route path="/trocas" element={<Returns />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />

      <NotificationContainer
        notifications={notifications}
        onClose={removeNotification}
      />
    </>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<AppProvider><AppRoutes /></AppProvider>} />
      </Routes>
    </Router>
  );
};

export default App;

