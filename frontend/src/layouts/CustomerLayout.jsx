import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import LocationModal from '../components/LocationModal';

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F7]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <LocationModal />
    </div>
  );
}
