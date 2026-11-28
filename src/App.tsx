import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { CartProvider } from './context/CartContext.js';
import { Header } from './components/common/Header.js';
import { Footer } from './components/common/Footer.js';
import { GuestAuthModal } from './components/common/GuestAuthModal.js';
import { AIChatbot } from './components/chatbot/AIChatbot.js';
import { HomePage } from './pages/HomePage.js';
import { ShopPage } from './pages/ShopPage.js';
import { ProductDetailPage } from './pages/ProductDetailPage.js';
import { CategoriesPage } from './pages/CategoriesPage.js';
import { AboutPage } from './pages/AboutPage.js';
import { ContactPage } from './pages/ContactPage.js';
import { CartPage } from './pages/CartPage.js';
import { CheckoutPage } from './pages/CheckoutPage.js';
import { OrderSuccessPage } from './pages/OrderSuccessPage.js';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage.js';
import { AuthPages } from './pages/AuthPages.js';
import { AdminAuthPages } from './pages/AdminAuthPages.js';
import { AdminDashboardPage } from './pages/AdminDashboardPage.js';
import { Product, Category, Order } from './types.js';

function MainApp() {
  const { isAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [pageParams, setPageParams] = useState<any>({});
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [lastCompletedOrder, setLastCompletedOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCatalog = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
      ]);
      const [prodData, catData] = await Promise.all([prodRes.json(), catRes.json()]);

      if (prodData.success) setProducts(prodData.products || []);
      if (catData.success) setCategories(catData.categories || []);
    } catch (err) {
      console.warn('Error fetching catalog in MainApp:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const handleNavigate = (page: string, params: any = {}) => {
    setCurrentPage(page);
    setPageParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (id: string) => {
    setSelectedProductId(id);
    setCurrentPage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    setCurrentPage('shop');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8FA] text-[#29252A]">
      {/* Header (rendered on all pages) */}
      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onSearchSubmit={handleSearchSubmit}
      />

      {/* Main Page View Routing */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            products={products}
            categories={categories}
            onNavigate={handleNavigate}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentPage === 'shop' && (
          <ShopPage
            products={products}
            categories={categories}
            initialCategory={pageParams.categoryId}
            initialSearch={searchQuery}
            onSelectProduct={handleSelectProduct}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'product-detail' && selectedProductId && (
          <ProductDetailPage
            productId={selectedProductId}
            allProducts={products}
            onBack={() => handleNavigate('shop')}
            onSelectProduct={handleSelectProduct}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'categories' && (
          <CategoriesPage
            categories={categories}
            products={products}
            onSelectCategory={(catId) => handleNavigate('shop', { categoryId: catId })}
          />
        )}

        {currentPage === 'about' && <AboutPage />}

        {currentPage === 'contact' && <ContactPage />}

        {currentPage === 'cart' && <CartPage onNavigate={handleNavigate} />}

        {currentPage === 'checkout' && (
          <CheckoutPage
            onNavigate={handleNavigate}
            onOrderCompleted={(ord) => {
              setLastCompletedOrder(ord);
              setCurrentPage('order-success');
            }}
          />
        )}

        {currentPage === 'order-success' && lastCompletedOrder && (
          <OrderSuccessPage order={lastCompletedOrder} onNavigate={handleNavigate} />
        )}

        {currentPage === 'dashboard' && <CustomerDashboardPage onNavigate={handleNavigate} />}

        {/* Customer Auth views */}
        {currentPage === 'login' && <AuthPages view="login" onNavigate={handleNavigate} />}
        {currentPage === 'register' && <AuthPages view="register" onNavigate={handleNavigate} />}
        {currentPage === 'forgot-password' && (
          <AuthPages view="forgot-password" onNavigate={handleNavigate} />
        )}

        {/* Dedicated Admin Login */}
        {(currentPage === 'admin-login' || currentPage === 'admin-setup-first' || currentPage === 'admin-invite') && (
          <AdminAuthPages onNavigate={handleNavigate} />
        )}

        {/* Admin Dashboard */}
        {currentPage === 'admin' && (
          <AdminDashboardPage onNavigate={handleNavigate} onProductsUpdated={fetchCatalog} />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Guest Authentication Modal (Displays when guests attempt purchase) */}
      <GuestAuthModal
        onNavigateToLogin={() => handleNavigate('login')}
        onNavigateToRegister={() => handleNavigate('register')}
      />

      {/* Floating AI Shopping Assistant (Available on every page for guests & customers) */}
      <AIChatbot onNavigateToProduct={handleSelectProduct} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainApp />
      </CartProvider>
    </AuthProvider>
  );
}
