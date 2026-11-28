import { Router } from 'express';
import { getDB } from '../db/index.js';
import { requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Strictly require customer authentication for all cart operations
router.use(requireAuth);

// GET /api/cart
router.get('/', async (req: AuthRequest, res) => {
  try {
    const db = getDB();
    const cart = await db.getCart(req.user!.id);
    res.json({
      success: true,
      cart,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/cart (Add item to cart)
router.post('/', async (req: AuthRequest, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    const qty = Math.max(1, parseInt(quantity || 1, 10));
    const db = getDB();

    const cart = await db.addToCart(req.user!.id, { productId, quantity: qty });

    res.json({
      success: true,
      message: 'Product added to cart',
      cart,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: (err as Error).message });
  }
});

// PUT /api/cart/:productId (Update item quantity)
router.put('/:productId', async (req: AuthRequest, res) => {
  try {
    const { quantity } = req.body;
    const qty = parseInt(quantity ?? 1, 10);
    const db = getDB();

    const cart = await db.updateCartItem(req.user!.id, req.params.productId, qty);
    res.json({
      success: true,
      message: 'Cart updated',
      cart,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// DELETE /api/cart/:productId (Remove item)
router.delete('/:productId', async (req: AuthRequest, res) => {
  try {
    const db = getDB();
    const cart = await db.removeFromCart(req.user!.id, req.params.productId);
    res.json({
      success: true,
      message: 'Item removed from cart',
      cart,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// DELETE /api/cart (Clear whole cart)
router.delete('/', async (req: AuthRequest, res) => {
  try {
    const db = getDB();
    await db.clearCart(req.user!.id);
    res.json({
      success: true,
      message: 'Cart cleared',
      cart: { userId: req.user!.id, items: [] },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
