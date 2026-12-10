import mongoose, { Schema, Document } from 'mongoose';

// User Schema
export interface IUserDocument extends Document {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  adminSlot?: 1 | 2 | null;
  isVerified: boolean;
  emailVerificationTokenHash?: string | null;
emailVerificationExpiresAt?: Date | null;
emailVerificationSentAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    phone: { type: String, required: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    adminSlot: { type: Number, enum: [1, 2, null], default: null },
    isVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, default: null },
emailVerificationExpiresAt: { type: Date, default: null },
emailVerificationSentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Product Schema
export interface IProductDocument extends Document {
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
  specifications: Map<string, string>;
  rating: number;
  numReviews: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProductDocument>(
  {
    name: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    images: { type: [String], default: [] },
    brand: { type: String, required: true, index: true },
    categoryId: { type: String, required: true, index: true },
    categoryName: { type: String, required: true },
    price: { type: Number, required: true },
    discountPrice: { type: Number },
    stockQuantity: { type: Number, required: true, default: 0 },
    specifications: { type: Map, of: String, default: {} },
    rating: { type: Number, default: 5 },
    numReviews: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Category Schema
export interface ICategoryDocument extends Document {
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategoryDocument>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    productCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Cart Schema
export interface ICartDocument extends Document {
  userId: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
    stock: number;
  }>;
  updatedAt: Date;
}

const CartSchema = new Schema<ICartDocument>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    items: [
      {
        productId: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        image: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        stock: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

// Order Schema
export interface IOrderDocument extends Document {
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  postalCode?: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
  }>;
  subtotal: number;
  deliveryCharge: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentReference?: string;
  orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrderDocument>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    deliveryAddress: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String },
    items: [
      {
        productId: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        image: { type: String, required: true },
        quantity: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, default: 'Paystack' },
    paymentStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
    paymentReference: { type: String },
    orderStatus: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
    notes: { type: String },
  },
  { timestamps: true }
);

// Payment Schema
const PaymentSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    orderId: { type: String, required: true },
    userId: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'NGN' },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
    channel: { type: String },
    paidAt: { type: String },
    customerEmail: { type: String, required: true },
  },
  { timestamps: true }
);

// Review Schema
const ReviewSchema = new Schema(
  {
    productId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

// Discount Schema
const DiscountSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    percentage: { type: Number },
    fixedAmount: { type: Number },
    minPurchase: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: String },
  },
  { timestamps: true }
);

// Admin Invitation Schema
const AdminInvitationSchema = new Schema(
  {
    inviteCode: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    invitedByAdminId: { type: String, required: true },
    isUsed: { type: Boolean, default: false },
    usedAt: { type: String },
    expiresAt: { type: String, required: true },
  },
  { timestamps: true }
);

// Chat Message Schema
const ChatMessageSchema = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    timestamp: { type: String, required: true },
  },
  { timestamps: true }
);

// Customer Message Schema
const CustomerMessageSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const MongoUserModel = mongoose.models.User || mongoose.model<IUserDocument>('User', UserSchema);
export const MongoProductModel = mongoose.models.Product || mongoose.model<IProductDocument>('Product', ProductSchema);
export const MongoCategoryModel = mongoose.models.Category || mongoose.model<ICategoryDocument>('Category', CategorySchema);
export const MongoCartModel = mongoose.models.Cart || mongoose.model<ICartDocument>('Cart', CartSchema);
export const MongoOrderModel = mongoose.models.Order || mongoose.model<IOrderDocument>('Order', OrderSchema);
export const MongoPaymentModel = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
export const MongoReviewModel = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
export const MongoDiscountModel = mongoose.models.Discount || mongoose.model('Discount', DiscountSchema);
export const MongoAdminInvitationModel = mongoose.models.AdminInvitation || mongoose.model('AdminInvitation', AdminInvitationSchema);
export const MongoChatMessageModel = mongoose.models.ChatMessage || mongoose.model('ChatMessage', ChatMessageSchema);
export const MongoCustomerMessageModel = mongoose.models.CustomerMessage || mongoose.model('CustomerMessage', CustomerMessageSchema);
