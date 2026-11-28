export type Role = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  adminSlot?: 1 | 2 | null;
  isVerified: boolean;
  isSuspended?: boolean;
  lastLogin?: string;
  mustChangePassword?: boolean;
  ordersCount?: number;
  totalSpent?: number;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  brand: string;
  categoryId: string;
  categoryName: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  specifications: Record<string, string>;
  rating: number;
  numReviews: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready_for_delivery'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  postalCode?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  orderStatus: OrderStatus;
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Discount {
  id: string;
  code: string;
  percentage?: number;
  fixedAmount?: number;
  minPurchase: number;
  isActive: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'restock' | 'sale' | 'adjustment';
  quantityChange: number;
  previousStock: number;
  newStock: number;
  adminName: string;
  reason?: string;
  timestamp: string;
}

export interface AdminActivityLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
}

export interface WebsiteContent {
  heroHeadline: string;
  heroSubtitle: string;
  heroImageUrl: string;
  promoTitle: string;
  promoSubtitle: string;
  promoImageUrl: string;
  aboutText: string;
  contactAddress: string;
  contactPhone: string;
  contactEmail: string;
  updatedAt: string;
}
