import bcrypt from 'bcryptjs';
import { IDatabaseService, ProductFilter } from './adapterInterface.js';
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
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_DISCOUNTS } from '../seedData.js';

export class MemoryDatabaseService implements IDatabaseService {
  providerName: 'memory' = 'memory';

  private users: Map<string, User> = new Map();
  private products: Map<string, Product> = new Map();
  private categories: Map<string, Category> = new Map();
  private carts: Map<string, Cart> = new Map();
  private orders: Map<string, Order> = new Map();
  private payments: Map<string, Payment> = new Map();
  private reviews: Map<string, Review> = new Map();
  private discounts: Map<string, Discount> = new Map();
  private adminInvitations: Map<string, AdminInvitation> = new Map();
  private customerMessages: Map<string, CustomerMessage> = new Map();
  private chatMessages: ChatMessage[] = [];
  private stockMovements: StockMovement[] = [];
  private activityLogs: AdminActivityLog[] = [];
  private websiteContent: WebsiteContent;

  constructor() {
    this.websiteContent = {
      heroHeadline: "Discover the Future of Electronics.",
      heroSubtitle: "Explore premium televisions, wireless radios, immersive home theatre systems, and smart soundbars crafted for luxury and acoustic perfection.",
      heroImageUrl: "/src/assets/images/electronics_hero_bg_1794302041059.jpg",
      promoTitle: "Cinema-Grade Acoustic Excellence",
      promoSubtitle: "Transform your living space with our PinkTech 7.1.4 Dolby Atmos Home Theatre System.",
      promoImageUrl: "/src/assets/images/home_theatre_banner_1794302077458.jpg",
      aboutText: "PinkTech Electronics is a premier purveyor of cutting-edge audiovisual systems, smart TVs, high-fidelity soundbars, and retro-modern radios.",
      contactAddress: "Plot 14, Victoria Island Tech Boulevard, Lagos, Nigeria",
      contactPhone: "+234 800 7465 8324",
      contactEmail: "concierge@pinktech.com",
      updatedAt: new Date().toISOString(),
    };
    this.seedInitialData();
  }

  async testConnection(): Promise<{ success: boolean; provider: string; message: string }> {
    return {
      success: true,
      provider: 'memory (Embedded High-Speed Store)',
      message: 'Embedded storage engine active and synchronized. Ready for instant transactions.',
    };
  }

