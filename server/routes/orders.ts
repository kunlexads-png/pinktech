import { Router } from 'express';
import { getDB } from '../db/index.js';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth.js';

const router = Router();

// POST /api/orders (Create Order - Customer only)
router.post('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      city,
      state,
      postalCode,
      items,
      discountCode,
      notes,
    } = req.body;

    if (!deliveryAddress || !city || !state || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide delivery address and order items.' });
    }

    const db = getDB();

    // Verify product availability and calculate subtotal
    let subtotal = 0;
    const orderItems = [];

    for (const itm of items) {
      const prod = await db.getProductById(itm.productId);
      if (!prod) {
        return res.status(400).json({ success: false, message: `Product ${itm.name || itm.productId} is no longer available.` });
      }
      if (prod.stockQuantity < itm.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${prod.name}. Available: ${prod.stockQuantity}, requested: ${itm.quantity}.`,
        });
      }
      const price = prod.discountPrice ?? prod.price;
      subtotal += price * itm.quantity;
      orderItems.push({
        productId: prod.id,
        name: prod.name,
        price,
        image: prod.images[0] || '',
        quantity: itm.quantity,
      });
    }

    // Delivery charge calculation ($15 flat, or free over $300)
    const deliveryCharge = subtotal >= 300 ? 0 : 15.0;

    // Check discount code
    let discountAmount = 0;
    if (discountCode) {
      const disc = await db.getDiscountByCode(discountCode);
      if (disc && disc.isActive && subtotal >= disc.minPurchase) {
        if (disc.percentage) {
          discountAmount = (subtotal * disc.percentage) / 100;
        } else if (disc.fixedAmount) {
          discountAmount = disc.fixedAmount;
        }
      }
    }

    const totalAmount = Math.max(0, subtotal + deliveryCharge - discountAmount);
    const orderNumber = 'PKT-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();

    const order = await db.createOrder({
      orderNumber,
      userId: req.user!.id,
      customerName: customerName || req.user!.name,
      customerEmail: customerEmail || req.user!.email,
      customerPhone: customerPhone || req.user!.phone,
      deliveryAddress,
      city,
      state,
      postalCode,
      items: orderItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      deliveryCharge: parseFloat(deliveryCharge.toFixed(2)),
      discountAmount: parseFloat(discountAmount.toFixed(2)),
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      paymentMethod: 'Paystack',
      paymentStatus: 'pending',
      orderStatus: 'pending',
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully. Please complete payment.',
      order,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/orders (User's orders or Admin all orders)
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const db = getDB();
    if (req.user!.role === 'admin') {
      const orders = await db.getAllOrders();
      return res.json({ success: true, count: orders.length, orders });
    }
    const orders = await db.getUserOrders(req.user!.id);
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/orders/:id (Customer or Admin)
router.get('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const db = getDB();
    const order = await db.getOrderById(req.params.id) || await db.getOrderByNumber(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Authorization check
    if (req.user!.role !== 'admin' && order.userId !== req.user!.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this order' });
    }

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PUT /api/orders/:id/status (Admin Only)
router.put('/:id/status', requireAdmin, async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const db = getDB();
    const order = await db.updateOrderStatus(req.params.id, orderStatus, paymentStatus);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({
      success: true,
      message: 'Order status updated',
      order,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
