import mongoose from 'mongoose';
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
import {
  MongoUserModel,
  MongoProductModel,
  MongoCategoryModel,
  MongoCartModel,
  MongoOrderModel,
  MongoPaymentModel,
  MongoReviewModel,
  MongoDiscountModel,
  MongoAdminInvitationModel,
  MongoChatMessageModel,
  MongoCustomerMessageModel,
} from './mongoModels.js';
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_DISCOUNTS } from '../seedData.js';

export class MongoDatabaseService implements IDatabaseService {
  providerName: 'mongodb' = 'mongodb';
  private isConnected = false;

  constructor() {
    // Lazy connect on initialization
  }

  async connect(): Promise<boolean> {
    if (this.isConnected) return true;
    const uri = process.env.MONGODB_URI;
    if (!uri) return false;

    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000,
      });
      this.isConnected = true;
      console.log(' Successfully connected to MongoDB via Mongoose');
      return true;
    } catch (err) {
      console.warn(' MongoDB connection attempt failed:', (err as Error).message);
      this.isConnected = false;
      return false;
    }
  }

  async testConnection(): Promise<{ success: boolean; provider: string; message: string }> {
    try {
      const connected = await this.connect();
      if (!connected) {
        return {
          success: false,
          provider: 'mongodb',
          message: 'Could not connect to MongoDB server. Ensure MONGODB_URI is reachable in .env.',
        };
      }
      return {
        success: true,
        provider: 'mongodb',
        message: 'Mongoose successfully connected to MongoDB cluster.',
      };
    } catch (err) {
      return {
        success: false,
        provider: 'mongodb',
        message: `MongoDB error: ${(err as Error).message}`,
      };
    }
  }

  async seedInitialData(): Promise<void> {
    try {
      const catCount = await MongoCategoryModel.countDocuments();
      if (catCount === 0) {
        for (const cat of SEED_CATEGORIES) {
          await MongoCategoryModel.create(cat);
        }
      }

      const prodCount = await MongoProductModel.countDocuments();
      if (prodCount === 0) {
        for (const prod of SEED_PRODUCTS) {
          await MongoProductModel.create({
            ...prod,
            specifications: new Map(Object.entries(prod.specifications)),
          });
        }
      }

      const discCount = await MongoDiscountModel.countDocuments();
      if (discCount === 0) {
        for (const disc of SEED_DISCOUNTS) {
          await MongoDiscountModel.create(disc);
        }
      }
    } catch (err) {
      console.warn('Seed initial data mongo notice:', (err as Error).message);
    }
  }

  // Users
  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    await this.connect();
    if (userData.role === 'admin') {
      const currentAdminCount = await this.countAdmins();
      if (currentAdminCount >= 2) {
        throw new Error('Registration rejected: Maximum of two administrator accounts allowed.');
      }
    }

    const doc = await MongoUserModel.create(userData);
    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      passwordHash: doc.passwordHash,
      role: doc.role,
      adminSlot: doc.adminSlot,
      isVerified: doc.isVerified,
      emailVerificationTokenHash: doc.emailVerificationTokenHash ?? null,
      emailVerificationExpiresAt: doc.emailVerificationExpiresAt ?? null,
      emailVerificationSentAt: doc.emailVerificationSentAt ?? null,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }

    async getUserById(id: string): Promise<User | null> {
    await this.connect();
    const doc = await MongoUserModel.findById(id).lean();
    if (!doc) return null;

    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      passwordHash: doc.passwordHash,
      role: doc.role,
      adminSlot: doc.adminSlot,
      isVerified: doc.isVerified,
      emailVerificationTokenHash: doc.emailVerificationTokenHash ?? null,
      emailVerificationExpiresAt: doc.emailVerificationExpiresAt ?? null,
      emailVerificationSentAt: doc.emailVerificationSentAt ?? null,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
  }

    async getUserByEmail(email: string): Promise<User | null> {
    await this.connect();
    const doc = await MongoUserModel.findOne({
      email: email.trim().toLowerCase(),
    }).lean();

    if (!doc) return null;

    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      passwordHash: doc.passwordHash,
      role: doc.role,
      adminSlot: doc.adminSlot,
      isVerified: doc.isVerified,
      emailVerificationTokenHash: doc.emailVerificationTokenHash ?? null,
      emailVerificationExpiresAt: doc.emailVerificationExpiresAt ?? null,
      emailVerificationSentAt: doc.emailVerificationSentAt ?? null,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async countAdmins(): Promise<number> {
    await this.connect();
    return MongoUserModel.countDocuments({ role: 'admin' });
  }

  async listUsers(): Promise<User[]> {
    await this.connect();

    const docs = await MongoUserModel.find()
      .select('-passwordHash')
      .lean();

    return docs.map(doc => ({
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      passwordHash: '',
      role: doc.role,
      adminSlot: doc.adminSlot,
      isVerified: doc.isVerified,
      emailVerificationTokenHash: doc.emailVerificationTokenHash ?? null,
      emailVerificationExpiresAt: doc.emailVerificationExpiresAt ?? null,
      emailVerificationSentAt: doc.emailVerificationSentAt ?? null,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    }));
  }


    async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    await this.connect();

    const doc = await MongoUserModel.findByIdAndUpdate(
      id,
      updates,
      { new: true }
    ).lean();

    if (!doc) return null;

    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      passwordHash: doc.passwordHash,
      role: doc.role,
      adminSlot: doc.adminSlot,
      isVerified: doc.isVerified,
      emailVerificationTokenHash: doc.emailVerificationTokenHash ?? null,
      emailVerificationExpiresAt: doc.emailVerificationExpiresAt ?? null,
      emailVerificationSentAt: doc.emailVerificationSentAt ?? null,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
  }
  // Products
  async getProducts(filter?: ProductFilter): Promise<Product[]> {
    await this.connect();
    const query: any = {};
    if (filter) {
      if (filter.categoryId) query.categoryId = filter.categoryId;
      if (filter.search) {
        query.$or = [
          { name: { $regex: filter.search, $options: 'i' } },
          { brand: { $regex: filter.search, $options: 'i' } },
          { description: { $regex: filter.search, $options: 'i' } },
        ];
      }
      if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
        query.price = {};
        if (filter.minPrice !== undefined) query.price.$gte = filter.minPrice;
        if (filter.maxPrice !== undefined) query.price.$lte = filter.maxPrice;
      }
      if (filter.featured) query.isFeatured = true;
      if (filter.bestSeller) query.isBestSeller = true;
      if (filter.newArrival) query.isNewArrival = true;
      if (filter.inStock) {
        query.isAvailable = true;
        query.stockQuantity = { $gt: 0 };
      }
    }

    let q = MongoProductModel.find(query);
    if (filter?.sort === 'price-low') q = q.sort({ price: 1 });
    else if (filter?.sort === 'price-high') q = q.sort({ price: -1 });
    else if (filter?.sort === 'rating') q = q.sort({ rating: -1 });
    else if (filter?.sort === 'name') q = q.sort({ name: 1 });
    else q = q.sort({ createdAt: -1 });

    const docs = await q.lean();
    return docs.map(doc => ({
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      images: doc.images || [],
      brand: doc.brand,
      categoryId: doc.categoryId,
      categoryName: doc.categoryName,
      price: doc.price,
      discountPrice: doc.discountPrice,
      stockQuantity: doc.stockQuantity,
      specifications: doc.specifications instanceof Map ? Object.fromEntries(doc.specifications) : (doc.specifications || {}),
      rating: doc.rating,
      numReviews: doc.numReviews,
      isAvailable: doc.isAvailable,
      isFeatured: doc.isFeatured,
      isBestSeller: doc.isBestSeller,
      isNewArrival: doc.isNewArrival,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  async getProductById(id: string): Promise<Product | null> {
    await this.connect();
    const doc = await MongoProductModel.findById(id).lean();
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      images: doc.images || [],
      brand: doc.brand,
      categoryId: doc.categoryId,
      categoryName: doc.categoryName,
      price: doc.price,
      discountPrice: doc.discountPrice,
      stockQuantity: doc.stockQuantity,
      specifications: doc.specifications instanceof Map ? Object.fromEntries(doc.specifications) : (doc.specifications || {}),
      rating: doc.rating,
      numReviews: doc.numReviews,
      isAvailable: doc.isAvailable,
      isFeatured: doc.isFeatured,
      isBestSeller: doc.isBestSeller,
      isNewArrival: doc.isNewArrival,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    await this.connect();
    const doc = await MongoProductModel.create(productData);
    await MongoCategoryModel.findByIdAndUpdate(productData.categoryId, { $inc: { productCount: 1 } });
    return this.getProductById(doc._id.toString()) as Promise<Product>;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    await this.connect();
    await MongoProductModel.findByIdAndUpdate(id, updates);
    return this.getProductById(id);
  }

  async deleteProduct(id: string): Promise<boolean> {
    await this.connect();
    const p = await MongoProductModel.findByIdAndDelete(id);
    if (p) {
      await MongoCategoryModel.findByIdAndUpdate(p.categoryId, { $inc: { productCount: -1 } });
      return true;
    }
    return false;
  }

  async updateProductStock(id: string, quantityChange: number): Promise<Product | null> {
    await this.connect();
    const p = await MongoProductModel.findById(id);
    if (!p) return null;
    p.stockQuantity = Math.max(0, p.stockQuantity + quantityChange);
    p.isAvailable = p.stockQuantity > 0;
    await p.save();
    return this.getProductById(id);
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    await this.connect();
    const docs = await MongoCategoryModel.find().lean();
    return docs.map(doc => ({
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      image: doc.image,
      productCount: doc.productCount,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  async getCategoryById(id: string): Promise<Category | null> {
    await this.connect();
    const doc = await MongoCategoryModel.findById(id).lean();
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      image: doc.image,
      productCount: doc.productCount,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async createCategory(catData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    await this.connect();
    const doc = await MongoCategoryModel.create(catData);
    return {
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      description: doc.description,
      image: doc.image,
      productCount: doc.productCount || 0,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    await this.connect();
    await MongoCategoryModel.findByIdAndUpdate(id, updates);
    return this.getCategoryById(id);
  }

  async deleteCategory(id: string): Promise<boolean> {
    await this.connect();
    const res = await MongoCategoryModel.findByIdAndDelete(id);
    return !!res;
  }

  // Cart
  async getCart(userId: string): Promise<Cart> {
    await this.connect();
    let cart = await MongoCartModel.findOne({ userId }).lean();
    if (!cart) {
      cart = await MongoCartModel.create({ userId, items: [] });
    }
    return {
      userId: cart.userId,
      items: cart.items || [],
      updatedAt: (cart as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async addToCart(userId: string, item: { productId: string; quantity: number }): Promise<Cart> {
    await this.connect();
    const prod = await this.getProductById(item.productId);
    if (!prod) throw new Error('Product not found');
    if (prod.stockQuantity < 1) throw new Error('Product is out of stock');

    const effectivePrice = prod.discountPrice ?? prod.price;
    const cart = await MongoCartModel.findOne({ userId });
    if (!cart) {
      await MongoCartModel.create({
        userId,
        items: [{
          productId: prod.id,
          name: prod.name,
          price: effectivePrice,
          image: prod.images[0] || '',
          quantity: Math.min(prod.stockQuantity, item.quantity),
          stock: prod.stockQuantity,
        }],
      });
    } else {
      const idx = cart.items.findIndex((i: any) => i.productId === item.productId);
      if (idx > -1) {
        cart.items[idx].quantity = Math.min(prod.stockQuantity, cart.items[idx].quantity + item.quantity);
        cart.items[idx].price = effectivePrice;
        cart.items[idx].stock = prod.stockQuantity;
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
      await cart.save();
    }
    return this.getCart(userId);
  }

  async updateCartItem(userId: string, productId: string, quantity: number): Promise<Cart> {
    await this.connect();
    const cart = await MongoCartModel.findOne({ userId });
    if (cart) {
      if (quantity <= 0) {
        cart.items = cart.items.filter((i: any) => i.productId !== productId);
      } else {
        const item = cart.items.find((i: any) => i.productId === productId);
        if (item) {
          const prod = await this.getProductById(productId);
          if (prod) {
            item.quantity = Math.min(prod.stockQuantity, quantity);
            item.stock = prod.stockQuantity;
          }
        }
      }
      await cart.save();
    }
    return this.getCart(userId);
  }

  async removeFromCart(userId: string, productId: string): Promise<Cart> {
    await this.connect();
    await MongoCartModel.updateOne({ userId }, { $pull: { items: { productId } } });
    return this.getCart(userId);
  }

  async clearCart(userId: string): Promise<void> {
    await this.connect();
    await MongoCartModel.updateOne({ userId }, { items: [] });
  }

  // Orders
  async createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    await this.connect();
    const doc = await MongoOrderModel.create(orderData);
    return {
      ...orderData,
      id: doc._id.toString(),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }

  async getOrderById(id: string): Promise<Order | null> {
    await this.connect();
    const doc = await MongoOrderModel.findById(id).lean();
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      orderNumber: doc.orderNumber,
      userId: doc.userId,
      customerName: doc.customerName,
      customerEmail: doc.customerEmail,
      customerPhone: doc.customerPhone,
      deliveryAddress: doc.deliveryAddress,
      city: doc.city,
      state: doc.state,
      postalCode: doc.postalCode,
      items: doc.items || [],
      subtotal: doc.subtotal,
      deliveryCharge: doc.deliveryCharge,
      discountAmount: doc.discountAmount,
      totalAmount: doc.totalAmount,
      paymentMethod: doc.paymentMethod,
      paymentStatus: doc.paymentStatus,
      paymentReference: doc.paymentReference,
      orderStatus: doc.orderStatus,
      notes: doc.notes,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | null> {
    await this.connect();
    const doc = await MongoOrderModel.findOne({ orderNumber }).lean();
    if (!doc) return null;
    return this.getOrderById(doc._id.toString());
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    await this.connect();
    const docs = await MongoOrderModel.find({ userId }).sort({ createdAt: -1 }).lean();
    return docs.map(d => ({
      id: d._id.toString(),
      orderNumber: d.orderNumber,
      userId: d.userId,
      customerName: d.customerName,
      customerEmail: d.customerEmail,
      customerPhone: d.customerPhone,
      deliveryAddress: d.deliveryAddress,
      city: d.city,
      state: d.state,
      postalCode: d.postalCode,
      items: d.items || [],
      subtotal: d.subtotal,
      deliveryCharge: d.deliveryCharge,
      discountAmount: d.discountAmount,
      totalAmount: d.totalAmount,
      paymentMethod: d.paymentMethod,
      paymentStatus: d.paymentStatus,
      paymentReference: d.paymentReference,
      orderStatus: d.orderStatus,
      notes: d.notes,
      createdAt: (d as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (d as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  async getAllOrders(): Promise<Order[]> {
    await this.connect();
    const docs = await MongoOrderModel.find().sort({ createdAt: -1 }).lean();
    return docs.map(d => ({
      id: d._id.toString(),
      orderNumber: d.orderNumber,
      userId: d.userId,
      customerName: d.customerName,
      customerEmail: d.customerEmail,
      customerPhone: d.customerPhone,
      deliveryAddress: d.deliveryAddress,
      city: d.city,
      state: d.state,
      postalCode: d.postalCode,
      items: d.items || [],
      subtotal: d.subtotal,
      deliveryCharge: d.deliveryCharge,
      discountAmount: d.discountAmount,
      totalAmount: d.totalAmount,
      paymentMethod: d.paymentMethod,
      paymentStatus: d.paymentStatus,
      paymentReference: d.paymentReference,
      orderStatus: d.orderStatus,
      notes: d.notes,
      createdAt: (d as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (d as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  async updateOrderStatus(id: string, status: OrderStatus, paymentStatus?: PaymentStatus): Promise<Order | null> {
    await this.connect();
    const updates: any = { orderStatus: status };
    if (paymentStatus) updates.paymentStatus = paymentStatus;
    await MongoOrderModel.findByIdAndUpdate(id, updates);
    return this.getOrderById(id);
  }

  // Payments
  async createPayment(paymentData: Omit<Payment, 'id' | 'createdAt'>): Promise<Payment> {
    await this.connect();
    const doc = await MongoPaymentModel.create(paymentData);
    return {
      ...paymentData,
      id: doc._id.toString(),
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async getPaymentByReference(reference: string): Promise<Payment | null> {
    await this.connect();
    const doc = await MongoPaymentModel.findOne({ reference }).lean();
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      reference: doc.reference,
      orderId: doc.orderId,
      userId: doc.userId,
      amount: doc.amount,
      currency: doc.currency,
      status: doc.status,
      channel: doc.channel,
      paidAt: doc.paidAt,
      customerEmail: doc.customerEmail,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async updatePaymentStatus(reference: string, status: PaymentStatus, channel?: string): Promise<Payment | null> {
    await this.connect();
    const updates: any = { status };
    if (channel) updates.channel = channel;
    if (status === 'completed') updates.paidAt = new Date().toISOString();
    await MongoPaymentModel.updateOne({ reference }, updates);
    return this.getPaymentByReference(reference);
  }

  async getAllPayments(): Promise<Payment[]> {
    await this.connect();
    const docs = await MongoPaymentModel.find().sort({ createdAt: -1 }).lean();
    return docs.map(d => ({
      id: d._id.toString(),
      reference: d.reference,
      orderId: d.orderId,
      userId: d.userId,
      amount: d.amount,
      currency: d.currency,
      status: d.status,
      channel: d.channel,
      paidAt: d.paidAt,
      customerEmail: d.customerEmail,
      createdAt: (d as any).createdAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  // Reviews
  async getProductReviews(productId: string): Promise<Review[]> {
    await this.connect();
    const docs = await MongoReviewModel.find({ productId }).sort({ createdAt: -1 }).lean();
    return docs.map(d => ({
      id: d._id.toString(),
      productId: d.productId,
      userId: d.userId,
      userName: d.userName,
      rating: d.rating,
      comment: d.comment,
      createdAt: (d as any).createdAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  async createReview(reviewData: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
    await this.connect();
    const doc = await MongoReviewModel.create(reviewData);
    const reviews = await this.getProductReviews(reviewData.productId);
    const avg = reviews.reduce((a, b) => a + b.rating, 0) / reviews.length;
    await MongoProductModel.findByIdAndUpdate(reviewData.productId, {
      rating: parseFloat(avg.toFixed(1)),
      numReviews: reviews.length,
    });
    return {
      ...reviewData,
      id: doc._id.toString(),
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async getAllReviews(): Promise<Review[]> {
    await this.connect();
    const docs = await MongoReviewModel.find().sort({ createdAt: -1 }).lean();
    return docs.map(d => ({
      id: d._id.toString(),
      productId: d.productId,
      userId: d.userId,
      userName: d.userName,
      rating: d.rating,
      comment: d.comment,
      createdAt: (d as any).createdAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  async deleteReview(id: string): Promise<boolean> {
    await this.connect();
    const res = await MongoReviewModel.findByIdAndDelete(id);
    return !!res;
  }

  // Discounts
  async getDiscountByCode(code: string): Promise<Discount | null> {
    await this.connect();
    const doc = await MongoDiscountModel.findOne({ code: code.toUpperCase() }).lean();
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      code: doc.code,
      percentage: doc.percentage,
      fixedAmount: doc.fixedAmount,
      minPurchase: doc.minPurchase,
      isActive: doc.isActive,
      expiresAt: doc.expiresAt,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async getAllDiscounts(): Promise<Discount[]> {
    await this.connect();
    const docs = await MongoDiscountModel.find().lean();
    return docs.map(d => ({
      id: d._id.toString(),
      code: d.code,
      percentage: d.percentage,
      fixedAmount: d.fixedAmount,
      minPurchase: d.minPurchase,
      isActive: d.isActive,
      expiresAt: d.expiresAt,
      createdAt: (d as any).createdAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  async createDiscount(discountData: Omit<Discount, 'id' | 'createdAt'>): Promise<Discount> {
    await this.connect();
    const doc = await MongoDiscountModel.create({
      ...discountData,
      code: discountData.code.toUpperCase(),
    });
    return {
      id: doc._id.toString(),
      code: doc.code,
      percentage: doc.percentage,
      fixedAmount: doc.fixedAmount,
      minPurchase: doc.minPurchase,
      isActive: doc.isActive,
      expiresAt: doc.expiresAt,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async deleteDiscount(id: string): Promise<boolean> {
    await this.connect();
    const res = await MongoDiscountModel.findByIdAndDelete(id);
    return !!res;
  }

  // Admin Invitations
  async createAdminInvitation(invData: Omit<AdminInvitation, 'id' | 'createdAt'>): Promise<AdminInvitation> {
    await this.connect();
    const currentAdmins = await this.countAdmins();
    if (currentAdmins >= 2) {
      throw new Error('Cannot issue admin invitation: Platform already has the maximum of two administrators.');
    }
    const doc = await MongoAdminInvitationModel.create(invData);
    return {
      id: doc._id.toString(),
      inviteCode: doc.inviteCode,
      email: doc.email,
      invitedByAdminId: doc.invitedByAdminId,
      isUsed: doc.isUsed,
      usedAt: doc.usedAt,
      expiresAt: doc.expiresAt,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async getAdminInvitation(inviteCode: string): Promise<AdminInvitation | null> {
    await this.connect();
    const doc = await MongoAdminInvitationModel.findOne({ inviteCode }).lean();
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      inviteCode: doc.inviteCode,
      email: doc.email,
      invitedByAdminId: doc.invitedByAdminId,
      isUsed: doc.isUsed,
      usedAt: doc.usedAt,
      expiresAt: doc.expiresAt,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async markAdminInvitationUsed(inviteCode: string): Promise<boolean> {
    await this.connect();
    const res = await MongoAdminInvitationModel.updateOne(
      { inviteCode },
      { isUsed: true, usedAt: new Date().toISOString() }
    );
    return res.modifiedCount > 0;
  }

  async getActiveAdminInvitation(): Promise<AdminInvitation | null> {
    await this.connect();
    const doc = await MongoAdminInvitationModel.findOne({
      isUsed: false,
      expiresAt: { $gt: new Date().toISOString() },
    }).lean();
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      inviteCode: doc.inviteCode,
      email: doc.email,
      invitedByAdminId: doc.invitedByAdminId,
      isUsed: doc.isUsed,
      usedAt: doc.usedAt,
      expiresAt: doc.expiresAt,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  // Customer Inquiries
  async createCustomerMessage(msgData: Omit<CustomerMessage, 'id' | 'createdAt'>): Promise<CustomerMessage> {
    await this.connect();
    const doc = await MongoCustomerMessageModel.create(msgData);
    return {
      ...msgData,
      id: doc._id.toString(),
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  async getAllCustomerMessages(): Promise<CustomerMessage[]> {
    await this.connect();
    const docs = await MongoCustomerMessageModel.find().sort({ createdAt: -1 }).lean();
    return docs.map(d => ({
      id: d._id.toString(),
      name: d.name,
      email: d.email,
      phone: d.phone,
      subject: d.subject,
      message: d.message,
      isRead: d.isRead,
      createdAt: (d as any).createdAt?.toISOString?.() || new Date().toISOString(),
    }));
  }

  async markMessageRead(id: string): Promise<boolean> {
    await this.connect();
    const res = await MongoCustomerMessageModel.findByIdAndUpdate(id, { isRead: true });
    return !!res;
  }

  // Chatbot
  async saveChatMessage(msgData: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage> {
    await this.connect();
    const now = new Date().toISOString();
    const doc = await MongoChatMessageModel.create({
      ...msgData,
      timestamp: now,
    });
    return {
      id: doc._id.toString(),
      sessionId: doc.sessionId,
      role: doc.role,
      content: doc.content,
      timestamp: doc.timestamp,
    };
  }

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    await this.connect();
    const docs = await MongoChatMessageModel.find({ sessionId }).sort({ createdAt: 1 }).lean();
    return docs.map(d => ({
      id: d._id.toString(),
      sessionId: d.sessionId,
      role: d.role,
      content: d.content,
      timestamp: d.timestamp,
    }));
  }

  async getAllChatSessions(): Promise<{ sessionId: string; count: number; lastMessage: string; lastTime: string }[]> {
    await this.connect();
    const sessions = await MongoChatMessageModel.aggregate([
      { $sort: { createdAt: 1 } },
      {
        $group: {
          _id: '$sessionId',
          count: { $sum: 1 },
          lastMessage: { $last: '$content' },
          lastTime: { $last: '$timestamp' },
        },
      },
    ]);
    return sessions.map((s: any) => ({
      sessionId: s._id,
      count: s.count,
      lastMessage: s.lastMessage,
      lastTime: s.lastTime,
    }));
  }

  // Fallback cache for CMS & Logs in Mongo provider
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
    await this.connect();
    const doc = await MongoUserModel.findById(id);
    if (!doc) return null;
    if (doc.role === 'admin') throw new Error('Administrators cannot be suspended.');
    doc.isSuspended = isSuspended;
    await doc.save();
    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      passwordHash: doc.passwordHash,
      role: doc.role,
      adminSlot: doc.adminSlot,
      isVerified: doc.isVerified,
      isSuspended: doc.isSuspended,
      createdAt: (doc as any).createdAt?.toISOString?.() || new Date().toISOString(),
      updatedAt: (doc as any).updatedAt?.toISOString?.() || new Date().toISOString(),
    };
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
      isSuspended: false,
    });
  }
}
