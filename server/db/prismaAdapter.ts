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
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

let cachedPrismaClient: PrismaClient | null = null;

function loadPrismaInstance(): PrismaClient | null {
  if (cachedPrismaClient) return cachedPrismaClient;

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    console.error('DATABASE_URL is missing. Cannot initialize PostgreSQL.');
    return null;
  }

  try {
    const adapter = new PrismaPg({ connectionString });

    cachedPrismaClient = new PrismaClient({ adapter });

    return cachedPrismaClient;
  } catch (error) {
    console.error('Failed to initialize Prisma PostgreSQL client:', error);
    return null;
  }
}

export class PrismaPostgresDatabaseService implements IDatabaseService {
  providerName: 'postgresql' = 'postgresql';
  private prisma: any = null;
  private isConnected = false;

  constructor() {
  this.prisma = loadPrismaInstance();
}

  private async getClient() {
    if (!this.prisma) {
      this.prisma = await loadPrismaInstance();
    }
    return this.prisma;
  }

  async testConnection(): Promise<{ success: boolean; provider: string; message: string }> {
    if (!this.prisma) {
      return {
        success: false,
        provider: 'postgresql',
        message: 'Prisma client could not be instantiated. Check DATABASE_URL in .env.',
      };
    }
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      this.isConnected = true;
      return {
        success: true,
        provider: 'postgresql',
        message: 'Prisma ORM successfully connected to PostgreSQL database.',
      };
    } catch (err) {
      return {
        success: false,
        provider: 'postgresql',
        message: `PostgreSQL connection error: ${(err as Error).message}`,
      };
    }
  }

  async seedInitialData(): Promise<void> {
    if (!this.prisma) return;
    try {
      const catCount = await this.prisma.category.count();
      if (catCount === 0) {
        for (const cat of SEED_CATEGORIES) {
          await this.prisma.category.create({
            data: {
              id: cat.id,
              name: cat.name,
              slug: cat.slug,
              description: cat.description,
              image: cat.image,
              productCount: cat.productCount || 0,
            },
          });
        }
      }

      const prodCount = await this.prisma.product.count();
      if (prodCount === 0) {
        for (const prod of SEED_PRODUCTS) {
          await this.prisma.product.create({
            data: {
              id: prod.id,
              name: prod.name,
              slug: prod.slug,
              description: prod.description,
              images: prod.images,
              brand: prod.brand,
              categoryId: prod.categoryId,
              categoryName: prod.categoryName,
              price: prod.price,
              discountPrice: prod.discountPrice,
              stockQuantity: prod.stockQuantity,
              specifications: prod.specifications,
              rating: prod.rating,
              numReviews: prod.numReviews,
              isAvailable: prod.isAvailable,
              isFeatured: prod.isFeatured,
              isBestSeller: prod.isBestSeller,
              isNewArrival: prod.isNewArrival,
            },
          });
        }
      }

      const discCount = await this.prisma.discount.count();
      if (discCount === 0) {
        for (const disc of SEED_DISCOUNTS) {
          await this.prisma.discount.create({
            data: {
              id: disc.id,
              code: disc.code,
              percentage: disc.percentage,
              fixedAmount: disc.fixedAmount,
              minPurchase: disc.minPurchase,
              isActive: disc.isActive,
            },
          });
        }
      }
        } catch (err) {
      console.error(
        '[Prisma] Database seeding failed:',
        (err as Error).message
      );
      throw err;
    }
  }

  // Users
  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    if (userData.role === 'admin') {
      const count = await this.countAdmins();
      if (count >= 2) {
        throw new Error('Registration rejected: Maximum of two administrator accounts allowed.');
      }
    }
    const created = await this.prisma.user.create({
      data: {
        name: userData.name,
        email: userData.email.toLowerCase(),
        phone: userData.phone,
        passwordHash: userData.passwordHash,
        role: userData.role,
        adminSlot: userData.adminSlot,
        isVerified: userData.isVerified,
        emailVerificationTokenHash: userData.emailVerificationTokenHash ?? null,
        emailVerificationExpiresAt: userData.emailVerificationExpiresAt ?? null,
        emailVerificationSentAt: userData.emailVerificationSentAt ?? null,
      },
    });
    return {
      ...created,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  async getUserById(id: string): Promise<User | null> {
    const u = await this.prisma.user.findUnique({ where: { id } });
    if (!u) return null;
    return {
      ...u,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    };
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const u = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!u) return null;
    return {
      ...u,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    };
  }

  async countAdmins(): Promise<number> {
    return this.prisma.user.count({ where: { role: 'admin' } });
  }
  async listUsers(): Promise<User[]> {
    const list = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        adminSlot: true,
        isVerified: true,
        emailVerificationTokenHash: true,
        emailVerificationExpiresAt: true,
        emailVerificationSentAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return list.map((u: any) => ({
      ...u,
      passwordHash: '',
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    }));
  }


  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const u = await this.prisma.user.update({
      where: { id },
      data: updates,
    });
    return {
      ...u,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    };
  }

  // Products
  async getProducts(filter?: ProductFilter): Promise<Product[]> {
    const where: any = {};
    if (filter) {
      if (filter.categoryId) where.categoryId = filter.categoryId;
      if (filter.search) {
        where.OR = [
          { name: { contains: filter.search, mode: 'insensitive' } },
          { brand: { contains: filter.search, mode: 'insensitive' } },
          { description: { contains: filter.search, mode: 'insensitive' } },
        ];
      }
      if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
        where.price = {};
        if (filter.minPrice !== undefined) where.price.gte = filter.minPrice;
        if (filter.maxPrice !== undefined) where.price.lte = filter.maxPrice;
      }
      if (filter.featured) where.isFeatured = true;
      if (filter.bestSeller) where.isBestSeller = true;
      if (filter.newArrival) where.isNewArrival = true;
      if (filter.inStock) {
        where.isAvailable = true;
        where.stockQuantity = { gt: 0 };
      }
    }

    let orderBy: any = { createdAt: 'desc' };
    if (filter?.sort === 'price-low') orderBy = { price: 'asc' };
    else if (filter?.sort === 'price-high') orderBy = { price: 'desc' };
    else if (filter?.sort === 'rating') orderBy = { rating: 'desc' };
    else if (filter?.sort === 'name') orderBy = { name: 'asc' };

    const items = await this.prisma.product.findMany({ where, orderBy });
    return items.map((p: any) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));
  }

  async getProductById(id: string): Promise<Product | null> {
    const p = await this.prisma.product.findUnique({ where: { id } });
    if (!p) return null;
    return {
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }

  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const p = await this.prisma.product.create({ data: productData });
    await this.prisma.category.update({
      where: { id: productData.categoryId },
      data: { productCount: { increment: 1 } },
    });
    return {
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const p = await this.prisma.product.update({ where: { id }, data: updates });
    return {
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }

  async deleteProduct(id: string): Promise<boolean> {
    const p = await this.prisma.product.delete({ where: { id } });
    if (p) {
      await this.prisma.category.update({
        where: { id: p.categoryId },
        data: { productCount: { decrement: 1 } },
      });
      return true;
    }
    return false;
  }

  async updateProductStock(id: string, quantityChange: number): Promise<Product | null> {
    const current = await this.getProductById(id);
    if (!current) return null;
    const newStock = Math.max(0, current.stockQuantity + quantityChange);
    return this.updateProduct(id, {
      stockQuantity: newStock,
      isAvailable: newStock > 0,
    });
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    const cats = await this.prisma.category.findMany();
    return cats.map((c: any) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));
  }

  async getCategoryById(id: string): Promise<Category | null> {
    const c = await this.prisma.category.findUnique({ where: { id } });
    if (!c) return null;
    return {
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    };
  }

  async createCategory(catData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    const c = await this.prisma.category.create({ data: catData });
    return {
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    };
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    const c = await this.prisma.category.update({ where: { id }, data: updates });
    return {
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    };
  }

  async deleteCategory(id: string): Promise<boolean> {
    await this.prisma.category.delete({ where: { id } });
    return true;
  }

  // Cart
  async getCart(userId: string): Promise<Cart> {
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: { items: true },
    });
    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
        include: { items: true },
      });
    }
    return {
      userId: cart.userId,
      items: cart.items || [],
      updatedAt: cart.updatedAt.toISOString(),
    };
  }

  async addToCart(userId: string, item: { productId: string; quantity: number }): Promise<Cart> {
    const prod = await this.getProductById(item.productId);
    if (!prod) throw new Error('Product not found');
    if (prod.stockQuantity < 1) throw new Error('Product out of stock');

    const effectivePrice = prod.discountPrice ?? prod.price;
    const cart = await this.prisma.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });

    const existingItem = await this.prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId: item.productId },
    });

    if (existingItem) {
      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: Math.min(prod.stockQuantity, existingItem.quantity + item.quantity),
          price: effectivePrice,
          stock: prod.stockQuantity,
        },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: prod.id,
          name: prod.name,
          price: effectivePrice,
          image: prod.images[0] || '',
          quantity: Math.min(prod.stockQuantity, item.quantity),
          stock: prod.stockQuantity,
        },
      });
    }

    return this.getCart(userId);
  }

  async updateCartItem(userId: string, productId: string, quantity: number): Promise<Cart> {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      if (quantity <= 0) {
        await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
      } else {
        const prod = await this.getProductById(productId);
        if (prod) {
          await this.prisma.cartItem.updateMany({
            where: { cartId: cart.id, productId },
            data: { quantity: Math.min(prod.stockQuantity, quantity), stock: prod.stockQuantity },
          });
        }
      }
    }
    return this.getCart(userId);
  }

  async removeFromCart(userId: string, productId: string): Promise<Cart> {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
    }
    return this.getCart(userId);
  }

  async clearCart(userId: string): Promise<void> {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
  }

  // Orders
  async createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    const { items, ...orderBase } = orderData;
    const created = await this.prisma.order.create({
      data: {
        ...orderBase,
        items: {
          create: items.map(i => ({
            productId: i.productId,
            name: i.name,
            price: i.price,
            image: i.image,
            quantity: i.quantity,
          })),
        },
      },
      include: { items: true },
    });
    return {
      ...created,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  async getOrderById(id: string): Promise<Order | null> {
    const o = await this.prisma.order.findUnique({ where: { id }, include: { items: true } });
    if (!o) return null;
    return {
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    };
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | null> {
    const o = await this.prisma.order.findUnique({ where: { orderNumber }, include: { items: true } });
    if (!o) return null;
    return {
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    };
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    const list = await this.prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((o: any) => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    }));
  }

  async getAllOrders(): Promise<Order[]> {
    const list = await this.prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((o: any) => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    }));
  }

  async updateOrderStatus(id: string, status: OrderStatus, paymentStatus?: PaymentStatus): Promise<Order | null> {
    const data: any = { orderStatus: status };
    if (paymentStatus) data.paymentStatus = paymentStatus;
    const o = await this.prisma.order.update({ where: { id }, data, include: { items: true } });
    return {
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    };
  }

  // Payments
  async createPayment(paymentData: Omit<Payment, 'id' | 'createdAt'>): Promise<Payment> {
    const p = await this.prisma.payment.create({ data: paymentData });
    return {
      ...p,
      createdAt: p.createdAt.toISOString(),
    };
  }

  async getPaymentByReference(reference: string): Promise<Payment | null> {
    const p = await this.prisma.payment.findUnique({ where: { reference } });
    if (!p) return null;
    return {
      ...p,
      createdAt: p.createdAt.toISOString(),
    };
  }

  async updatePaymentStatus(reference: string, status: PaymentStatus, channel?: string): Promise<Payment | null> {
    const data: any = { status };
    if (channel) data.channel = channel;
    if (status === 'completed') data.paidAt = new Date();
    const p = await this.prisma.payment.update({ where: { reference }, data });
    return {
      ...p,
      createdAt: p.createdAt.toISOString(),
    };
  }

  async getAllPayments(): Promise<Payment[]> {
    const list = await this.prisma.payment.findMany({ orderBy: { createdAt: 'desc' } });
    return list.map((p: any) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
    }));
  }

  // Reviews
  async getProductReviews(productId: string): Promise<Review[]> {
    const list = await this.prisma.review.findMany({ where: { productId }, orderBy: { createdAt: 'desc' } });
    return list.map((r: any) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async createReview(reviewData: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
    const r = await this.prisma.review.create({ data: reviewData });
    const reviews = await this.getProductReviews(reviewData.productId);
    const avg = reviews.reduce((a, b) => a + b.rating, 0) / reviews.length;
    await this.prisma.product.update({
      where: { id: reviewData.productId },
      data: { rating: parseFloat(avg.toFixed(1)), numReviews: reviews.length },
    });
    return {
      ...r,
      createdAt: r.createdAt.toISOString(),
    };
  }

  async getAllReviews(): Promise<Review[]> {
    const list = await this.prisma.review.findMany({ orderBy: { createdAt: 'desc' } });
    return list.map((r: any) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async deleteReview(id: string): Promise<boolean> {
    await this.prisma.review.delete({ where: { id } });
    return true;
  }

  // Discounts
  async getDiscountByCode(code: string): Promise<Discount | null> {
    const d = await this.prisma.discount.findUnique({ where: { code: code.toUpperCase() } });
    if (!d) return null;
    return {
      ...d,
      createdAt: d.createdAt.toISOString(),
    };
  }

  async getAllDiscounts(): Promise<Discount[]> {
    const list = await this.prisma.discount.findMany();
    return list.map((d: any) => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
    }));
  }

  async createDiscount(discountData: Omit<Discount, 'id' | 'createdAt'>): Promise<Discount> {
    const d = await this.prisma.discount.create({
      data: {
        ...discountData,
        code: discountData.code.toUpperCase(),
      },
    });
    return {
      ...d,
      createdAt: d.createdAt.toISOString(),
    };
  }

  async deleteDiscount(id: string): Promise<boolean> {
    await this.prisma.discount.delete({ where: { id } });
    return true;
  }

  // Admin Invitations
  async createAdminInvitation(invData: Omit<AdminInvitation, 'id' | 'createdAt'>): Promise<AdminInvitation> {
    const count = await this.countAdmins();
    if (count >= 2) {
      throw new Error('Cannot issue admin invitation: Platform already has the maximum of two administrators.');
    }
    const inv = await this.prisma.adminInvitation.create({ data: invData });
    return {
      ...inv,
      createdAt: inv.createdAt.toISOString(),
    };
  }

  async getAdminInvitation(inviteCode: string): Promise<AdminInvitation | null> {
    const inv = await this.prisma.adminInvitation.findUnique({ where: { inviteCode } });
    if (!inv) return null;
    return {
      ...inv,
      createdAt: inv.createdAt.toISOString(),
    };
  }

  async markAdminInvitationUsed(inviteCode: string): Promise<boolean> {
    await this.prisma.adminInvitation.update({
      where: { inviteCode },
      data: { isUsed: true, usedAt: new Date() },
    });
    return true;
  }

  async getActiveAdminInvitation(): Promise<AdminInvitation | null> {
    const inv = await this.prisma.adminInvitation.findFirst({
      where: {
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    });
    if (!inv) return null;
    return {
      ...inv,
      createdAt: inv.createdAt.toISOString(),
    };
  }

  // Customer Inquiries
  async createCustomerMessage(msgData: Omit<CustomerMessage, 'id' | 'createdAt'>): Promise<CustomerMessage> {
    const m = await this.prisma.customerMessage.create({ data: msgData });
    return {
      ...m,
      createdAt: m.createdAt.toISOString(),
    };
  }

  async getAllCustomerMessages(): Promise<CustomerMessage[]> {
    const list = await this.prisma.customerMessage.findMany({ orderBy: { createdAt: 'desc' } });
    return list.map((m: any) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    }));
  }

  async markMessageRead(id: string): Promise<boolean> {
    await this.prisma.customerMessage.update({ where: { id }, data: { isRead: true } });
    return true;
  }

  // Chatbot
  async saveChatMessage(msgData: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage> {
    const m = await this.prisma.chatMessage.create({
      data: {
        sessionId: msgData.sessionId,
        role: msgData.role,
        content: msgData.content,
      },
    });
    return {
      id: m.id,
      sessionId: m.sessionId,
      role: m.role as any,
      content: m.content,
      timestamp: m.timestamp.toISOString(),
    };
  }

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    const list = await this.prisma.chatMessage.findMany({
      where: { sessionId },
      orderBy: { timestamp: 'asc' },
    });
    return list.map((m: any) => ({
      id: m.id,
      sessionId: m.sessionId,
      role: m.role,
      content: m.content,
      timestamp: m.timestamp.toISOString(),
    }));
  }

  async getAllChatSessions(): Promise<{ sessionId: string; count: number; lastMessage: string; lastTime: string }[]> {
    const list = await this.prisma.chatMessage.findMany({ orderBy: { timestamp: 'asc' } });
    const map = new Map<string, { count: number; lastMessage: string; lastTime: string }>();
    for (const m of list) {
      const existing = map.get(m.sessionId) || { count: 0, lastMessage: '', lastTime: '' };
      existing.count++;
      existing.lastMessage = m.content;
      existing.lastTime = m.timestamp.toISOString();
      map.set(m.sessionId, existing);
    }
    return Array.from(map.entries()).map(([sessionId, val]) => ({
      sessionId,
      ...val,
    }));
  }

  private fallbackLogs: AdminActivityLog[] = [];
  private fallbackMovements: StockMovement[] = [];
  private websiteContentCache: WebsiteContent = {
    heroHeadline: 'Discover the Future of Electronics.',
    heroSubtitle: 'Explore premium televisions, wireless radios, immersive home theatre systems, and smart soundbars.',
    heroImageUrl: '/src/assets/images/electronics_hero_bg_1794302041059.jpg',
    promoTitle: 'Cinema-Grade Acoustic Excellence',
    promoSubtitle: 'Transform your living space with our PinkTech 7.1.4 Dolby Atmos Home Theatre System.',
    promoImageUrl: '/src/assets/images/home_theatre_banner_1794302077458.jpg',
    aboutText: 'PinkTech Electronics is a premier purveyor of cutting-edge audiovisual systems.',
    contactAddress: 'Plot 14, Victoria Island Tech Boulevard, Lagos, Nigeria',
    contactPhone: '+234 800 7465 8324',
    contactEmail: 'concierge@pinktech.com',
    updatedAt: new Date().toISOString(),
  };

  async suspendUser(id: string, isSuspended: boolean): Promise<User | null> {
    const user = await this.getUserById(id);
    if (!user) return null;
    if (user.role === 'admin') throw new Error('Administrators cannot be suspended.');
    return this.updateUser(id, { isSuspended });
  }

  async recordStockMovement(movement: Omit<StockMovement, 'id' | 'timestamp'>): Promise<StockMovement> {
    const item: StockMovement = {
      ...movement,
      id: 'sm-' + Math.random().toString(36).substring(2, 10),
      timestamp: new Date().toISOString(),
    };
    this.fallbackMovements.unshift(item);
    return item;
  }

  async getStockMovements(productId?: string): Promise<StockMovement[]> {
    if (productId) return this.fallbackMovements.filter(m => m.productId === productId);
    return this.fallbackMovements;
  }

  async logAdminActivity(logData: Omit<AdminActivityLog, 'id' | 'timestamp'>): Promise<AdminActivityLog> {
    const item: AdminActivityLog = {
      ...logData,
      id: 'log-' + Math.random().toString(36).substring(2, 10),
      timestamp: new Date().toISOString(),
    };
    this.fallbackLogs.unshift(item);
    return item;
  }

  async getAdminActivityLogs(limit = 100): Promise<AdminActivityLog[]> {
    return this.fallbackLogs.slice(0, limit);
  }

  async getWebsiteContent(): Promise<WebsiteContent> {
    return this.websiteContentCache;
  }

  async updateWebsiteContent(content: Partial<WebsiteContent>): Promise<WebsiteContent> {
    this.websiteContentCache = {
      ...this.websiteContentCache,
      ...content,
      updatedAt: new Date().toISOString(),
    };
    return this.websiteContentCache;
  }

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
    return this.createUser({
      name: adminData.name,
      email: adminData.email,
      phone: adminData.phone,
      passwordHash: adminData.passwordHash,
      role: 'admin',
      adminSlot: 2,
      isVerified: true,
    });
  }
}
