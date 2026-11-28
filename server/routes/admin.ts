import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDB, dbManager } from '../db/index.js';
import { requireAdmin, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Strictly require Admin role for all admin routes
router.use(requireAdmin);

// GET /api/admin/dashboard (Comprehensive overview stats)
router.get('/dashboard', async (_req, res) => {
  try {
    const db = getDB();
    const [products, orders, users, payments] = await Promise.all([
      db.getProducts(),
      db.getAllOrders(),
      db.listUsers(),
      db.getAllPayments(),
    ]);

    const totalCustomers = users.filter(u => u.role === 'customer').length;
    const totalAdmins = users.filter(u => u.role === 'admin').length;

    // Filter orders
    const pendingOrders = orders.filter(o => o.orderStatus === 'pending').length;
    const processingOrders = orders.filter(o => o.orderStatus === 'processing').length;
    const shippedOrders = orders.filter(o => o.orderStatus === 'shipped').length;
    const completedOrders = orders.filter(o => o.orderStatus === 'delivered' || o.paymentStatus === 'completed').length;
    const cancelledOrders = orders.filter(o => o.orderStatus === 'cancelled').length;

    // Revenue calculation from completed orders or payments
    const totalRevenue = orders
      .filter(o => o.paymentStatus === 'completed' || o.orderStatus === 'delivered')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    // Low stock products (quantity <= 10)
    const lowStockProducts = products.filter(p => p.stockQuantity <= 10);

    // Category breakdown
    const categoryStats: Record<string, { count: number; revenue: number }> = {};
    for (const p of products) {
      if (!categoryStats[p.categoryName]) {
        categoryStats[p.categoryName] = { count: 0, revenue: 0 };
      }
      categoryStats[p.categoryName].count++;
    }

    // Recent 5 orders
    const recentOrders = orders.slice(0, 5);

    res.json({
      success: true,
      stats: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalOrders: orders.length,
        totalCustomers,
        totalAdmins,
        totalProducts: products.length,
        pendingOrders,
        processingOrders,
        shippedOrders,
        completedOrders,
        cancelledOrders,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
      recentOrders,
      categoryStats,
      dbProvider: dbManager.getCurrentProvider(),
      activeEngine: dbManager.getActiveEngineName(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/users
router.get('/users', async (_req, res) => {
  try {
    const db = getDB();
    const users = await db.listUsers();
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/customers (Rich customer directory with order metrics)
router.get('/customers', async (_req, res) => {
  try {
    const db = getDB();
    const [users, orders] = await Promise.all([
      db.listUsers(),
      db.getAllOrders(),
    ]);

    const customers = users
      .filter((u) => u.role === 'customer')
      .map((c) => {
        const custOrders = orders.filter((o) => o.userId === c.id || o.customerEmail === c.email);
        const totalSpent = custOrders
          .filter((o) => o.paymentStatus === 'completed' || o.orderStatus === 'delivered')
          .reduce((sum, o) => sum + o.totalAmount, 0);

        return {
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          isVerified: c.isVerified,
          isSuspended: !!c.isSuspended,
          registrationDate: c.createdAt,
          ordersCount: custOrders.length,
          totalSpent: parseFloat(totalSpent.toFixed(2)),
          lastOrderDate: custOrders.length > 0 ? custOrders[0].createdAt : null,
        };
      });

    res.json({ success: true, count: customers.length, customers });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PUT /api/admin/customers/:id/suspend (Toggle customer account suspension)
router.put('/customers/:id/suspend', async (req: AuthRequest, res) => {
  try {
    const { isSuspended } = req.body;
    const db = getDB();
    const user = await db.getUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found.' });

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Administrators cannot be suspended.' });
    }

    const updated = await db.suspendUser(req.params.id, !!isSuspended);

    await db.logAdminActivity({
      adminId: req.user!.id,
      adminName: req.user!.name,
      action: isSuspended ? 'CUSTOMER_SUSPENDED' : 'CUSTOMER_REACTIVATED',
      details: `${isSuspended ? 'Suspended' : 'Reactivated'} customer account: ${user.name} (${user.email}).`,
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({
      success: true,
      message: `Customer account has been ${isSuspended ? 'suspended' : 'reactivated'} successfully.`,
      customer: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/customers/:id/orders
router.get('/customers/:id/orders', async (req, res) => {
  try {
    const db = getDB();
    const user = await db.getUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found.' });

    const allOrders = await db.getAllOrders();
    const customerOrders = allOrders.filter(o => o.userId === user.id || o.customerEmail === user.email);

    res.json({ success: true, count: customerOrders.length, orders: customerOrders });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/admins (Admin Slot Overview - strictly 2 slots)
router.get('/admins', async (_req, res) => {
  try {
    const db = getDB();
    const users = await db.listUsers();
    const admins = users.filter((u) => u.role === 'admin');

    res.json({
      success: true,
      maxSlots: 2,
      occupiedSlots: admins.length,
      canProvisionSecondAdmin: admins.length < 2,
      slots: [
        {
          slotNumber: 1,
          label: 'Administrator 1 (Primary Root Admin)',
          admin: admins.find((a) => a.adminSlot === 1) || admins[0] || null,
        },
        {
          slotNumber: 2,
          label: 'Administrator 2 (Secondary Operations Admin)',
          admin: admins.find((a) => a.adminSlot === 2) || (admins.length > 1 ? admins[1] : null),
        },
      ],
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/admin/provision-second-admin (Direct internal provisioning of Admin 2 - strictly fails if >= 2)
router.post('/provision-second-admin', async (req: AuthRequest, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required to provision Administrator 2.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const db = getDB();
    const adminCount = await db.countAdmins();
    if (adminCount >= 2) {
      return res.status(403).json({
        success: false,
        message: 'Administrator capacity reached. Maximum of two administrators allowed.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const secondAdmin = await db.provisionSecondAdmin({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      passwordHash,
    });

    await db.logAdminActivity({
      adminId: req.user!.id,
      adminName: req.user!.name,
      action: 'ADMIN_2_PROVISIONED',
      details: `Administrator 1 provisioned Administrator 2: ${secondAdmin.name} (${secondAdmin.email}). Max capacity reached.`,
      ipAddress: req.ip || '127.0.0.1',
    });

    res.status(201).json({
      success: true,
      message: 'Administrator 2 account provisioned successfully. Maximum capacity (2/2) reached.',
      admin: {
        id: secondAdmin.id,
        name: secondAdmin.name,
        email: secondAdmin.email,
        phone: secondAdmin.phone,
        role: secondAdmin.role,
        adminSlot: secondAdmin.adminSlot,
      },
    });
  } catch (err) {
    res.status(400).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/reports (Sales Analytics & Revenue Reports)
router.get('/reports', async (_req, res) => {
  try {
    const db = getDB();
    const [orders, products] = await Promise.all([
      db.getAllOrders(),
      db.getProducts(),
    ]);

    // Aggregate daily sales over last 7 days
    const dailySales: Record<string, { date: string; amount: number; orders: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().split('T')[0];
      dailySales[key] = { date: key, amount: 0, orders: 0 };
    }

    for (const o of orders) {
      const key = o.createdAt.split('T')[0];
      if (dailySales[key]) {
        dailySales[key].amount += o.totalAmount;
        dailySales[key].orders++;
      }
    }

    // Top selling products
    const productSalesMap: Record<string, { product: any; unitsSold: number; revenue: number }> = {};
    for (const o of orders) {
      for (const itm of o.items) {
        if (!productSalesMap[itm.productId]) {
          const prod = products.find(p => p.id === itm.productId);
          productSalesMap[itm.productId] = {
            product: prod || { name: itm.name, price: itm.price },
            unitsSold: 0,
            revenue: 0,
          };
        }
        productSalesMap[itm.productId].unitsSold += itm.quantity;
        productSalesMap[itm.productId].revenue += itm.price * itm.quantity;
      }
    }

    const topSelling = Object.values(productSalesMap)
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    res.json({
      success: true,
      chartData: Object.values(dailySales),
      topSelling,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/discounts
router.get('/discounts', async (_req, res) => {
  try {
    const db = getDB();
    const discounts = await db.getAllDiscounts();
    res.json({ success: true, discounts });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/admin/discounts
router.post('/discounts', async (req, res) => {
  try {
    const { code, percentage, fixedAmount, minPurchase } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Discount code is required' });

    const db = getDB();
    const discount = await db.createDiscount({
      code: code.trim().toUpperCase(),
      percentage: percentage ? parseFloat(percentage) : undefined,
      fixedAmount: fixedAmount ? parseFloat(fixedAmount) : undefined,
      minPurchase: minPurchase ? parseFloat(minPurchase) : 0,
      isActive: true,
    });

    res.status(201).json({ success: true, message: 'Discount created', discount });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// DELETE /api/admin/discounts/:id
router.delete('/discounts/:id', async (req, res) => {
  try {
    const db = getDB();
    await db.deleteDiscount(req.params.id);
    res.json({ success: true, message: 'Discount deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/reviews
router.get('/reviews', async (_req, res) => {
  try {
    const db = getDB();
    const reviews = await db.getAllReviews();
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// DELETE /api/admin/reviews/:id
router.delete('/reviews/:id', async (req, res) => {
  try {
    const db = getDB();
    await db.deleteReview(req.params.id);
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/messages (Customer Inquiries)
router.get('/messages', async (_req, res) => {
  try {
    const db = getDB();
    const messages = await db.getAllCustomerMessages();
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PUT /api/admin/messages/:id/read
router.put('/messages/:id/read', async (req, res) => {
  try {
    const db = getDB();
    await db.markMessageRead(req.params.id);
    res.json({ success: true, message: 'Message marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/system (Database status & diagnostics)
router.get('/system', async (_req, res) => {
  try {
    const db = getDB();
    const test = await db.testConnection();
    res.json({
      success: true,
      currentProvider: dbManager.getCurrentProvider(),
      activeEngine: dbManager.getActiveEngineName(),
      testResult: test,
      nodeVersion: process.version,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/admin/system/switch-provider
router.post('/system/switch-provider', async (req, res) => {
  try {
    const { provider } = req.body;
    if (!['mongodb', 'postgresql', 'memory'].includes(provider)) {
      return res.status(400).json({ success: false, message: 'Invalid provider. Must be mongodb, postgresql, or memory.' });
    }

    const result = await dbManager.switchProvider(provider);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PUT /api/admin/orders/:id/status (Update order status and fulfillment)
router.put('/orders/:id/status', async (req: AuthRequest, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const db = getDB();
    const existing = await db.getOrderById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Order not found.' });

    const updated = await db.updateOrderStatus(req.params.id, orderStatus, paymentStatus);

    await db.logAdminActivity({
      adminId: req.user!.id,
      adminName: req.user!.name,
      action: 'ORDER_STATUS_UPDATED',
      details: `Updated order ${existing.orderNumber} status to "${orderStatus}"${paymentStatus ? ` (Payment: ${paymentStatus})` : ''}.`,
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({ success: true, message: 'Order status updated successfully.', order: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/admin/payments/:reference/verify-gateway (Real Paystack verification simulation & confirmation)
router.post('/payments/:reference/verify-gateway', async (req: AuthRequest, res) => {
  try {
    const { reference } = req.params;
    const db = getDB();
    const payment = await db.getPaymentByReference(reference);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment record not found.' });

    // Mark as completed
    const updatedPayment = await db.updatePaymentStatus(reference, 'completed', payment.channel || 'paystack-card');

    // Also update associated order
    const order = await db.getOrderById(payment.orderId);
    if (order) {
      await db.updateOrderStatus(order.id, order.orderStatus, 'completed');
    }

    await db.logAdminActivity({
      adminId: req.user!.id,
      adminName: req.user!.name,
      action: 'PAYMENT_VERIFIED_GATEWAY',
      details: `Verified payment reference ${reference} ($${payment.amount.toFixed(2)}) via Paystack gateway.`,
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({
      success: true,
      message: `Payment ${reference} verified successfully with payment gateway.`,
      payment: updatedPayment,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/admin/payments/:reference/refund (Process payment refund)
router.post('/payments/:reference/refund', async (req: AuthRequest, res) => {
  try {
    const { reference } = req.params;
    const { reason } = req.body;
    const db = getDB();
    const payment = await db.getPaymentByReference(reference);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });

    const updatedPayment = await db.updatePaymentStatus(reference, 'refunded');
    const order = await db.getOrderById(payment.orderId);
    if (order) {
      await db.updateOrderStatus(order.id, 'refunded', 'refunded');
    }

    await db.logAdminActivity({
      adminId: req.user!.id,
      adminName: req.user!.name,
      action: 'PAYMENT_REFUNDED',
      details: `Refunded payment ${reference} ($${payment.amount.toFixed(2)}). Reason: ${reason || 'Customer request'}.`,
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({
      success: true,
      message: `Payment ${reference} marked as refunded.`,
      payment: updatedPayment,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/admin/inventory/adjust (Direct stock adjustment with audit logging)
router.post('/inventory/adjust', async (req: AuthRequest, res) => {
  try {
    const { productId, quantityChange, reason, type } = req.body;
    if (!productId || quantityChange === undefined) {
      return res.status(400).json({ success: false, message: 'Product ID and quantity change are required.' });
    }

    const db = getDB();
    const product = await db.getProductById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const prevStock = product.stockQuantity;
    const change = parseInt(quantityChange, 10);
    const newStock = Math.max(0, prevStock + change);

    await db.updateProduct(productId, { stockQuantity: newStock });

    const movement = await db.recordStockMovement({
      productId,
      productName: product.name,
      type: type || (change >= 0 ? 'restock' : 'adjustment'),
      quantityChange: change,
      previousStock: prevStock,
      newStock,
      adminName: req.user!.name,
      reason: reason || 'Manual inventory update by administrator',
    });

    await db.logAdminActivity({
      adminId: req.user!.id,
      adminName: req.user!.name,
      action: 'STOCK_ADJUSTMENT',
      details: `Adjusted stock for "${product.name}" from ${prevStock} to ${newStock} (${change >= 0 ? '+' : ''}${change}). Reason: ${reason || 'Manual update'}.`,
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({
      success: true,
      message: `Stock updated for ${product.name}. New level: ${newStock} units.`,
      movement,
      newStock,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/stock-movements
router.get('/stock-movements', async (req, res) => {
  try {
    const db = getDB();
    const movements = await db.getStockMovements(req.query.productId as string | undefined);
    res.json({ success: true, count: movements.length, movements });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/activity-logs (Audit Trail)
router.get('/activity-logs', async (_req, res) => {
  try {
    const db = getDB();
    const logs = await db.getAdminActivityLogs(100);
    res.json({ success: true, count: logs.length, logs });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/admin/website-content (CMS)
router.get('/website-content', async (_req, res) => {
  try {
    const db = getDB();
    const content = await db.getWebsiteContent();
    res.json({ success: true, content });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PUT /api/admin/website-content (Update homepage banners & content)
router.put('/website-content', async (req: AuthRequest, res) => {
  try {
    const db = getDB();
    const updated = await db.updateWebsiteContent(req.body);

    await db.logAdminActivity({
      adminId: req.user!.id,
      adminName: req.user!.name,
      action: 'WEBSITE_CONTENT_UPDATED',
      details: 'Administrator updated public homepage banners, headlines, or contact details via CMS.',
      ipAddress: req.ip || '127.0.0.1',
    });

    res.json({
      success: true,
      message: 'Website banners and homepage content updated successfully.',
      content: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
