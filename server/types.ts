export type Role = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: Role;
  adminSlot?: 1 | 2 | null;
  isVerified: boolean;
  emailVerificationTokenHash?: string | null;
emailVerificationExpiresAt?: Date | string | null;
emailVerificationSentAt?: Date | string | null;
  isSuspended?: boolean;
  lastLogin?: string;
  mustChangePassword?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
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
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  updatedAt: string;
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

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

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
  updatedAt: string;
}

export interface Payment {
  id: string;
  reference: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  channel?: string;
  paidAt?: string;
  customerEmail: string;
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
  expiresAt?: string;
  createdAt: string;
}

export interface AdminInvitation {
  id: string;
  inviteCode: string;
  email: string;
  invitedByAdminId: string;
  isUsed: boolean;
  usedAt?: string;
  expiresAt: string;
  createdAt: string;
}

export interface CustomerMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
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