  async seedInitialData(): Promise<void> {
    if (this.categories.size === 0) {
      for (const cat of SEED_CATEGORIES) {
        this.categories.set(cat.id, { ...cat });
      }
    }
    if (this.products.size === 0) {
      for (const prod of SEED_PRODUCTS) {
        this.products.set(prod.id, { ...prod });
      }
    }
    if (this.discounts.size === 0) {
      for (const disc of SEED_DISCOUNTS) {
        this.discounts.set(disc.code.toUpperCase(), { ...disc });
      }
    }

    // STRICT REQUIREMENT: Auto-provision Root Administrator 1 with ADMIN_INITIAL_PASSWORD (419222)
    const adminCount = await this.countAdmins();
    if (adminCount === 0) {
      const initialAdminPassword = process.env.ADMIN_INITIAL_PASSWORD || '419222';
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(initialAdminPassword, salt);
      const now = new Date().toISOString();

      const admin1: User = {
        id: 'admin-root-01',
        name: 'Root Administrator',
        email: 'admin@pinktech.com',
        phone: '+234 800 000 0001',
        passwordHash,
        role: 'admin',
        adminSlot: 1,
        isVerified: true,
        isSuspended: false,
        mustChangePassword: true,
        lastLogin: new Date(Date.now() - 3600000).toISOString(),
        createdAt: now,
        updatedAt: now,
      };
      this.users.set(admin1.id, admin1);
      console.log('[MemoryDB] Administrator 1 provisioned automatically (admin@pinktech.com).');

      // Add initial system log
      this.activityLogs.push({
        id: 'log-boot-01',
        adminId: admin1.id,
        adminName: admin1.name,
        action: 'SYSTEM_BOOT',
        details: 'PinkTech Electronics management system initialized with secure 2-administrator limit.',
        ipAddress: '127.0.0.1',
        timestamp: now,
      });
    }

    // Seed sample customers for the Customers module if none exist
    if (this.users.size <= 1) {
      const custSalt = bcrypt.genSaltSync(10);
      const custHash = bcrypt.hashSync('Password123!', custSalt);
      const sampleCustomers: User[] = [
        {
          id: 'cust-001',
          name: 'David Okon',
          email: 'david.okon@example.com',
          phone: '+234 802 334 5567',
          passwordHash: custHash,
          role: 'customer',
          isVerified: true,
          isSuspended: false,
          createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 15 * 86400000).toISOString(),
        },
        {
          id: 'cust-002',
          name: 'Amara Chioma',
          email: 'amara.chioma@example.com',
          phone: '+234 803 112 4490',
          passwordHash: custHash,
          role: 'customer',
          isVerified: true,
          isSuspended: false,
          createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 30 * 86400000).toISOString(),
        },
        {
          id: 'cust-003',
          name: 'Tunde Bakare',
          email: 'tunde.bakare@example.com',
          phone: '+234 809 778 9912',
          passwordHash: custHash,
          role: 'customer',
          isVerified: true,
          isSuspended: false,
          createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 45 * 86400000).toISOString(),
        },
      ];
      for (const c of sampleCustomers) {
        this.users.set(c.id, c);
      }

      // Seed sample orders & payments for rich dashboard visibility
      const sampleOrder1: Order = {
        id: 'ord-1001',
        orderNumber: 'PKT-ORD-2025-1001',
        userId: 'cust-001',
        customerName: 'David Okon',
        customerEmail: 'david.okon@example.com',
        customerPhone: '+234 802 334 5567',
        deliveryAddress: '24 Admiralty Way, Lekki Phase 1',
        city: 'Lagos',
        state: 'Lagos',
        items: [
          {
            productId: 'pink-oled-65',
            name: 'PinkTech 65" 4K QD-OLED Cinema TV',
            price: 1899.99,
            image: '/src/assets/images/electronics_hero_bg_1794302041059.jpg',
            quantity: 1,
          },
        ],
        subtotal: 1899.99,
        deliveryCharge: 0,
        discountAmount: 0,
        totalAmount: 1899.99,
        paymentMethod: 'paystack',
        paymentStatus: 'completed',
        paymentReference: 'pstk_ref_9823184912',
        orderStatus: 'delivered',
        createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      };
      this.orders.set(sampleOrder1.id, sampleOrder1);
      this.payments.set(sampleOrder1.paymentReference!, {
        id: 'pay-001',
        reference: sampleOrder1.paymentReference!,
        orderId: sampleOrder1.id,
        userId: 'cust-001',
        amount: 1899.99,
        currency: 'USD',
        status: 'completed',
        channel: 'card',
        paidAt: sampleOrder1.createdAt,
        customerEmail: 'david.okon@example.com',
        createdAt: sampleOrder1.createdAt,
      });

      const sampleOrder2: Order = {
        id: 'ord-1002',
        orderNumber: 'PKT-ORD-2025-1002',
        userId: 'cust-002',
        customerName: 'Amara Chioma',
        customerEmail: 'amara.chioma@example.com',
        customerPhone: '+234 803 112 4490',
        deliveryAddress: '8 Wuse 2 Crescent',
        city: 'Abuja',
        state: 'FCT',
        items: [
          {
            productId: 'pink-theatre-714',
            name: 'PinkTech 7.1.4 Dolby Atmos Home Theatre System',
            price: 1299.99,
            image: '/src/assets/images/home_theatre_banner_1794302077458.jpg',
            quantity: 1,
          },
        ],
        subtotal: 1299.99,
        deliveryCharge: 15,
        discountAmount: 50,
        totalAmount: 1264.99,
        paymentMethod: 'paystack',
        paymentStatus: 'pending',
        paymentReference: 'pstk_ref_pending_44921',
        orderStatus: 'pending',
        createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      };
      this.orders.set(sampleOrder2.id, sampleOrder2);
      this.payments.set(sampleOrder2.paymentReference!, {
        id: 'pay-002',
        reference: sampleOrder2.paymentReference!,
        orderId: sampleOrder2.id,
        userId: 'cust-002',
        amount: 1264.99,
        currency: 'USD',
        status: 'pending',
        channel: 'card',
        customerEmail: 'amara.chioma@example.com',
        createdAt: sampleOrder2.createdAt,
      });
    }

    // Seed initial stock movement log
    if (this.stockMovements.length === 0) {
      this.stockMovements.push({
        id: 'sm-001',
        productId: 'pink-oled-65',
        productName: 'PinkTech 65" 4K QD-OLED Cinema TV',
        type: 'restock',
        quantityChange: 15,
        previousStock: 0,
        newStock: 15,
        adminName: 'Root Administrator',
        reason: 'Initial inventory intake from manufacturer shipment',
        timestamp: new Date(Date.now() - 10 * 86400000).toISOString(),
      });
    }
  }

  // --- Users ---
  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    // If attempting to create an admin, strictly enforce MAX 2 ADMINS at the database level!
    if (userData.role === 'admin') {
      const currentAdminCount = await this.countAdmins();
      if (currentAdminCount >= 2) {
        throw new Error('Registration rejected: Maximum of two administrator accounts allowed.');
      }
    }

    const id = 'user-' + Math.random().toString(36).substring(2, 10);
    const now = new Date().toISOString();
    const newUser: User = {
      ...userData,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  async getUserById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const cleanEmail = email.trim().toLowerCase();
    for (const u of this.users.values()) {
      if (u.email.toLowerCase() === cleanEmail) {
        return u;
      }
    }
    return null;
  }

  async countAdmins(): Promise<number> {
    let count = 0;
    for (const u of this.users.values()) {
      if (u.role === 'admin') count++;
    }
    return count;
  }

  async listUsers(): Promise<User[]> {
    return Array.from(this.users.values()).map(u => {
      // Omit passwordHash for safety in listings
      const { passwordHash: _, ...rest } = u;
      return rest as User;
    });
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const existing = this.users.get(id);
    if (!existing) return null;
    const updated: User = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, updated);
    return updated;
  }

  // --- Products ---
  async getProducts(filter?: ProductFilter): Promise<Product[]> {
    let results = Array.from(this.products.values());

    if (filter) {
      if (filter.categoryId) {
        results = results.filter(p => p.categoryId === filter.categoryId);
      }
      if (filter.search) {
        const q = filter.search.toLowerCase();
        results = results.filter(
          p =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.categoryName.toLowerCase().includes(q)
        );
      }
      if (filter.minPrice !== undefined) {
        results = results.filter(p => (p.discountPrice ?? p.price) >= (filter.minPrice ?? 0));
      }
      if (filter.maxPrice !== undefined) {
        results = results.filter(p => (p.discountPrice ?? p.price) <= (filter.maxPrice ?? Infinity));
      }
      if (filter.featured) {
        results = results.filter(p => p.isFeatured);
      }
      if (filter.bestSeller) {
        results = results.filter(p => p.isBestSeller);
      }
      if (filter.newArrival) {
        results = results.filter(p => p.isNewArrival);
      }
      if (filter.inStock) {
        results = results.filter(p => p.isAvailable && p.stockQuantity > 0);
      }

      // Sorting
      if (filter.sort === 'price-low') {
        results.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
      } else if (filter.sort === 'price-high') {
        results.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
      } else if (filter.sort === 'rating') {
        results.sort((a, b) => b.rating - a.rating);
      } else if (filter.sort === 'name') {
        results.sort((a, b) => a.name.localeCompare(b.name));
      } else {
        // default newest
        results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    }

    return results;
  }

  async getProductById(id: string): Promise<Product | null> {
    return this.products.get(id) || null;
  }

  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const id = 'prod-' + Math.random().toString(36).substring(2, 10);
    const now = new Date().toISOString();
    const newProd: Product = {
      ...productData,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.products.set(id, newProd);

    // Update category product count
    const cat = this.categories.get(newProd.categoryId);
    if (cat) {
      cat.productCount = (cat.productCount || 0) + 1;
    }

    return newProd;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const existing = this.products.get(id);
    if (!existing) return null;
    const updated: Product = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const existing = this.products.get(id);
    if (!existing) return false;
    this.products.delete(id);

    const cat = this.categories.get(existing.categoryId);
    if (cat && cat.productCount && cat.productCount > 0) {
      cat.productCount--;
    }
    return true;
  }

  async updateProductStock(id: string, quantityChange: number): Promise<Product | null> {
    const prod = this.products.get(id);
    if (!prod) return null;
    const newStock = Math.max(0, prod.stockQuantity + quantityChange);
    prod.stockQuantity = newStock;
    prod.isAvailable = newStock > 0;
    prod.updatedAt = new Date().toISOString();
    this.products.set(id, prod);
    return prod;
  }

  // --- Categories ---
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategoryById(id: string): Promise<Category | null> {
    return this.categories.get(id) || null;
  }

  async createCategory(catData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    const id = 'cat-' + Math.random().toString(36).substring(2, 10);
    const now = new Date().toISOString();
    const newCat: Category = {
      ...catData,
      id,
      productCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.categories.set(id, newCat);
    return newCat;
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    const existing = this.categories.get(id);
    if (!existing) return null;
    const updated: Category = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  // --- Cart ---
  async getCart(userId: string): Promise<Cart> {
    let cart = this.carts.get(userId);
    if (!cart) {
      cart = {
        userId,
        items: [],
        updatedAt: new Date().toISOString(),
      };
      this.carts.set(userId, cart);
    }
    return cart;
  }

  async addToCart(userId: string, item: { productId: string; quantity: number }): Promise<Cart> {
    const cart = await this.getCart(userId);
    const prod = await this.getProductById(item.productId);
    if (!prod) throw new Error('Product not found');
    if (prod.stockQuantity < 1) throw new Error('Product is currently out of stock');

    const existingItem = cart.items.find(i => i.productId === item.productId);
    const effectivePrice = prod.discountPrice ?? prod.price;

    if (existingItem) {
      existingItem.quantity = Math.min(prod.stockQuantity, existingItem.quantity + item.quantity);
      existingItem.stock = prod.stockQuantity;
      existingItem.price = effectivePrice;
    } else {
      cart.items.push({
        productId: prod.id,
        name: prod.name,
        price: effectivePrice,
        image: prod.images[0] || '',
        quantity: Math.min(prod.stockQuantity, item.quantity),
        stock: prod.stockQuantity,
      });
    }
    cart.updatedAt = new Date().toISOString();
    this.carts.set(userId, cart);
    return cart;
  }

  async updateCartItem(userId: string, productId: string, quantity: number): Promise<Cart> {
    const cart = await this.getCart(userId);
    if (quantity <= 0) {
      cart.items = cart.items.filter(i => i.productId !== productId);
    } else {
      const item = cart.items.find(i => i.productId === productId);
      const prod = await this.getProductById(productId);
      if (item && prod) {
        item.quantity = Math.min(prod.stockQuantity, quantity);
        item.stock = prod.stockQuantity;
      }
    }
    cart.updatedAt = new Date().toISOString();
    this.carts.set(userId, cart);
    return cart;
  }

  async removeFromCart(userId: string, productId: string): Promise<Cart> {
    const cart = await this.getCart(userId);
    cart.items = cart.items.filter(i => i.productId !== productId);
    cart.updatedAt = new Date().toISOString();
    this.carts.set(userId, cart);
    return cart;
  }

  async clearCart(userId: string): Promise<void> {
    this.carts.set(userId, {
      userId,
      items: [],
      updatedAt: new Date().toISOString(),
    });
  }

  // --- Orders ---
  async createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    const id = 'ord-' + Math.random().toString(36).substring(2, 10);
    const now = new Date().toISOString();
    const newOrder: Order = {
      ...orderData,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async getOrderById(id: string): Promise<Order | null> {
    return this.orders.get(id) || null;
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | null> {
    for (const ord of this.orders.values()) {
      if (ord.orderNumber.toLowerCase() === orderNumber.toLowerCase()) {
        return ord;
      }
    }
    return null;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(o => o.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async updateOrderStatus(id: string, status: OrderStatus, paymentStatus?: PaymentStatus): Promise<Order | null> {
    const ord = this.orders.get(id);
    if (!ord) return null;
    ord.orderStatus = status;
    if (paymentStatus) {
      ord.paymentStatus = paymentStatus;
    }
    ord.updatedAt = new Date().toISOString();
    this.orders.set(id, ord);
    return ord;
  }

  // --- Payments ---
  async createPayment(paymentData: Omit<Payment, 'id' | 'createdAt'>): Promise<Payment> {
    const id = 'pay-' + Math.random().toString(36).substring(2, 10);
    const newPayment: Payment = {
      ...paymentData,
      id,
      createdAt: new Date().toISOString(),
    };
    this.payments.set(paymentData.reference, newPayment);
    return newPayment;
  }

  async getPaymentByReference(reference: string): Promise<Payment | null> {
    return this.payments.get(reference) || null;
  }

  async updatePaymentStatus(reference: string, status: PaymentStatus, channel?: string): Promise<Payment | null> {
    const p = this.payments.get(reference);
    if (!p) return null;
    p.status = status;
    if (channel) p.channel = channel;
    if (status === 'completed') {
      p.paidAt = new Date().toISOString();
    }
    this.payments.set(reference, p);
    return p;
  }

  async getAllPayments(): Promise<Payment[]> {
    return Array.from(this.payments.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  // --- Reviews ---
  async getProductReviews(productId: string): Promise<Review[]> {
    return Array.from(this.reviews.values())
      .filter(r => r.productId === productId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createReview(reviewData: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
    const id = 'rev-' + Math.random().toString(36).substring(2, 10);
    const newReview: Review = {
      ...reviewData,
      id,
      createdAt: new Date().toISOString(),
    };
    this.reviews.set(id, newReview);

    // Update product rating and reviews count
    const prodReviews = await this.getProductReviews(reviewData.productId);
    const prod = this.products.get(reviewData.productId);
    if (prod) {
      const sum = prodReviews.reduce((acc, r) => acc + r.rating, 0);
      prod.rating = parseFloat((sum / prodReviews.length).toFixed(1));
      prod.numReviews = prodReviews.length;
      this.products.set(prod.id, prod);
    }

    return newReview;
  }

  async getAllReviews(): Promise<Review[]> {
    return Array.from(this.reviews.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async deleteReview(id: string): Promise<boolean> {
    return this.reviews.delete(id);
  }

  // --- Discounts ---
  async getDiscountByCode(code: string): Promise<Discount | null> {
    return this.discounts.get(code.toUpperCase()) || null;
  }

  async getAllDiscounts(): Promise<Discount[]> {
    return Array.from(this.discounts.values());
  }

  async createDiscount(discData: Omit<Discount, 'id' | 'createdAt'>): Promise<Discount> {
    const id = 'disc-' + Math.random().toString(36).substring(2, 10);
    const newDisc: Discount = {
      ...discData,
      id,
      code: discData.code.toUpperCase(),
      createdAt: new Date().toISOString(),
    };
    this.discounts.set(newDisc.code, newDisc);
    return newDisc;
  }

  async deleteDiscount(id: string): Promise<boolean> {
    for (const [code, disc] of this.discounts.entries()) {
      if (disc.id === id) {
        this.discounts.delete(code);
        return true;
      }
    }
    return false;
  }

  // --- Admin Invitations (Strictly 2 admins max) ---
  async createAdminInvitation(invData: Omit<AdminInvitation, 'id' | 'createdAt'>): Promise<AdminInvitation> {
    const currentAdmins = await this.countAdmins();
    if (currentAdmins >= 2) {
      throw new Error('Cannot issue admin invitation: Platform already has the maximum of two administrators.');
    }

    const id = 'inv-' + Math.random().toString(36).substring(2, 10);
    const newInv: AdminInvitation = {
      ...invData,
      id,
      createdAt: new Date().toISOString(),
    };
    this.adminInvitations.set(newInv.inviteCode, newInv);
    return newInv;
  }

  async getAdminInvitation(inviteCode: string): Promise<AdminInvitation | null> {
    return this.adminInvitations.get(inviteCode) || null;
  }

  async markAdminInvitationUsed(inviteCode: string): Promise<boolean> {
    const inv = this.adminInvitations.get(inviteCode);
    if (!inv) return false;
    inv.isUsed = true;
    inv.usedAt = new Date().toISOString();
    this.adminInvitations.set(inviteCode, inv);
    return true;
  }

  async getActiveAdminInvitation(): Promise<AdminInvitation | null> {
    for (const inv of this.adminInvitations.values()) {
      if (!inv.isUsed && new Date(inv.expiresAt).getTime() > Date.now()) {
        return inv;
      }
    }
    return null;
  }

  // --- Customer Inquiries ---
  async createCustomerMessage(msgData: Omit<CustomerMessage, 'id' | 'createdAt'>): Promise<CustomerMessage> {
    const id = 'msg-' + Math.random().toString(36).substring(2, 10);
    const newMsg: CustomerMessage = {
      ...msgData,
      id,
      createdAt: new Date().toISOString(),
    };
    this.customerMessages.set(id, newMsg);
    return newMsg;
  }

  async getAllCustomerMessages(): Promise<CustomerMessage[]> {
    return Array.from(this.customerMessages.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async markMessageRead(id: string): Promise<boolean> {
    const msg = this.customerMessages.get(id);
    if (!msg) return false;
    msg.isRead = true;
    this.customerMessages.set(id, msg);
    return true;
  }

  // --- Chat Messages ---
  async saveChatMessage(msgData: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage> {
    const id = 'chat-' + Math.random().toString(36).substring(2, 10);
    const newMsg: ChatMessage = {
      ...msgData,
      id,
      timestamp: new Date().toISOString(),
    };
    this.chatMessages.push(newMsg);
    return newMsg;
  }

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    return this.chatMessages.filter(m => m.sessionId === sessionId);
  }

  async getAllChatSessions(): Promise<{ sessionId: string; count: number; lastMessage: string; lastTime: string }[]> {
    const map = new Map<string, { count: number; lastMessage: string; lastTime: string }>();
    for (const m of this.chatMessages) {
      const existing = map.get(m.sessionId) || { count: 0, lastMessage: '', lastTime: '' };
      existing.count++;
      existing.lastMessage = m.content;
      existing.lastTime = m.timestamp;
      map.set(m.sessionId, existing);
    }
    return Array.from(map.entries()).map(([sessionId, val]) => ({
      sessionId,
      ...val,
    }));
  }

  // --- Customer Management ---
  async suspendUser(id: string, isSuspended: boolean): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) return null;
    if (user.role === 'admin') {
      throw new Error('Administrators cannot be suspended.');
    }
    const updated: User = {
      ...user,
      isSuspended,
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, updated);
    return updated;
  }

  // --- Inventory & Stock Tracking ---
  async recordStockMovement(movement: Omit<StockMovement, 'id' | 'timestamp'>): Promise<StockMovement> {
    const id = 'sm-' + Math.random().toString(36).substring(2, 10);
    const newMovement: StockMovement = {
      ...movement,
      id,
      timestamp: new Date().toISOString(),
    };
    this.stockMovements.unshift(newMovement);
    return newMovement;
  }

  async getStockMovements(productId?: string): Promise<StockMovement[]> {
    if (productId) {
      return this.stockMovements.filter((m) => m.productId === productId);
    }
    return this.stockMovements;
  }

  // --- Activity & Audit Logs ---
  async logAdminActivity(logData: Omit<AdminActivityLog, 'id' | 'timestamp'>): Promise<AdminActivityLog> {
    const id = 'log-' + Math.random().toString(36).substring(2, 10);
    const newLog: AdminActivityLog = {
      ...logData,
      id,
      timestamp: new Date().toISOString(),
    };
    this.activityLogs.unshift(newLog);
    return newLog;
  }

  async getAdminActivityLogs(limit = 100): Promise<AdminActivityLog[]> {
    return this.activityLogs.slice(0, limit);
  }

  // --- Website CMS & Banners ---
  async getWebsiteContent(): Promise<WebsiteContent> {
    return this.websiteContent;
  }

  async updateWebsiteContent(content: Partial<WebsiteContent>): Promise<WebsiteContent> {
    this.websiteContent = {
      ...this.websiteContent,
      ...content,
      updatedAt: new Date().toISOString(),
    };
    return this.websiteContent;
  }

  // --- Admin Direct Provisioning (Strict 2 Admin Limit) ---
  async provisionSecondAdmin(adminData: {
    name: string;
    email: string;
    phone: string;
    passwordHash: string;
  }): Promise<User> {
    const adminCount = await this.countAdmins();
    if (adminCount >= 2) {
      throw new Error('Administrator capacity reached. Maximum of two administrators allowed.');
    }

    const existing = await this.getUserByEmail(adminData.email);
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const id = 'admin-ops-02';
    const now = new Date().toISOString();
    const secondAdmin: User = {
      id,
      name: adminData.name.trim(),
      email: adminData.email.trim().toLowerCase(),
      phone: adminData.phone.trim(),
      passwordHash: adminData.passwordHash,
      role: 'admin',
      adminSlot: 2,
      isVerified: true,
      isSuspended: false,
      mustChangePassword: true,
      createdAt: now,
      updatedAt: now,
    };

    this.users.set(secondAdmin.id, secondAdmin);
    return secondAdmin;
  }
}
