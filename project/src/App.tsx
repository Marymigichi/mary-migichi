import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { useRouter } from '@/lib/router';
import { HomePage } from '@/pages/HomePage';
import { ShopPage } from '@/pages/ShopPage';
import { PaintingDetailPage } from '@/pages/PaintingDetailPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { AuthPage } from '@/pages/AuthPage';
import { AccountPage } from '@/pages/AccountPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { TrackOrderPage } from '@/pages/TrackOrderPage';
import { SellerDashboardPage } from '@/pages/SellerDashboardPage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { AboutPage } from '@/pages/AboutPage';

function RouteRenderer() {
  const { route } = useRouter();

  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'shop':
      return <ShopPage categorySlug={route.category} searchQuery={route.search} />;
    case 'painting':
      return <PaintingDetailPage id={route.id} />;
    case 'cart':
      return <CartPage />;
    case 'checkout':
      return <CheckoutPage />;
    case 'auth':
      return <AuthPage mode={route.mode} />;
    case 'account':
      return <AccountPage />;
    case 'orders':
      return <OrdersPage />;
    case 'track':
      return <TrackOrderPage id={route.id} />;
    case 'seller':
      return <SellerDashboardPage />;
    case 'favorites':
      return <FavoritesPage />;
    case 'about':
      return <AboutPage />;
    default:
      return <HomePage />;
  }
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <CartProvider>
          <AnimatedBackground />
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">
              <RouteRenderer />
            </main>
            <Footer />
          </div>
          <CartDrawer />
        </CartProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
