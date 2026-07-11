import { Outlet } from "react-router-dom";
import PromoRibbon from "../components/layout/PromoRibbon";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import CartDrawer from "../components/cart/CartDrawer";

const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PromoRibbon />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
};

export default MainLayout;
