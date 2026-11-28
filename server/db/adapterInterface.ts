import {
  User,
  Product,
  Category,
  Cart,
  Order,
  OrderStatus,
  PaymentStatus,
  Payment,
  Review,
  Discount,
  AdminInvitation,
  CustomerMessage,
  ChatMessage,
  StockMovement,
  AdminActivityLog,
  WebsiteContent,
} from '../types.js';

export interface ProductFilter {
  categoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  inStock?: boolean;
  sort?: string;
}

export interface IDatabaseService {
  providerName: 'mongodb' | 'postgresql' | 'memory';

  // System & Connection
  testConnection(): Promise<{ success: boolean; provider: string; message: string }>;
  seedInitialData(): Promise<void>;

  // Users
  createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User>;
  getUserById(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  countAdmins(): Promise<number>;
  listUsers(): Promise<User[]>;
  updateUser(id: string, updates: Partial<User>): Promise<User | null>;

  // Products
  getProducts(filter?: ProductFilter): Promise<Product[]>;
  getProductById(id: string): Promise<Product | null>;
  createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | null>;
  deleteProduct(id: string): Promise<boolean>;
  updateProductStock(id: string, quantityChange: number): Promise<Product | null>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | null>;
  createCategory(category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category>;
  updateCategory(id: string, updates: Partial<Category>): Promise<Category | null>;
  deleteCategory(id: string): Promise<boolean>;

  // Cart
  getCart(userId: string): Promise<Cart>;
  addToCart(userId: string, item: { productId: string; quantity: number }): Promise<Cart>;
  updateCartItem(userId: string, productId: string, quantity: number): Promise<Cart>;
  removeFromCart(userId: string, productId: string): Promise<Cart>;
  clearCart(userId: string): Promise<void>;

  // Orders
  createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order>;
  getOrderById(id: string): Promise<Order | null>;
  getOrderByNumber(orderNumber: string): Promise<Order | null>;
  getUserOrders(userId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  updateOrderStatus(id: string, status: OrderStatus, paymentStatus?: PaymentStatus): Promise<Order | null>;

  // Payments
  createPayment(payment: Omit<Payment, 'id' | 'createdAt'>): Promise<Payment>;
  getPaymentByReference(reference: string): Promise<Payment | null>;
  updatePaymentStatus(reference: string, status: PaymentStatus, channel?: string): Promise<Payment | null>;
  getAllPayments(): Promise<Payment[]>;

  // Reviews
  getProductReviews(productId: string): Promise<Review[]>;
  createReview(review: Omit<Review, 'id' | 'createdAt'>): Promise<Review>;
  getAllReviews(): Promise<Review[]>;
  deleteReview(id: string): Promise<boolean>;

  // Discounts
  getDiscountByCode(code: string): Promise<Discount | null>;
  getAllDiscounts(): Promise<Discount[]>;
  createDiscount(discount: Omit<Discount, 'id' | 'createdAt'>): Promise<Discount>;
  deleteDiscount(id: string): Promise<boolean>;

  // Admin Invitations (Strictly 2 admins rule)
  createAdminInvitation(invitation: Omit<AdminInvitation, 'id' | 'createdAt'>): Promise<AdminInvitation>;
  getAdminInvitation(inviteCode: string): Promise<AdminInvitation | null>;
  markAdminInvitationUsed(inviteCode: string): Promise<boolean>;
  getActiveAdminInvitation(): Promise<AdminInvitation | null>;

  // Customer Inquiries
  createCustomerMessage(msg: Omit<CustomerMessage, 'id' | 'createdAt'>): Promise<CustomerMessage>;
  getAllCustomerMessages(): Promise<CustomerMessage[]>;
  markMessageRead(id: string): Promise<boolean>;

  // Chatbot Sessions
  saveChatMessage(msg: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage>;
  getChatHistory(sessionId: string): Promise<ChatMessage[]>;
  getAllChatSessions(): Promise<{ sessionId: string; count: number; lastMessage: string; lastTime: string }[]>;

  // Customer Management
  suspendUser(id: string, isSuspended: boolean): Promise<User | null>;

  // Inventory & Stock Tracking
  recordStockMovement(movement: Omit<StockMovement, 'id' | 'timestamp'>): Promise<StockMovement>;
  getStockMovements(productId?: string): Promise<StockMovement[]>;

  // Activity & Audit Logs
  logAdminActivity(log: Omit<AdminActivityLog, 'id' | 'timestamp'>): Promise<AdminActivityLog>;
  getAdminActivityLogs(limit?: number): Promise<AdminActivityLog[]>;

  // Website CMS & Banners
  getWebsiteContent(): Promise<WebsiteContent>;
  updateWebsiteContent(content: Partial<WebsiteContent>): Promise<WebsiteContent>;

  // Admin Direct Provisioning (Strict 2 Admin Limit)
  provisionSecondAdmin(adminData: { name: string; email: string; phone: string; passwordHash: string }): Promise<User>;
}
