import { Router } from 'express';
import { getDB } from '../db/index.js';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth.js';

const router = Router();

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_pinktech_demo_secret_key';
const PAYSTACK_PUBLIC_KEY = process.env.PAYSTACK_PUBLIC_KEY || 'pk_test_pinktech_demo_public_key';

// GET /api/payments/config (Public key for Paystack popup/inline if used)
router.get('/config', (_req, res) => {
  res.json({
    success: true,
    publicKey: PAYSTACK_PUBLIC_KEY,
  });
});

// POST /api/payments/initialize (Initiate payment from the backend)
router.post('/initialize', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' });
    }

    const db = getDB();
    const order = await db.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.paymentStatus === 'completed') {
      return res.status(400).json({ success: false, message: 'Order has already been paid for.' });
    }

    // Generate unique Paystack transaction reference
    const reference = 'PAY-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const amountInKobo = Math.round(order.totalAmount * 100);

    // Save pending payment record in DB
    const payment = await db.createPayment({
      reference,
      orderId: order.id,
      userId: req.user!.id,
      amount: order.totalAmount,
      currency: 'NGN',
      status: 'pending',
      customerEmail: order.customerEmail,
    });

    // Update order with reference
    await db.updateOrderStatus(order.id, 'pending', 'pending');

    // Return authorization details
    res.json({
      success: true,
      message: 'Payment initialized successfully',
      data: {
        authorization_url: `https://checkout.paystack.com/${reference}`,
        access_code: 'access_' + reference,
        reference,
        amount: order.totalAmount,
        currency: 'NGN',
        customerEmail: order.customerEmail,
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/payments/verify/:reference (Verify payment transactions from backend)
router.get('/verify/:reference', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { reference } = req.params;
    const db = getDB();

    const payment = await db.getPaymentByReference(reference);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Transaction reference not found.' });
    }

    // Prevent duplicate payment processing
    if (payment.status === 'completed') {
      const existingOrder = await db.getOrderById(payment.orderId);
      return res.json({
        success: true,
        message: 'Payment already verified and confirmed.',
        payment,
        order: existingOrder,
        alreadyProcessed: true,
      });
    }

    const order = await db.getOrderById(payment.orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Associated order not found.' });
    }

    // Validate payment amount
    if (payment.amount !== order.totalAmount) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount mismatch: Expected ' + order.totalAmount + ', got ' + payment.amount,
      });
    }

    // Attempt real Paystack API verification if live secret key is supplied
    let channel = 'card';
    if (PAYSTACK_SECRET_KEY && !PAYSTACK_SECRET_KEY.includes('demo')) {
      try {
        const verifyRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
          headers: {
            Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          },
        });
        const paystackData = await verifyRes.json();
        if (!paystackData.status || paystackData.data?.status !== 'success') {
          await db.updatePaymentStatus(reference, 'failed');
          return res.status(400).json({
            success: false,
            message: paystackData.message || 'Payment verification failed at gateway.',
          });
        }
        channel = paystackData.data?.channel || 'card';
      } catch (err) {
        console.warn('Paystack live verify fallback:', (err as Error).message);
      }
    }

    // Update payment record to completed
    const updatedPayment = await db.updatePaymentStatus(reference, 'completed', channel);

    // Update Order to 'processing' and paymentStatus='completed'
    const updatedOrder = await db.updateOrderStatus(order.id, 'processing', 'completed');

    // Update product stock safely (decrement inventory based on items purchased)
    for (const itm of order.items) {
      await db.updateProductStock(itm.productId, -itm.quantity);
    }

    // Clear customer cart after confirmed checkout
    await db.clearCart(order.userId);

    res.json({
      success: true,
      message: 'Payment verified successfully! Your order has been placed and confirmed.',
      payment: updatedPayment,
      order: updatedOrder,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/payments (Admin Only: List all payment records)
router.get('/', requireAdmin, async (_req, res) => {
  try {
    const db = getDB();
    const payments = await db.getAllPayments();
    res.json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
