import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Product, Category, Order, User, StockMovement, AdminActivityLog, WebsiteContent } from '../types.js';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Layers,
  Boxes,
  ShoppingBag,
  CreditCard,
  CheckCircle2,
  XCircle,
  Users,
  BarChart3,
  Tag,
  Star,
  Image as ImageIcon,
  Bot,
  ShieldCheck,
  History,
  Settings,
  LogOut,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle,
  X,
  Search,
  RefreshCw,
  User as UserIcon,
  ExternalLink,
  DollarSign,
  TrendingUp,
  Printer,
  Eye,
  KeyRound,
  ShieldAlert,
  ArrowUpDown,
  Lock,
  Globe,
  Sliders,
  Sparkles,
} from 'lucide-react';

interface AdminDashboardPageProps {
  onNavigate: (page: string, params?: any) => void;
  onProductsUpdated?: () => void;
}

type TabType =
  | 'overview'
  | 'products'
  | 'add-product'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'pending-payments'
  | 'completed-payments'
  | 'failed-payments'
  | 'customers'
  | 'reports'
  | 'discounts'
  | 'reviews'
  | 'banners'
  | 'chatbot'
  | 'admins'
  | 'activity-logs'
  | 'settings';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onNavigate,
  onProductsUpdated,
}) => {
  const { user, token, logout, changePassword, updateCurrentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [customersList, setCustomersList] = useState<any[]>([]);
  const [adminSlots, setAdminSlots] = useState<any>(null);
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [chatSessions, setChatSessions] = useState<any[]>([]);
  const [selectedChatSession, setSelectedChatSession] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [activityLogs, setActivityLogs] = useState<AdminActivityLog[]>([]);
  const [websiteContent, setWebsiteContent] = useState<WebsiteContent | null>(null);
  const [systemInfo, setSystemInfo] = useState<any>(null);

  // Search & Filter states
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');

  // Selected Items for Modals
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const [viewingCustomerOrders, setViewingCustomerOrders] = useState<{ customer: any; orders: Order[] } | null>(null);
  const [stockAdjustProduct, setStockAdjustProduct] = useState<Product | null>(null);
  const [stockAdjustQty, setStockAdjustQty] = useState('5');
  const [stockAdjustReason, setStockAdjustReason] = useState('Supplier restock');

  // Product Form State (Module 3: Add / Edit Product)
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('PinkTech');
  const [prodCategory, setProdCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDiscountPrice, setProdDiscountPrice] = useState('');
  const [prodStock, setProdStock] = useState('15');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImageUrls, setProdImageUrls] = useState<string[]>([
    'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
  ]);
  const [newImageUrlInput, setNewImageUrlInput] = useState('');
  const [imageLoadErrors, setImageLoadErrors] = useState<Record<string, boolean>>({});
  const [prodSpecs, setProdSpecs] = useState('Resolution: 4K UHD, Screen: 55 Inch, HDMI: 3x Ports, Sound: Dolby Atmos');
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodBestSeller, setProdBestSeller] = useState(false);

  // Category Form State
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImage, setCatImage] = useState('');

  // Admin 2 Internal Provisioning Form State
  const [admin2Name, setAdmin2Name] = useState('');
  const [admin2Email, setAdmin2Email] = useState('');
  const [admin2Phone, setAdmin2Phone] = useState('');
  const [admin2Password, setAdmin2Password] = useState('');
  const [admin2ConfirmPassword, setAdmin2ConfirmPassword] = useState('');
  const [provisioningLoading, setProvisioningLoading] = useState(false);

  // Admin Password Change Form State
  const [currentAdminPassword, setCurrentAdminPassword] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);

  // Website CMS State
  const [cmsHeroHeadline, setCmsHeroHeadline] = useState('');
  const [cmsHeroSubtitle, setCmsHeroSubtitle] = useState('');
  const [cmsHeroImageUrl, setCmsHeroImageUrl] = useState('');
  const [cmsPromoTitle, setCmsPromoTitle] = useState('');
  const [cmsPromoSubtitle, setCmsPromoSubtitle] = useState('');
  const [cmsPromoImageUrl, setCmsPromoImageUrl] = useState('');
  const [cmsAboutText, setCmsAboutText] = useState('');
  const [cmsContactAddress, setCmsContactAddress] = useState('');
  const [cmsContactPhone, setCmsContactPhone] = useState('');
  const [cmsContactEmail, setCmsContactEmail] = useState('');
  const [cmsSaving, setCmsSaving] = useState(false);

  // Discount Form State
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [newDiscountCode, setNewDiscountCode] = useState('');
  const [newDiscountPercent, setNewDiscountPercent] = useState('10');
  const [newDiscountMin, setNewDiscountMin] = useState('100');

  // Feedback Notification Banner
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showFeedback = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedbackMsg({ text, type });
    setTimeout(() => setFeedbackMsg(null), 4500);
  };

  // Fetch comprehensive admin data
  const fetchDashboardData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [
        dashRes,
        prodRes,
        catRes,
        ordRes,
        payRes,
        custRes,
        admRes,
        discRes,
        revRes,
        cmsRes,
        chatRes,
        stockRes,
        logsRes,
        sysRes,
      ] = await Promise.all([
        fetch('/api/admin/dashboard', { headers }),
        fetch('/api/products'),
        fetch('/api/categories'),
        fetch('/api/orders', { headers }),
        fetch('/api/payments', { headers }),
        fetch('/api/admin/customers', { headers }),
        fetch('/api/admin/admins', { headers }),
        fetch('/api/admin/discounts', { headers }),
        fetch('/api/admin/reviews', { headers }),
        fetch('/api/admin/website-content', { headers }),
        fetch('/api/chatbot/sessions', { headers }),
        fetch('/api/admin/stock-movements', { headers }),
        fetch('/api/admin/activity-logs', { headers }),
        fetch('/api/admin/system', { headers }),
      ]);

      const [
        dashData,
        prodData,
        catData,
        ordData,
        payData,
        custData,
        admData,
        discData,
        revData,
        cmsData,
        chatData,
        stockData,
        logsData,
        sysData,
      ] = await Promise.all([
        dashRes.json(),
        prodRes.json(),
        catRes.json(),
        ordRes.json(),
        payRes.json(),
        custRes.json(),
        admRes.json(),
        discRes.json(),
        revRes.json(),
        cmsRes.json(),
        chatRes.json(),
        stockRes.json(),
        logsRes.json(),
        sysRes.json(),
      ]);

      if (dashData.success) setStats(dashData.stats);
      if (prodData.success) {
        setProducts(prodData.products || []);
        if (!prodCategory && prodData.products?.length > 0) {
          setProdCategory(prodData.products[0].categoryId);
        }
      }
      if (catData.success) {
        setCategories(catData.categories || []);
        if (!prodCategory && catData.categories?.length > 0) {
          setProdCategory(catData.categories[0].id);
        }
      }
      if (ordData.success) setOrders(ordData.orders || []);
      if (payData.success) setPayments(payData.payments || []);
      if (custData.success) setCustomersList(custData.customers || []);
      if (admData.success) setAdminSlots(admData);
      if (discData.success) setDiscounts(discData.discounts || []);
      if (revData.success) setReviews(revData.reviews || []);
      if (stockData.success) setStockMovements(stockData.movements || []);
      if (logsData.success) setActivityLogs(logsData.logs || []);
      if (chatData.success) setChatSessions(chatData.sessions || []);
      if (sysData.success) setSystemInfo(sysData);

      if (cmsData.success && cmsData.content) {
        setWebsiteContent(cmsData.content);
        setCmsHeroHeadline(cmsData.content.heroHeadline || '');
        setCmsHeroSubtitle(cmsData.content.heroSubtitle || '');
        setCmsHeroImageUrl(cmsData.content.heroImageUrl || '');
        setCmsPromoTitle(cmsData.content.promoTitle || '');
        setCmsPromoSubtitle(cmsData.content.promoSubtitle || '');
        setCmsPromoImageUrl(cmsData.content.promoImageUrl || '');
        setCmsAboutText(cmsData.content.aboutText || '');
        setCmsContactAddress(cmsData.content.contactAddress || '');
        setCmsContactPhone(cmsData.content.contactPhone || '');
        setCmsContactEmail(cmsData.content.contactEmail || '');
      }
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
      showFeedback('Failed to sync management records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  // Image URL validation helper (Strict URL Security)
  const validateImageUrl = (url: string): { valid: boolean; reason?: string } => {
    if (!url || typeof url !== 'string') return { valid: false, reason: 'URL cannot be empty' };
    const clean = url.trim();
    if (clean.startsWith('javascript:') || clean.startsWith('data:') || clean.startsWith('vbscript:')) {
      return { valid: false, reason: 'Unsafe URL scheme rejected' };
    }
    if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('/src/')) {
      return { valid: false, reason: 'URL must start with http://, https://, or /src/' };
    }
    return { valid: true };
  };

  const handleAddImageUrl = () => {
    const check = validateImageUrl(newImageUrlInput);
    if (!check.valid) {
      showFeedback(check.reason || 'Invalid image URL format', 'error');
      return;
    }
    setProdImageUrls([...prodImageUrls, newImageUrlInput.trim()]);
    setNewImageUrlInput('');
    showFeedback('Image URL added to product gallery');
  };

  const handleRemoveImageUrl = (index: number) => {
    if (prodImageUrls.length <= 1) {
      showFeedback('A product must have at least one image URL', 'error');
      return;
    }
    setProdImageUrls(prodImageUrls.filter((_, i) => i !== index));
  };

  const handleImageError = (url: string) => {
    setImageLoadErrors((prev) => ({ ...prev, [url]: true }));
  };

  // Reset Product Form
  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdBrand('PinkTech');
    setProdCategory(categories[0]?.id || '');
    setProdPrice('');
    setProdDiscountPrice('');
    setProdStock('15');
    setProdDesc('');
    setProdImageUrls([
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
    ]);
    setProdSpecs('Resolution: 4K UHD, Screen: 55 Inch, HDMI: 3x Ports, Sound: Dolby Atmos');
    setProdFeatured(false);
    setProdBestSeller(false);
    setImageLoadErrors({});
  };

  const handleOpenEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdBrand(p.brand);
    setProdCategory(p.categoryId);
    setProdPrice(p.price.toString());
    setProdDiscountPrice(p.discountPrice ? p.discountPrice.toString() : '');
    setProdStock(p.stockQuantity.toString());
    setProdDesc(p.description);
    setProdImageUrls(p.images.length > 0 ? p.images : ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80']);
    setProdSpecs(
      Object.entries(p.specifications || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ')
    );
    setProdFeatured(p.isFeatured);
    setProdBestSeller(p.isBestSeller);
    setActiveTab('add-product');
  };

  // Save Product (Create or Update)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodCategory) {
      showFeedback('Product name, price, and category are required', 'error');
      return;
    }

    if (prodImageUrls.length === 0) {
      showFeedback('Please provide at least one product image URL', 'error');
      return;
    }

    // Validate all URLs
    for (const url of prodImageUrls) {
      const check = validateImageUrl(url);
      if (!check.valid) {
        showFeedback(`Invalid image URL: ${url} (${check.reason})`, 'error');
        return;
      }
    }

    const catObj = categories.find((c) => c.id === prodCategory);

    // Parse specifications
    const specsMap: Record<string, string> = {};
    prodSpecs.split(',').forEach((pair) => {
      const parts = pair.split(':');
      if (parts.length >= 2) {
        specsMap[parts[0].trim()] = parts.slice(1).join(':').trim();
      }
    });

    const body = {
      name: prodName.trim(),
      brand: prodBrand.trim(),
      categoryId: prodCategory,
      categoryName: catObj?.name || 'Electronics',
      price: parseFloat(prodPrice),
      discountPrice: prodDiscountPrice ? parseFloat(prodDiscountPrice) : undefined,
      stockQuantity: parseInt(prodStock || '0', 10),
      description: prodDesc.trim(),
      images: prodImageUrls,
      specifications: specsMap,
      isFeatured: prodFeatured,
      isBestSeller: prodBestSeller,
    };

    try {
      const url = editingProductId ? `/api/products/${editingProductId}` : '/api/products';
      const method = editingProductId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);

      showFeedback(editingProductId ? 'Product details updated successfully' : 'New electronics product published to catalog');
      resetProductForm();
      setActiveTab('products');
      fetchDashboardData();
      if (onProductsUpdated) onProductsUpdated();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      showFeedback('Product removed from catalog');
      fetchDashboardData();
      if (onProductsUpdated) onProductsUpdated();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    }
  };

  // Inventory Direct Stock Adjustment
  const handleConfirmStockAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockAdjustProduct) return;
    try {
      const res = await fetch('/api/admin/inventory/adjust', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: stockAdjustProduct.id,
          quantityChange: parseInt(stockAdjustQty, 10),
          reason: stockAdjustReason,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      showFeedback(data.message);
      setStockAdjustProduct(null);
      fetchDashboardData();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    }
  };

  // Order Status Update (Module 6: Orders - 8 statuses)
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string, paymentStatus?: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderStatus: newStatus, paymentStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      showFeedback(`Order status updated to "${newStatus.replace('_', ' ').toUpperCase()}"`);
      fetchDashboardData();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    }
  };

  // Paystack Gateway Verification (Module 7: Pending Payments)
  const handleVerifyGatewayPayment = async (reference: string) => {
    try {
      const res = await fetch(`/api/admin/payments/${reference}/verify-gateway`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      showFeedback(`Payment reference ${reference} verified successfully via Paystack gateway!`);
      fetchDashboardData();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    }
  };

  // Refund Payment (Module 8: Completed Payments)
  const handleRefundPayment = async (reference: string) => {
    const reason = prompt('Please enter reason for refunding this payment:');
    if (!reason) return;
    try {
      const res = await fetch(`/api/admin/payments/${reference}/refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      showFeedback(`Payment reference ${reference} has been marked as refunded.`);
      fetchDashboardData();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    }
  };

  // Customer Suspension Toggle (Module 10: Customers)
  const handleToggleCustomerSuspension = async (customerId: string, currentStatus: boolean, customerName: string) => {
    const actionWord = currentStatus ? 'reactivate' : 'suspend';
    if (!confirm(`Are you sure you want to ${actionWord} account for "${customerName}"?`)) return;

    try {
      const res = await fetch(`/api/admin/customers/${customerId}/suspend`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isSuspended: !currentStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      showFeedback(data.message);
      fetchDashboardData();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    }
  };

  // View Customer Orders Modal
  const handleViewCustomerOrders = async (cust: any) => {
    try {
      const res = await fetch(`/api/admin/customers/${cust.id}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setViewingCustomerOrders({
        customer: cust,
        orders: data.success ? data.orders : [],
      });
    } catch (err) {
      showFeedback('Could not fetch customer order history', 'error');
    }
  };

  // Provision Administrator 2 (Module 16: Admin Management)
  const handleProvisionSecondAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admin2Name || !admin2Email || !admin2Phone || !admin2Password) {
      showFeedback('All fields are required to provision Administrator 2', 'error');
      return;
    }
    if (admin2Password !== admin2ConfirmPassword) {
      showFeedback('Passwords do not match', 'error');
      return;
    }
    if (admin2Password.length < 6) {
      showFeedback('Password must be at least 6 characters', 'error');
      return;
    }

    setProvisioningLoading(true);
    try {
      const res = await fetch('/api/admin/provision-second-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: admin2Name,
          email: admin2Email,
          phone: admin2Phone,
          password: admin2Password,
          confirmPassword: admin2ConfirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);

      showFeedback('Administrator 2 provisioned successfully. Maximum capacity (2/2) reached.');
      setAdmin2Name('');
      setAdmin2Email('');
      setAdmin2Phone('');
      setAdmin2Password('');
      setAdmin2ConfirmPassword('');
      fetchDashboardData();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    } finally {
      setProvisioningLoading(false);
    }
  };

  // Update Admin Password (inside dashboard)
  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminPassword || newAdminPassword.length < 6) {
      showFeedback('New password must be at least 6 characters long', 'error');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      showFeedback('New passwords do not match', 'error');
      return;
    }

    setChangePasswordLoading(true);
    try {
      const res = await changePassword(currentAdminPassword, newAdminPassword, confirmAdminPassword);
      if (!res.success) throw new Error(res.message);
      showFeedback('Administrator password updated successfully.');
      setCurrentAdminPassword('');
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      if (user) updateCurrentUser({ mustChangePassword: false });
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    } finally {
      setChangePasswordLoading(false);
    }
  };

  // Save Website Banners & CMS (Module 14: Website Banners)
  const handleSaveWebsiteCMS = async (e: React.FormEvent) => {
    e.preventDefault();
    setCmsSaving(true);
    try {
      const res = await fetch('/api/admin/website-content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          heroHeadline: cmsHeroHeadline,
          heroSubtitle: cmsHeroSubtitle,
          heroImageUrl: cmsHeroImageUrl,
          promoTitle: cmsPromoTitle,
          promoSubtitle: cmsPromoSubtitle,
          promoImageUrl: cmsPromoImageUrl,
          aboutText: cmsAboutText,
          contactAddress: cmsContactAddress,
          contactPhone: cmsContactPhone,
          contactEmail: cmsContactEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      showFeedback('Homepage banners and website content updated successfully. Live on public storefront!');
      setWebsiteContent(data.content);
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    } finally {
      setCmsSaving(false);
    }
  };

  // Switch Database Provider (Module 18: Settings)
  const handleSwitchDB = async (provider: 'mongodb' | 'postgresql' | 'memory') => {
    try {
      const res = await fetch('/api/admin/system/switch-provider', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      showFeedback(data.message, data.success ? 'success' : 'error');
      fetchDashboardData();
    } catch (err) {
      showFeedback((err as Error).message, 'error');
    }
  };

  // Load chat session transcript
  const handleViewChatSession = async (sessionId: string) => {
    setSelectedChatSession(sessionId);
    try {
      const res = await fetch(`/api/chatbot/history/${sessionId}`);
      const data = await res.json();
      if (data.success) setChatMessages(data.history || []);
    } catch (err) {
      showFeedback('Could not fetch chatbot session transcript', 'error');
    }
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(productSearch.toLowerCase());
    const matchesCategory = !productCategoryFilter || p.categoryId === productCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Filtered Customers
  const filteredCustomers = customersList.filter((c) => {
    return (
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone.includes(customerSearch)
    );
  });

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    return !orderStatusFilter || o.orderStatus === orderStatusFilter;
  });

  // Payment subsets
  const pendingPaymentsList = payments.filter((p) => p.status === 'pending');
  const completedPaymentsList = payments.filter((p) => p.status === 'completed');
  const failedPaymentsList = payments.filter((p) => p.status === 'failed' || p.status === 'refunded');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Toast Feedback Notification */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-lg animate-fade-in border ${
            feedbackMsg.type === 'success'
              ? 'bg-green-50 text-green-800 border-green-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>
      )}

      {/* 
        ADMINISTRATOR PROFILE DESIGN REQUIREMENT:
        "IMPORTANT: DO NOT INCLUDE A PHOTOGRAPH OR AVATAR UPLOAD FOR ADMINISTRATOR PROFILES.
         Use a plain light pink circular background with the administrator's initials or a user icon.
         Display: Administrator Name, Role (Primary Administrator or Secondary Administrator),
         Email Address, Last Login Date and Time."
      */}
      <div className="bg-white rounded-3xl border-2 border-[#F8BBD0] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {/* Plain light pink circular background with administrator initials & simple user icon */}
          <div className="w-16 h-16 rounded-full bg-[#FCE4EC] border-2 border-[#F8BBD0] flex items-center justify-center text-[#E91E63] font-black text-xl shadow-xs shrink-0 relative">
            <span>{user?.name ? user.name.slice(0, 2).toUpperCase() : 'AD'}</span>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-[#F8BBD0] flex items-center justify-center text-[#E91E63]">
              <UserIcon className="w-3.5 h-3.5" />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#29252A] font-heading">
                {user?.name || 'Administrator'}
              </h1>
              <span className="text-[11px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#E91E63] text-white tracking-wide">
                {user?.adminSlot === 1 ? 'Primary Administrator (Slot 1)' : 'Secondary Administrator (Slot 2)'}
              </span>
            </div>
            <div className="text-xs text-gray-500 mt-1 flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="font-medium text-gray-700">{user?.email}</span>
              <span>•</span>
              <span>
                Last Login: {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Active Now'}
              </span>
              <span>•</span>
              <span className="font-bold text-[#E91E63]">
                Capacity: {adminSlots?.occupiedSlots || 1} / 2 Admins
              </span>
            </div>
          </div>
        </div>

        {/* Quick Top Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => {
              resetProductForm();
              setActiveTab('add-product');
            }}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" /> Add Product
          </button>

          <button
            onClick={() => {
              logout();
              onNavigate('admin-login');
            }}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* 19 DASHBOARD MODULE NAVIGATION TABS */}
      <div className="bg-white rounded-2xl border border-[#F8BBD0]/60 p-2 shadow-xs flex items-center gap-1 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: '1. Overview', icon: LayoutDashboard },
          { id: 'products', label: '2. Products', icon: Package },
          { id: 'add-product', label: '3. Add Product', icon: PlusCircle },
          { id: 'categories', label: '4. Categories', icon: Layers },
          { id: 'inventory', label: '5. Inventory & Stock', icon: Boxes },
          { id: 'orders', label: '6. Orders', icon: ShoppingBag },
          { id: 'pending-payments', label: '7. Pending Pay', icon: CreditCard },
          { id: 'completed-payments', label: '8. Completed Pay', icon: CheckCircle2 },
          { id: 'failed-payments', label: '9. Failed Pay', icon: XCircle },
          { id: 'customers', label: '10. Customers', icon: Users },
          { id: 'reports', label: '11. Sales Analytics', icon: BarChart3 },
          { id: 'discounts', label: '12. Discounts', icon: Tag },
          { id: 'reviews', label: '13. Reviews', icon: Star },
          { id: 'banners', label: '14. Website CMS', icon: Globe },
          { id: 'chatbot', label: '15. AI Chatbot', icon: Bot },
          { id: 'admins', label: '16. Admin Access (2)', icon: ShieldCheck },
          { id: 'activity-logs', label: '17. Activity Logs', icon: History },
          { id: 'settings', label: '18. Settings & DB', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#E91E63] text-white shadow-xs'
                  : 'text-gray-600 hover:text-[#29252A] hover:bg-[#FFF8FA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* MODULE 1: DASHBOARD OVERVIEW */}
      {/* ============================================================== */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-1">
              <span className="text-xs text-gray-500 font-semibold uppercase">Total Revenue</span>
              <p className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading">
                ${stats.totalRevenue.toFixed(2)}
              </p>
              <span className="text-[10px] text-green-600 font-bold">Paystack Verified</span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-1">
              <span className="text-xs text-gray-500 font-semibold uppercase">Total Orders</span>
              <p className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading">
                {stats.totalOrders}
              </p>
              <span className="text-[10px] text-gray-500">
                {stats.completedOrders} completed • {stats.pendingOrders} pending
              </span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-1">
              <span className="text-xs text-gray-500 font-semibold uppercase">Registered Customers</span>
              <p className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading">
                {customersList.length}
              </p>
              <span className="text-[10px] text-blue-600 font-bold">Verified Buyer Accounts</span>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-1">
              <span className="text-xs text-gray-500 font-semibold uppercase">Electronics Stock</span>
              <p className="text-2xl sm:text-3xl font-black text-[#29252A] font-heading">
                {stats.totalProducts} Items
              </p>
              <span className={`text-[10px] font-bold ${stats.lowStockCount > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                {stats.lowStockCount} low-stock alerts
              </span>
            </div>
          </div>

          {/* Low Stock Warning Alert */}
          {stats.lowStockCount > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-3xl p-4 flex items-center justify-between text-xs text-amber-900">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  <strong>Inventory Alert:</strong> {stats.lowStockCount} electronics items currently have 10 or fewer units in stock.
                </span>
              </div>
              <button
                onClick={() => setActiveTab('inventory')}
                className="font-bold underline text-amber-800 hover:text-amber-900 cursor-pointer"
              >
                Review Stock &rarr;
              </button>
            </div>
          )}

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <button
              onClick={() => {
                resetProductForm();
                setActiveTab('add-product');
              }}
              className="p-4 rounded-2xl bg-white border border-[#F8BBD0] hover:border-[#E91E63] text-left transition-all shadow-xs cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63] mb-2 group-hover:scale-105 transition-transform">
                <PlusCircle className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#29252A]">Add Product</h4>
              <p className="text-[10px] text-gray-500">URL image management</p>
            </button>

            <button
              onClick={() => setActiveTab('pending-payments')}
              className="p-4 rounded-2xl bg-white border border-[#F8BBD0] hover:border-[#E91E63] text-left transition-all shadow-xs cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63] mb-2 group-hover:scale-105 transition-transform">
                <CreditCard className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#29252A]">Verify Payments</h4>
              <p className="text-[10px] text-gray-500">{pendingPaymentsList.length} pending Paystack</p>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className="p-4 rounded-2xl bg-white border border-[#F8BBD0] hover:border-[#E91E63] text-left transition-all shadow-xs cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63] mb-2 group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#29252A]">Manage Orders</h4>
              <p className="text-[10px] text-gray-500">8 statuses & print invoices</p>
            </button>

            <button
              onClick={() => setActiveTab('banners')}
              className="p-4 rounded-2xl bg-white border border-[#F8BBD0] hover:border-[#E91E63] text-left transition-all shadow-xs cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FCE4EC] flex items-center justify-center text-[#E91E63] mb-2 group-hover:scale-105 transition-transform">
                <Globe className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#29252A]">Website CMS</h4>
              <p className="text-[10px] text-gray-500">Live banner editor</p>
            </button>
          </div>

          {/* Recent Orders & Recent Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders */}
            <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#29252A] uppercase tracking-wider font-heading">
                  Recent Orders
                </h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-bold text-[#E91E63] hover:underline cursor-pointer"
                >
                  View All Orders &rarr;
                </button>
              </div>

              <div className="space-y-3">
                {orders.slice(0, 5).map((o) => (
                  <div
                    key={o.id}
                    className="p-3 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0]/50 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#29252A]">{o.orderNumber}</span>
                      <p className="text-[11px] text-gray-500">{o.customerName} • {new Date(o.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-[#29252A]">${o.totalAmount.toFixed(2)}</span>
                      <span className={`block text-[10px] font-bold uppercase ${
                        o.orderStatus === 'delivered' ? 'text-green-600' : 'text-[#E91E63]'
                      }`}>
                        {o.orderStatus.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Audit Activities */}
            <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#29252A] uppercase tracking-wider font-heading">
                  Recent Activity Logs
                </h3>
                <button
                  onClick={() => setActiveTab('activity-logs')}
                  className="text-xs font-bold text-[#E91E63] hover:underline cursor-pointer"
                >
                  Audit Trail &rarr;
                </button>
              </div>

              <div className="space-y-2.5">
                {activityLogs.slice(0, 5).map((l) => (
                  <div key={l.id} className="p-3 rounded-2xl bg-gray-50 border border-gray-100 text-xs">
                    <div className="flex items-center justify-between text-[11px] text-gray-400">
                      <span className="font-bold text-[#E91E63]">{l.adminName}</span>
                      <span>{new Date(l.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="font-medium text-[#29252A] mt-0.5">{l.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 2: PRODUCTS MANAGEMENT TABLE */}
      {/* ============================================================== */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-[#29252A] font-heading">
                Electronics Catalog ({filteredProducts.length} Items)
              </h2>
              <p className="text-xs text-gray-500">
                Manage televisions, radios, audio equipment, pricing, stock, and image URLs.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  resetProductForm();
                  setActiveTab('add-product');
                }}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <PlusCircle className="w-4 h-4" /> Add New Product
              </button>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search products by title or brand..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full text-xs py-2.5 pl-9 pr-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            <select
              value={productCategoryFilter}
              onChange={(e) => setProductCategoryFilter(e.target.value)}
              className="text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-gray-700"
            >
              <option value="">All Categories ({categories.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Products Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#29252A]">
              <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Stock Level</th>
                  <th className="py-3 px-4">Images</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((p) => {
                  const stockStatus =
                    p.stockQuantity === 0
                      ? 'Out of Stock'
                      : p.stockQuantity <= 10
                      ? 'Low Stock'
                      : 'In Stock';

                  return (
                    <tr key={p.id} className="hover:bg-[#FFF8FA]/60 transition-colors">
                      <td className="py-3.5 px-4 flex items-center gap-3">
                        <img
                          src={p.images[0] || 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=200&q=80'}
                          alt={p.name}
                          className="w-12 h-12 rounded-xl object-cover border border-[#F8BBD0] shrink-0 bg-gray-50"
                        />
                        <div>
                          <span className="font-bold block text-sm">{p.name}</span>
                          <span className="text-[11px] text-gray-400 font-medium">
                            Brand: {p.brand} {p.isFeatured && '• Featured'} {p.isBestSeller && '• Best Seller'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-gray-600">{p.categoryName}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-extrabold">${p.price.toFixed(2)}</span>
                        {p.discountPrice && (
                          <span className="block text-[10px] text-green-600 line-through">
                            ${p.discountPrice.toFixed(2)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            stockStatus === 'Out of Stock'
                              ? 'bg-red-100 text-red-700'
                              : stockStatus === 'Low Stock'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {p.stockQuantity} Units ({stockStatus})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-gray-500 font-mono text-[11px]">
                        {p.images.length} URLs
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setStockAdjustProduct(p);
                            setStockAdjustQty('5');
                          }}
                          title="Adjust stock"
                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-[#FCE4EC] text-gray-600 hover:text-[#E91E63] cursor-pointer"
                        >
                          <Boxes className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEditProduct(p)}
                          title="Edit product"
                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-[#FCE4EC] text-gray-600 hover:text-[#E91E63] cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          title="Delete product"
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 3: ADD / EDIT PRODUCT WITH URL IMAGE MANAGEMENT */}
      {/* ============================================================== */}
      {activeTab === 'add-product' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-xl font-black text-[#29252A] font-heading">
                {editingProductId ? 'Edit Product Details & Images' : 'Add New Electronics Product'}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Manage device specifications, pricing, stock, and preview product images via URLs.
              </p>
            </div>
            {editingProductId && (
              <button
                onClick={resetProductForm}
                className="py-1.5 px-3 rounded-xl text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                Cancel Edit Mode
              </button>
            )}
          </div>

          <form onSubmit={handleSaveProduct} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product Basic Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PinkTech 65&quot; 4K QD-OLED Cinema TV"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Brand</label>
                    <input
                      type="text"
                      required
                      value={prodBrand}
                      onChange={(e) => setProdBrand(e.target.value)}
                      className="w-full text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Category *</label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Price ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="899.99"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Discount ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Optional"
                      value={prodDiscountPrice}
                      onChange={(e) => setProdDiscountPrice(e.target.value)}
                      className="w-full text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Stock Units</label>
                    <input
                      type="number"
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Technical Specifications
                  </label>
                  <input
                    type="text"
                    value={prodSpecs}
                    onChange={(e) => setProdSpecs(e.target.value)}
                    placeholder="Key: Value, Key2: Value2"
                    className="w-full text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    Format: Resolution: 4K UHD, Screen: 55 Inch, HDMI: 3x
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={4}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Enter detailed device description, acoustic capabilities, inputs, etc."
                    className="w-full text-xs py-2.5 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                </div>

                <div className="flex items-center gap-4 pt-1">
                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prodFeatured}
                      onChange={(e) => setProdFeatured(e.target.checked)}
                      className="rounded text-[#E91E63] focus:ring-[#E91E63]"
                    />
                    <span>Feature on Homepage</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prodBestSeller}
                      onChange={(e) => setProdBestSeller(e.target.checked)}
                      className="rounded text-[#E91E63] focus:ring-[#E91E63]"
                    />
                    <span>Best Seller Badge</span>
                  </label>
                </div>
              </div>

              {/* IMAGE MANAGEMENT USING URL (CRITICAL REQUIREMENT) */}
              <div className="space-y-4 bg-[#FFF8FA] p-5 rounded-2xl border border-[#F8BBD0]">
                <div>
                  <div className="flex items-center gap-2 text-[#E91E63]">
                    <ImageIcon className="w-5 h-5 shrink-0" />
                    <h3 className="text-sm font-bold text-[#29252A] font-heading">
                      Product Picture Management (URL-Based)
                    </h3>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1">
                    Add product pictures using image URLs. No computer file upload required. Preview pictures live before saving.
                  </p>
                </div>

                {/* Add new Image URL input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">Add Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://example.com/television.jpg"
                      value={newImageUrlInput}
                      onChange={(e) => setNewImageUrlInput(e.target.value)}
                      className="flex-1 text-xs py-2.5 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="py-2.5 px-4 rounded-xl text-xs font-bold bg-[#E91E63] text-white hover:bg-[#d81557] cursor-pointer shrink-0"
                    >
                      + Add URL
                    </button>
                  </div>
                  <span className="text-[10px] text-gray-400 block">
                    Must start with http://, https://, or /src/assets/
                  </span>
                </div>

                {/* Gallery of Configured Image URLs & Live Previews */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold text-gray-700">Configured Images ({prodImageUrls.length})</h4>

                  <div className="grid grid-cols-2 gap-3">
                    {prodImageUrls.map((url, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white rounded-xl border border-[#F8BBD0] space-y-2 relative group"
                      >
                        <div className="h-32 rounded-lg bg-gray-100 overflow-hidden relative flex items-center justify-center border">
                          <img
                            src={url}
                            alt={`Preview ${idx + 1}`}
                            onError={() => handleImageError(url)}
                            className="w-full h-full object-cover"
                          />
                          {imageLoadErrors[url] && (
                            <div className="absolute inset-0 bg-red-900/80 text-white flex flex-col items-center justify-center p-2 text-center">
                              <AlertTriangle className="w-5 h-5 text-red-300 mb-1" />
                              <span className="text-[10px] font-bold">Image Cannot Load</span>
                              <span className="text-[9px] text-gray-200">Check URL address</span>
                            </div>
                          )}
                          <span className="absolute top-1 left-1 bg-black/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                            {idx === 0 ? 'Primary' : `#${idx + 1}`}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <input
                            type="text"
                            value={url}
                            onChange={(e) => {
                              const updated = [...prodImageUrls];
                              updated[idx] = e.target.value;
                              setProdImageUrls(updated);
                            }}
                            className="w-full text-[10px] py-1 px-2 border rounded font-mono truncate text-gray-600 bg-gray-50"
                          />
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] text-gray-400">
                              {validateImageUrl(url).valid ? ' Valid URL' : ' Invalid Scheme'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveImageUrl(idx)}
                              className="text-[10px] font-bold text-red-500 hover:text-red-700 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Save Buttons */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  resetProductForm();
                  setActiveTab('products');
                }}
                className="py-2.5 px-5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-3 px-6 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] shadow-md cursor-pointer flex items-center gap-2"
              >
                <span>{editingProductId ? 'Save Product Updates' : 'Publish Product to Store'}</span>
                <CheckCircle className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 4: CATEGORIES MANAGEMENT */}
      {/* ============================================================== */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#29252A] font-heading">
                Categories Management ({categories.length} Categories)
              </h2>
              <p className="text-xs text-gray-500">
                Organize TVs, audio systems, and smart living electronics.
              </p>
            </div>
            <button
              onClick={() => setShowAddCategoryModal(true)}
              className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" /> Add Category
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="p-4 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0] flex items-center gap-4 hover:shadow-xs transition-shadow"
                >
                  <img
                    src={cat.image || 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=150&q=80'}
                    alt={cat.name}
                    className="w-16 h-16 rounded-xl object-cover border border-[#F8BBD0] shrink-0 bg-white"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-[#29252A] truncate">{cat.name}</h4>
                    <p className="text-xs text-gray-500 line-clamp-1">{cat.description}</p>
                    <span className="inline-block mt-1 text-[10px] font-bold text-[#E91E63] bg-[#FCE4EC] px-2 py-0.5 rounded-full">
                      {count} Products
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 5: INVENTORY & STOCK MONITORING */}
      {/* ============================================================== */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-[#29252A] font-heading">
                  Inventory & Stock Monitoring
                </h2>
                <p className="text-xs text-gray-500">
                  Track real-time stock levels, adjust inventory directly, and review stock intake movements.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                  In Stock (&gt;10)
                </span>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  Low Stock (&le;10)
                </span>
                <span className="text-xs font-bold text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-200">
                  Out of Stock (0)
                </span>
              </div>
            </div>

            {/* Inventory Table with Quick Adjustment Buttons */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#29252A]">
                <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Current Stock</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Adjust Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((p) => {
                    const status =
                      p.stockQuantity === 0
                        ? 'Out of Stock'
                        : p.stockQuantity <= 10
                        ? 'Low Stock'
                        : 'In Stock';

                    return (
                      <tr key={p.id} className="hover:bg-[#FFF8FA]/60">
                        <td className="py-3 px-4 font-bold">{p.name}</td>
                        <td className="py-3 px-4 text-gray-600">{p.categoryName}</td>
                        <td className="py-3 px-4 font-mono font-extrabold text-sm">{p.stockQuantity}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              status === 'Out of Stock'
                                ? 'bg-red-100 text-red-700'
                                : status === 'Low Stock'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setStockAdjustProduct(p);
                              setStockAdjustQty('10');
                              setStockAdjustReason('Intake from warehouse supplier');
                            }}
                            className="py-1 px-3 rounded-lg text-xs font-bold bg-[#E91E63] text-white hover:bg-[#d81557] cursor-pointer"
                          >
                            Update Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stock Movements History Log */}
          <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#29252A] uppercase tracking-wider font-heading">
              Stock Movement Audit Log ({stockMovements.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#29252A]">
                <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="py-2.5 px-4">Date</th>
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4">Change</th>
                    <th className="py-2.5 px-4">Level</th>
                    <th className="py-2.5 px-4">Reason / Notes</th>
                    <th className="py-2.5 px-4">Authorized By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {stockMovements.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="py-2.5 px-4 text-gray-500 whitespace-nowrap">
                        {new Date(m.timestamp).toLocaleDateString()} {new Date(m.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-2.5 px-4 font-bold">{m.productName}</td>
                      <td className="py-2.5 px-4 uppercase font-bold text-[10px] text-[#E91E63]">{m.type}</td>
                      <td className="py-2.5 px-4 font-mono font-bold">
                        {m.quantityChange >= 0 ? `+${m.quantityChange}` : m.quantityChange}
                      </td>
                      <td className="py-2.5 px-4 text-gray-600 font-mono">
                        {m.previousStock} &rarr; {m.newStock}
                      </td>
                      <td className="py-2.5 px-4 text-gray-600">{m.reason || 'Manual update'}</td>
                      <td className="py-2.5 px-4 font-semibold text-gray-700">{m.adminName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 6: ORDERS (8 STATUSES & PRINT INVOICE) */}
      {/* ============================================================== */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-[#29252A] font-heading">
                Customer Orders ({filteredOrders.length})
              </h2>
              <p className="text-xs text-gray-500">
                Manage 8 order fulfillment stages, update delivery status, and generate printable tax invoices.
              </p>
            </div>

            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="text-xs py-2 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
            >
              <option value="">All 8 Order Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="ready_for_delivery">Ready for Delivery</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#29252A]">
              <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4">Order Number</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Fulfillment Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FFF8FA]/60">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#E91E63]">{o.orderNumber}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold block">{o.customerName}</span>
                      <span className="text-[11px] text-gray-500">{o.customerEmail}</span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-500">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-black">${o.totalAmount.toFixed(2)}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          o.paymentStatus === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : o.paymentStatus === 'pending'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        className="text-xs py-1 px-2 rounded-lg border border-[#F8BBD0] bg-white font-medium text-[#29252A] focus:ring-1 focus:ring-[#E91E63]"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="ready_for_delivery">Ready for Delivery</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => setViewingOrder(o)}
                        title="View Order Details"
                        className="p-1.5 rounded-lg bg-gray-100 hover:bg-[#FCE4EC] text-gray-600 hover:text-[#E91E63] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setPrintingOrder(o)}
                        title="Print Professional Invoice"
                        className="p-1.5 rounded-lg bg-gray-100 hover:bg-[#FCE4EC] text-gray-600 hover:text-[#E91E63] cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 7: PENDING PAYMENTS */}
      {/* ============================================================== */}
      {activeTab === 'pending-payments' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#29252A] font-heading">
                Pending Payments Queue ({pendingPaymentsList.length})
              </h2>
              <p className="text-xs text-gray-500">
                Verify customer transactions with the Paystack payment gateway before approving fulfillment.
              </p>
            </div>
            <button
              onClick={fetchDashboardData}
              className="py-1.5 px-3 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Payments
            </button>
          </div>

          {pendingPaymentsList.length === 0 ? (
            <div className="p-8 text-center bg-[#FFF8FA] rounded-2xl border border-[#F8BBD0]/50 text-gray-500 text-xs">
              No pending payments at this time. All customer transactions are synchronized.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#29252A]">
                <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Reference</th>
                    <th className="py-3 px-4">Customer Email</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Created Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pendingPaymentsList.map((p) => (
                    <tr key={p.id} className="hover:bg-amber-50/50">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#E91E63]">{p.reference}</td>
                      <td className="py-3.5 px-4 font-medium">{p.customerEmail}</td>
                      <td className="py-3.5 px-4 font-black">${p.amount.toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-gray-500">
                        {new Date(p.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-amber-100 text-amber-700 uppercase">
                          Pending Verification
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleVerifyGatewayPayment(p.reference)}
                          className="py-1.5 px-3 rounded-xl text-xs font-bold text-white bg-green-600 hover:bg-green-700 shadow-xs cursor-pointer"
                        >
                          Verify with Gateway
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 8: COMPLETED PAYMENTS */}
      {/* ============================================================== */}
      {activeTab === 'completed-payments' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-black text-[#29252A] font-heading">
              Completed & Verified Payments ({completedPaymentsList.length})
            </h2>
            <p className="text-xs text-gray-500">
              Transactions verified and settled via Paystack payment channels.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#29252A]">
              <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4">Gateway Reference</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Settled Amount</th>
                  <th className="py-3 px-4">Channel</th>
                  <th className="py-3 px-4">Paid Timestamp</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {completedPaymentsList.map((p) => (
                  <tr key={p.id} className="hover:bg-green-50/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-green-700">{p.reference}</td>
                    <td className="py-3.5 px-4 font-medium">{p.customerEmail}</td>
                    <td className="py-3.5 px-4 font-black">${p.amount.toFixed(2)}</td>
                    <td className="py-3.5 px-4 uppercase text-[10px] font-bold text-gray-600">{p.channel || 'Card'}</td>
                    <td className="py-3.5 px-4 text-gray-500">
                      {p.paidAt ? new Date(p.paidAt).toLocaleString() : new Date(p.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleRefundPayment(p.reference)}
                        className="py-1 px-3 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 cursor-pointer"
                      >
                        Refund Payment
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 9: FAILED PAYMENTS */}
      {/* ============================================================== */}
      {activeTab === 'failed-payments' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-black text-[#29252A] font-heading">
              Failed & Refunded Payments ({failedPaymentsList.length})
            </h2>
            <p className="text-xs text-gray-500">
              Audit rejected transactions, expired sessions, and customer charge refunds.
            </p>
          </div>

          {failedPaymentsList.length === 0 ? (
            <div className="p-8 text-center bg-[#FFF8FA] rounded-2xl border border-[#F8BBD0]/50 text-gray-500 text-xs">
              No failed or refunded payments on record.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#29252A]">
                <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Reference</th>
                    <th className="py-3 px-4">Customer Email</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {failedPaymentsList.map((p) => (
                    <tr key={p.id} className="hover:bg-red-50/40">
                      <td className="py-3.5 px-4 font-mono font-bold text-red-700">{p.reference}</td>
                      <td className="py-3.5 px-4">{p.customerEmail}</td>
                      <td className="py-3.5 px-4 font-black">${p.amount.toFixed(2)}</td>
                      <td className="py-3.5 px-4 uppercase font-bold text-[10px] text-red-600">
                        {p.status}
                      </td>
                      <td className="py-3.5 px-4 text-gray-500">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 10: CUSTOMERS MANAGEMENT */}
      {/* ============================================================== */}
      {activeTab === 'customers' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-[#29252A] font-heading">
                Customer Management ({filteredCustomers.length} Customers)
              </h2>
              <p className="text-xs text-gray-500">
                View customer registrations, order histories, total spending, and toggle account suspension.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Search customers by name or email..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                className="w-full text-xs py-2 pl-8 pr-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#29252A]">
              <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Contact Info</th>
                  <th className="py-3 px-4">Registered Date</th>
                  <th className="py-3 px-4">Orders Placed</th>
                  <th className="py-3 px-4">Total Spent</th>
                  <th className="py-3 px-4">Account Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FFF8FA]/60">
                    <td className="py-3.5 px-4 font-bold">{c.name}</td>
                    <td className="py-3.5 px-4">
                      <span className="block">{c.email}</span>
                      <span className="text-[11px] text-gray-400 font-mono">{c.phone}</span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-500">
                      {c.registrationDate ? new Date(c.registrationDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold">{c.ordersCount} Orders</td>
                    <td className="py-3.5 px-4 font-black text-green-700">
                      ${c.totalSpent.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          c.isSuspended
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {c.isSuspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => handleViewCustomerOrders(c)}
                        className="py-1 px-3 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-[#FCE4EC] text-gray-700 hover:text-[#E91E63] cursor-pointer"
                      >
                        Order History
                      </button>
                      <button
                        onClick={() => handleToggleCustomerSuspension(c.id, c.isSuspended, c.name)}
                        className={`py-1 px-3 rounded-lg text-xs font-bold cursor-pointer ${
                          c.isSuspended
                            ? 'bg-green-50 text-green-700 hover:bg-green-100'
                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        {c.isSuspended ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 11: SALES ANALYTICS & REPORTS */}
      {/* ============================================================== */}
      {activeTab === 'reports' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-2">
              <span className="text-xs text-gray-500 font-semibold uppercase">Total Gross Sales</span>
              <p className="text-3xl font-black text-[#29252A] font-heading">
                ${stats.totalRevenue.toFixed(2)}
              </p>
              <p className="text-xs text-green-600 font-medium">100% verified order checkouts</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-2">
              <span className="text-xs text-gray-500 font-semibold uppercase">Average Order Value</span>
              <p className="text-3xl font-black text-[#29252A] font-heading">
                ${stats.totalOrders > 0 ? (stats.totalRevenue / stats.totalOrders).toFixed(2) : '0.00'}
              </p>
              <p className="text-xs text-gray-500 font-medium">Across all fulfilled deliveries</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#F8BBD0] shadow-xs space-y-2">
              <span className="text-xs text-gray-500 font-semibold uppercase">Fulfillment Rate</span>
              <p className="text-3xl font-black text-[#29252A] font-heading">
                {stats.totalOrders > 0 ? Math.round((stats.completedOrders / stats.totalOrders) * 100) : 100}%
              </p>
              <p className="text-xs text-gray-500 font-medium">Delivered without returns</p>
            </div>
          </div>

          {/* Category Sales Breakdown */}
          <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-[#29252A] uppercase tracking-wider font-heading">
              Category Sales & Inventory Breakdown
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Object.entries(stats.categoryStats || {}).map(([catName, data]: any) => (
                <div key={catName} className="p-4 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0]/50 space-y-1">
                  <span className="font-bold text-xs text-[#29252A] block truncate">{catName}</span>
                  <span className="text-lg font-black text-[#E91E63]">{data.count} Products</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 12: DISCOUNTS & COUPONS */}
      {/* ============================================================== */}
      {activeTab === 'discounts' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#29252A] font-heading">
                Discounts & Promotional Codes ({discounts.length})
              </h2>
              <p className="text-xs text-gray-500">
                Manage promotional coupon codes redeemable by customers during checkout.
              </p>
            </div>
            <button
              onClick={() => setShowDiscountModal(true)}
              className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" /> Create Coupon Code
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {discounts.map((d) => (
              <div
                key={d.id || d.code}
                className="p-5 rounded-2xl bg-[#FFF8FA] border-2 border-dashed border-[#F8BBD0] space-y-2 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-lg text-[#E91E63]">{d.code}</span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                    Active
                  </span>
                </div>
                <p className="text-xs text-gray-600 font-semibold">
                  {d.percentage ? `${d.percentage}% OFF Discount` : `$${d.fixedAmount} Flat Discount`}
                </p>
                <p className="text-[11px] text-gray-400">Min spend: ${d.minPurchase}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 13: CUSTOMER REVIEWS */}
      {/* ============================================================== */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-black text-[#29252A] font-heading">
              Customer Reviews & Ratings ({reviews.length})
            </h2>
            <p className="text-xs text-gray-500">
              Audit verified buyer feedback on TVs, radios, soundbars, and home theatres.
            </p>
          </div>

          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0]/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#29252A]">{r.userName}</span>
                  <div className="flex items-center gap-1 text-amber-500 text-xs">
                    {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                  </div>
                </div>
                <p className="text-xs text-gray-700 italic">"{r.comment}"</p>
                <span className="text-[10px] text-gray-400 block">
                  Posted {new Date(r.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 14: WEBSITE BANNERS & CMS */}
      {/* ============================================================== */}
      {activeTab === 'banners' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[#E91E63]">
              <Globe className="w-5 h-5" />
              <h2 className="text-xl font-black text-[#29252A] font-heading">
                Website Banners & Content Management (CMS)
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Dynamically update customer-facing homepage hero headlines, promotional banners, about us content, and showroom contact details.
            </p>
          </div>

          <form onSubmit={handleSaveWebsiteCMS} className="space-y-6">
            {/* Homepage Hero Section */}
            <div className="p-5 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0] space-y-4">
              <h3 className="text-xs font-bold text-[#E91E63] uppercase tracking-wider">
                1. Homepage Hero Section
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Hero Main Headline</label>
                  <input
                    type="text"
                    required
                    value={cmsHeroHeadline}
                    onChange={(e) => setCmsHeroHeadline(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Hero Subtitle</label>
                  <input
                    type="text"
                    required
                    value={cmsHeroSubtitle}
                    onChange={(e) => setCmsHeroSubtitle(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Hero Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={cmsHeroImageUrl}
                      onChange={(e) => setCmsHeroImageUrl(e.target.value)}
                      className="flex-1 text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl font-mono"
                    />
                  </div>
                  {cmsHeroImageUrl && (
                    <div className="mt-2 h-24 w-48 rounded-lg overflow-hidden border">
                      <img src={cmsHeroImageUrl} alt="Hero Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Promotional Banner Section */}
            <div className="p-5 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0] space-y-4">
              <h3 className="text-xs font-bold text-[#E91E63] uppercase tracking-wider">
                2. Middle Promotional Home Theatre Banner
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Promo Banner Headline</label>
                  <input
                    type="text"
                    value={cmsPromoTitle}
                    onChange={(e) => setCmsPromoTitle(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Promo Banner Subtitle</label>
                  <input
                    type="text"
                    value={cmsPromoSubtitle}
                    onChange={(e) => setCmsPromoSubtitle(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Promo Banner Image URL</label>
                  <input
                    type="text"
                    value={cmsPromoImageUrl}
                    onChange={(e) => setCmsPromoImageUrl(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl font-mono"
                  />
                  {cmsPromoImageUrl && (
                    <div className="mt-2 h-20 w-48 rounded-lg overflow-hidden border">
                      <img src={cmsPromoImageUrl} alt="Promo Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Showroom & Contact Details */}
            <div className="p-5 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0] space-y-4">
              <h3 className="text-xs font-bold text-[#E91E63] uppercase tracking-wider">
                3. Showroom Address & Support Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={cmsContactAddress}
                    onChange={(e) => setCmsContactAddress(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={cmsContactPhone}
                    onChange={(e) => setCmsContactPhone(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Concierge Email</label>
                  <input
                    type="email"
                    value={cmsContactEmail}
                    onChange={(e) => setCmsContactEmail(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={cmsSaving}
                className="py-3 px-6 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] cursor-pointer shadow-md disabled:opacity-50"
              >
                {cmsSaving ? 'Deploying Changes to Storefront...' : 'Save & Publish Website Banners'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 15: AI CHATBOT MANAGEMENT */}
      {/* ============================================================== */}
      {activeTab === 'chatbot' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[#E91E63]">
              <Bot className="w-5 h-5" />
              <h2 className="text-lg font-black text-[#29252A] font-heading">
                AI Shopping Assistant Conversations ({chatSessions.length} Sessions)
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Monitor real customer inquiries with the Gemini-powered PinkTech electronics concierge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 border border-[#F8BBD0] rounded-2xl p-3 space-y-2 max-h-96 overflow-y-auto">
              <span className="text-[11px] font-bold text-gray-500 uppercase px-1">Customer Sessions</span>
              {chatSessions.map((s) => (
                <button
                  key={s.sessionId}
                  onClick={() => handleViewChatSession(s.sessionId)}
                  className={`w-full text-left p-3 rounded-xl text-xs transition-colors cursor-pointer ${
                    selectedChatSession === s.sessionId
                      ? 'bg-[#E91E63] text-white'
                      : 'bg-[#FFF8FA] hover:bg-[#FCE4EC] text-[#29252A]'
                  }`}
                >
                  <span className="font-mono font-bold block truncate">{s.sessionId}</span>
                  <span className="text-[10px] opacity-80 block truncate mt-0.5">{s.lastMessage}</span>
                  <span className="text-[9px] opacity-60 block mt-1">{s.count} exchanges</span>
                </button>
              ))}
            </div>

            <div className="md:col-span-2 border border-[#F8BBD0] rounded-2xl p-4 min-h-[300px] flex flex-col justify-between bg-[#FFF8FA]">
              {selectedChatSession ? (
                <div className="space-y-3 overflow-y-auto max-h-80 pr-2">
                  <span className="text-xs font-bold text-gray-600 block pb-2 border-b">
                    Session Transcript: <span className="font-mono">{selectedChatSession}</span>
                  </span>
                  {chatMessages.map((m, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-xl text-xs max-w-[85%] ${
                        m.role === 'user'
                          ? 'ml-auto bg-[#E91E63] text-white rounded-br-none'
                          : 'bg-white border border-[#F8BBD0] text-[#29252A] rounded-bl-none'
                      }`}
                    >
                      <span className="font-bold block text-[10px] opacity-75">
                        {m.role === 'user' ? 'Customer' : 'PinkTech Concierge'}
                      </span>
                      <p className="mt-0.5 leading-relaxed">{m.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center my-auto text-xs text-gray-400">
                  Select a customer chat session on the left to view the complete conversation transcript.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 16: ADMINISTRATOR MANAGEMENT (STRICT 2 ADMINS LIMIT) */}
      {/* ============================================================== */}
      {activeTab === 'admins' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border-2 border-[#F8BBD0] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[#E91E63]">
                  <ShieldCheck className="w-6 h-6" />
                  <h2 className="text-xl font-black text-[#29252A] font-heading">
                    Administrator Access Control (Strict 2 Admins Limit)
                  </h2>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Enforces maximum of two authorized administrators on the entire platform. No third administrator can ever be created.
                </p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                  adminSlots?.occupiedSlots >= 2
                    ? 'bg-red-100 text-red-700 border border-red-200'
                    : 'bg-green-100 text-green-700 border border-green-200'
                }`}
              >
                {adminSlots?.occupiedSlots || 1} / 2 Slots Occupied
              </span>
            </div>

            {/* Display Administrator 1 and Administrator 2 Slots */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {adminSlots?.slots?.map((slot: any) => {
                const isOccupied = !!slot.admin;
                return (
                  <div
                    key={slot.slotNumber}
                    className={`p-6 rounded-3xl border-2 space-y-4 ${
                      isOccupied
                        ? 'bg-[#FFF8FA] border-[#F8BBD0]'
                        : 'bg-gray-50 border-dashed border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-[#E91E63]">
                        {slot.label}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isOccupied ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {isOccupied ? 'Occupied' : 'Vacant Slot'}
                      </span>
                    </div>

                    {isOccupied ? (
                      /* Plain light pink circular background with initials, user icon, name, role, email, last login */
                      <div className="flex items-center gap-4 pt-2">
                        <div className="w-14 h-14 rounded-full bg-[#FCE4EC] border-2 border-[#F8BBD0] flex items-center justify-center text-[#E91E63] font-black text-lg shrink-0">
                          {slot.admin.name ? slot.admin.name.slice(0, 2).toUpperCase() : 'AD'}
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="font-extrabold text-sm text-[#29252A]">{slot.admin.name}</h4>
                          <p className="text-xs text-gray-600">{slot.admin.email}</p>
                          <p className="text-[11px] text-gray-500 font-mono">{slot.admin.phone}</p>
                          <span className="text-[10px] text-gray-400 block pt-1">
                            Slot {slot.slotNumber} • Full System Authority
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-6 text-center space-y-2">
                        <UserIcon className="w-8 h-8 text-gray-300 mx-auto" />
                        <p className="text-xs text-gray-500">
                          Administrator 2 has not been established yet.
                        </p>
                        <span className="text-[11px] font-bold text-[#E91E63]">
                          Administrator 1 can provision this account below.
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Internal Provisioning Form for Administrator 2 (Only if vacant!) */}
            {adminSlots?.canProvisionSecondAdmin && (
              <div className="p-6 rounded-3xl bg-[#FFF8FA] border-2 border-[#F8BBD0] space-y-4">
                <div className="flex items-center gap-2 text-[#E91E63]">
                  <PlusCircle className="w-5 h-5" />
                  <h3 className="text-sm font-bold text-[#29252A]">
                    Provision Administrator 2 Account (Internal Dashboard Only)
                  </h3>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  As Administrator 1, you can directly establish the second administrator account here. Public registration is permanently closed.
                </p>

                <form onSubmit={handleProvisionSecondAdmin} className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Operations Director"
                        value={admin2Name}
                        onChange={(e) => setAdmin2Name(e.target.value)}
                        className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="ops@pinktech.com"
                        value={admin2Email}
                        onChange={(e) => setAdmin2Email(e.target.value)}
                        className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="+234 800 000 0002"
                        value={admin2Phone}
                        onChange={(e) => setAdmin2Phone(e.target.value)}
                        className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Initial Password</label>
                      <input
                        type="password"
                        required
                        placeholder="Min 6 characters"
                        value={admin2Password}
                        onChange={(e) => setAdmin2Password(e.target.value)}
                        className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm Password</label>
                      <input
                        type="password"
                        required
                        placeholder="Re-enter password"
                        value={admin2ConfirmPassword}
                        onChange={(e) => setAdmin2ConfirmPassword(e.target.value)}
                        className="w-full text-xs py-2 px-3 bg-white border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={provisioningLoading}
                    className="py-2.5 px-5 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {provisioningLoading ? 'Provisioning...' : 'Provision Administrator 2'}
                  </button>
                </form>
              </div>
            )}

            {/* Change Password Box for Logged In Admin */}
            <div className="p-6 rounded-3xl bg-white border border-[#F8BBD0] space-y-4">
              <div className="flex items-center gap-2 text-[#29252A]">
                <KeyRound className="w-5 h-5 text-[#E91E63]" />
                <h3 className="text-sm font-bold">Update Your Administrator Password</h3>
              </div>
              <p className="text-xs text-gray-500">
                Update your account password securely at any time.
              </p>

              <form onSubmit={handleChangeAdminPassword} className="space-y-3 max-w-lg">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Current Password</label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={currentAdminPassword}
                    onChange={(e) => setCurrentAdminPassword(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Min 6 characters"
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                      className="w-full text-xs py-2 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Repeat new password"
                      value={confirmAdminPassword}
                      onChange={(e) => setConfirmAdminPassword(e.target.value)}
                      className="w-full text-xs py-2 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={changePasswordLoading}
                  className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] cursor-pointer"
                >
                  {changePasswordLoading ? 'Updating...' : 'Change Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 17: ACTIVITY LOGS (AUDIT TRAIL) */}
      {/* ============================================================== */}
      {activeTab === 'activity-logs' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#29252A] font-heading">
                Administrator Activity Audit Trail ({activityLogs.length})
              </h2>
              <p className="text-xs text-gray-500">
                Immutable chronological log of all administrator actions, order updates, stock adjustments, and verifications.
              </p>
            </div>
            <button
              onClick={fetchDashboardData}
              className="py-1.5 px-3 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Logs
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#29252A]">
              <thead className="bg-[#FFF8FA] border-b border-[#F8BBD0] text-gray-500 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Administrator</th>
                  <th className="py-2.5 px-4">Action Type</th>
                  <th className="py-2.5 px-4">Activity Details</th>
                  <th className="py-2.5 px-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono text-[11px]">
                {activityLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-4 text-gray-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-[#E91E63]">{log.adminName}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-[#FCE4EC] text-[#E91E63] font-bold text-[10px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans text-xs text-gray-700">{log.details}</td>
                    <td className="py-2.5 px-4 text-gray-400">{log.ipAddress || '127.0.0.1'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODULE 18: SETTINGS & DUAL DATABASE ARCHITECTURE */}
      {/* ============================================================== */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-3xl border border-[#F8BBD0] p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[#E91E63]">
              <Settings className="w-5 h-5" />
              <h2 className="text-xl font-black text-[#29252A] font-heading">
                System & Database Architecture Settings
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Configure database provider switching (MongoDB with Mongoose, PostgreSQL with Prisma ORM, or Embedded Memory), Paystack payment gateway credentials, and delivery charges.
            </p>
          </div>

          {/* Database Engine Switcher (Critical Architecture Requirement) */}
          <div className="p-6 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0] space-y-4">
            <h3 className="text-xs font-bold text-[#29252A] uppercase tracking-wider">
              Dual Database Engine Selection
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Active Provider: <strong className="text-[#E91E63] uppercase">{systemInfo?.currentProvider || 'memory'}</strong> • Engine: <strong className="text-gray-800">{systemInfo?.activeEngine || 'Embedded'}</strong>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSwitchDB('mongodb')}
                className="p-4 rounded-xl bg-white border border-[#F8BBD0] hover:border-[#E91E63] text-left transition-all cursor-pointer shadow-xs"
              >
                <span className="font-bold text-xs text-[#29252A] block">MongoDB</span>
                <span className="text-[10px] text-gray-500 block">via Mongoose ODM</span>
                <span className="text-[9px] text-[#E91E63] font-mono mt-1 block">DATABASE_PROVIDER=mongodb</span>
              </button>

              <button
                type="button"
                onClick={() => handleSwitchDB('postgresql')}
                className="p-4 rounded-xl bg-white border border-[#F8BBD0] hover:border-[#E91E63] text-left transition-all cursor-pointer shadow-xs"
              >
                <span className="font-bold text-xs text-[#29252A] block">PostgreSQL</span>
                <span className="text-[10px] text-gray-500 block">via Prisma ORM</span>
                <span className="text-[9px] text-[#E91E63] font-mono mt-1 block">DATABASE_PROVIDER=postgresql</span>
              </button>

              <button
                type="button"
                onClick={() => handleSwitchDB('memory')}
                className="p-4 rounded-xl bg-white border border-[#F8BBD0] hover:border-[#E91E63] text-left transition-all cursor-pointer shadow-xs"
              >
                <span className="font-bold text-xs text-[#29252A] block">Embedded Store</span>
                <span className="text-[10px] text-gray-500 block">In-Memory Engine</span>
                <span className="text-[9px] text-green-600 font-bold mt-1 block">Active & Verified</span>
              </button>
            </div>
          </div>

          {/* Paystack Gateway Config */}
          <div className="p-6 rounded-2xl bg-white border border-[#F8BBD0] space-y-3">
            <h3 className="text-xs font-bold text-[#29252A] uppercase tracking-wider">
              Paystack Gateway Integration Settings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Public Key</label>
                <input
                  type="text"
                  readOnly
                  value="pk_test_pinktech_demo_982348102391"
                  className="w-full py-2 px-3 bg-gray-50 border rounded-xl font-mono text-gray-600"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Payment Mode</label>
                <input
                  type="text"
                  readOnly
                  value="Live & Test Card / USSD / Bank Transfer"
                  className="w-full py-2 px-3 bg-gray-50 border rounded-xl font-medium text-gray-600"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: STOCK ADJUSTMENT */}
      {/* ============================================================== */}
      {stockAdjustProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border-2 border-[#F8BBD0] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-[#29252A]">Update Inventory Level</h3>
              <button onClick={() => setStockAdjustProduct(null)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>

            <div>
              <span className="text-xs text-gray-500">Selected Product:</span>
              <p className="font-bold text-sm text-[#29252A]">{stockAdjustProduct.name}</p>
              <p className="text-xs text-gray-600 mt-1">Current Stock: <strong>{stockAdjustProduct.stockQuantity} units</strong></p>
            </div>

            <form onSubmit={handleConfirmStockAdjust} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Quantity Change (+ to add, - to subtract)
                </label>
                <input
                  type="number"
                  required
                  value={stockAdjustQty}
                  onChange={(e) => setStockAdjustQty(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Reason for Adjustment</label>
                <input
                  type="text"
                  required
                  value={stockAdjustReason}
                  onChange={(e) => setStockAdjustReason(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStockAdjustProduct(null)}
                  className="py-2 px-4 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557]"
                >
                  Save Stock Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: VIEW ORDER DETAILS */}
      {/* ============================================================== */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl border-2 border-[#F8BBD0] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="font-bold text-sm text-[#29252A]">Order #{viewingOrder.orderNumber}</span>
                <span className="text-xs text-gray-400 block">{new Date(viewingOrder.createdAt).toLocaleString()}</span>
              </div>
              <button onClick={() => setViewingOrder(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-[#FFF8FA] p-3 rounded-xl border border-[#F8BBD0]/40">
              <div>
                <span className="text-gray-400 font-semibold uppercase text-[10px] block">Customer</span>
                <span className="font-bold text-[#29252A] block">{viewingOrder.customerName}</span>
                <span className="text-gray-600 block">{viewingOrder.customerEmail}</span>
                <span className="text-gray-600 block font-mono">{viewingOrder.customerPhone}</span>
              </div>
              <div>
                <span className="text-gray-400 font-semibold uppercase text-[10px] block">Delivery Destination</span>
                <span className="text-gray-700 block">{viewingOrder.deliveryAddress}</span>
                <span className="text-gray-700 block">{viewingOrder.city}, {viewingOrder.state}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">Ordered Items</span>
              {viewingOrder.items.map((itm, i) => (
                <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-gray-100">
                  <span>{itm.name} (x{itm.quantity})</span>
                  <span className="font-bold font-mono">${(itm.price * itm.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t flex justify-between font-black text-sm text-[#29252A]">
              <span>Total Paid Amount:</span>
              <span className="text-[#E91E63]">${viewingOrder.totalAmount.toFixed(2)}</span>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => {
                  setPrintingOrder(viewingOrder);
                  setViewingOrder(null);
                }}
                className="py-2 px-4 rounded-xl text-xs font-bold text-[#E91E63] bg-[#FCE4EC] hover:bg-[#f8bbd0]"
              >
                Print Invoice
              </button>
              <button
                onClick={() => setViewingOrder(null)}
                className="py-2 px-4 rounded-xl text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: PRINTABLE TAX INVOICE */}
      {/* ============================================================== */}
      {printingOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-[#F8BBD0] p-8 shadow-2xl space-y-6 max-h-[95vh] overflow-y-auto">
            {/* Invoice Header */}
            <div className="flex items-center justify-between border-b-2 border-[#F8BBD0] pb-6">
              <div>
                <h2 className="text-2xl font-black text-[#29252A] font-heading">
                  Pink<span className="text-[#E91E63]">Tech</span> Electronics
                </h2>
                <p className="text-xs text-gray-500">Smart Technology. Better Living.</p>
                <p className="text-[11px] text-gray-400 mt-1">Plot 14, Victoria Island Tech Boulevard, Lagos</p>
              </div>
              <div className="text-right">
                <span className="text-xs uppercase font-extrabold text-[#E91E63] tracking-widest block">Official Tax Invoice</span>
                <span className="text-sm font-black font-mono text-[#29252A] block">{printingOrder.orderNumber}</span>
                <span className="text-xs text-gray-400 block">{new Date(printingOrder.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Invoice Billed To */}
            <div className="grid grid-cols-2 gap-6 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Invoice Billed To:</span>
                <p className="font-bold text-sm text-[#29252A]">{printingOrder.customerName}</p>
                <p className="text-gray-600">{printingOrder.customerEmail}</p>
                <p className="text-gray-600 font-mono">{printingOrder.customerPhone}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Shipping Address:</span>
                <p className="text-gray-700">{printingOrder.deliveryAddress}</p>
                <p className="text-gray-700">{printingOrder.city}, {printingOrder.state}</p>
                <span className="inline-block mt-1 font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded text-[10px] uppercase">
                  Payment Status: {printingOrder.paymentStatus}
                </span>
              </div>
            </div>

            {/* Line Items */}
            <table className="w-full text-left text-xs">
              <thead className="border-y border-gray-200 bg-[#FFF8FA] text-gray-600 font-bold">
                <tr>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {printingOrder.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-3 font-semibold text-[#29252A]">{item.name}</td>
                    <td className="py-3 px-3 text-center font-mono">{item.quantity}</td>
                    <td className="py-3 px-3 text-right font-mono">${item.price.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold">${(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="border-t pt-4 space-y-1.5 text-xs text-right max-w-xs ml-auto">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span className="font-mono">${printingOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery:</span>
                <span className="font-mono">${printingOrder.deliveryCharge.toFixed(2)}</span>
              </div>
              {printingOrder.discountAmount > 0 && (
                <div className="flex justify-between text-green-700 font-medium">
                  <span>Discount:</span>
                  <span className="font-mono">-${printingOrder.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-sm text-[#29252A] pt-2 border-t">
                <span>Total Amount:</span>
                <span className="text-[#E91E63] font-mono">${printingOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t flex justify-end gap-3">
              <button
                onClick={() => setPrintingOrder(null)}
                className="py-2 px-4 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="py-2 px-5 rounded-xl text-xs font-bold text-white bg-[#E91E63] hover:bg-[#d81557] flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" /> Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: CUSTOMER ORDER HISTORY */}
      {/* ============================================================== */}
      {viewingCustomerOrders && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white rounded-3xl border-2 border-[#F8BBD0] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-[#29252A]">
                  Order History for {viewingCustomerOrders.customer.name}
                </h3>
                <span className="text-xs text-gray-500">{viewingCustomerOrders.customer.email}</span>
              </div>
              <button onClick={() => setViewingCustomerOrders(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="space-y-3">
              {viewingCustomerOrders.orders.length === 0 ? (
                <p className="text-xs text-gray-400 py-6 text-center">No orders on record for this customer.</p>
              ) : (
                viewingCustomerOrders.orders.map((o) => (
                  <div key={o.id} className="p-3 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0]/50 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold font-mono text-[#E91E63]">{o.orderNumber}</span>
                      <span className="font-black">${o.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-gray-500">
                      <span>{new Date(o.createdAt).toLocaleDateString()}</span>
                      <span className="uppercase font-bold text-[10px]">{o.orderStatus}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setViewingCustomerOrders(null)}
                className="py-2 px-4 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
