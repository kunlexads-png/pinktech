import { Router } from 'express';
import { getDB } from '../db/index.js';
import { requireAdmin, requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/products (Public with filtering, search, sorting)
router.get('/', async (req, res) => {
  try {
    const {
      categoryId,
      search,
      minPrice,
      maxPrice,
      featured,
      bestSeller,
      newArrival,
      inStock,
      sort,
    } = req.query;

    const db = getDB();
    const products = await db.getProducts({
      categoryId: categoryId as string,
      search: search as string,
      minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
      featured: featured === 'true',
      bestSeller: bestSeller === 'true',
      newArrival: newArrival === 'true',
      inStock: inStock === 'true',
      sort: sort as string,
    });

    res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const db = getDB();
    let product = await db.getProductById(req.params.id);
    if (!product) {
      // Also try find by slug
      const all = await db.getProducts();
      product = all.find(p => p.slug === req.params.id) || null;
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const reviews = await db.getProductReviews(product.id);

    res.json({
      success: true,
      product,
      reviews,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/products (Admin Only)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      images,
      brand,
      categoryId,
      categoryName,
      price,
      discountPrice,
      stockQuantity,
      specifications,
      isFeatured,
      isBestSeller,
      isNewArrival,
    } = req.body;

    if (!name || !price || !categoryId) {
      return res.status(400).json({ success: false, message: 'Name, price, and category are required' });
    }

    const db = getDB();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Math.random().toString(36).substring(2, 6);

    const newProd = await db.createProduct({
      name,
      slug,
      description: description || '',
      images: Array.isArray(images) && images.length ? images : ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80'],
      brand: brand || 'PinkTech',
      categoryId,
      categoryName: categoryName || 'Electronics',
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
      stockQuantity: parseInt(stockQuantity || 0, 10),
      specifications: specifications || {},
      rating: 5.0,
      numReviews: 0,
      isAvailable: parseInt(stockQuantity || 0, 10) > 0,
      isFeatured: !!isFeatured,
      isBestSeller: !!isBestSeller,
      isNewArrival: !!isNewArrival,
    });

    res.status(201).json({
      success: true,
      message: 'Product added successfully to inventory',
      product: newProd,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PUT /api/products/:id (Admin Only)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const db = getDB();
    const existing = await db.getProductById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updates = { ...req.body };
    if (updates.price) updates.price = parseFloat(updates.price);
    if (updates.discountPrice !== undefined) {
      updates.discountPrice = updates.discountPrice ? parseFloat(updates.discountPrice) : undefined;
    }
    if (updates.stockQuantity !== undefined) {
      updates.stockQuantity = parseInt(updates.stockQuantity, 10);
      updates.isAvailable = updates.stockQuantity > 0;
    }

    const updated = await db.updateProduct(req.params.id, updates);

    res.json({
      success: true,
      message: 'Product details updated successfully',
      product: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// DELETE /api/products/:id (Admin Only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const db = getDB();
    const ok = await db.deleteProduct(req.params.id);
    if (!ok) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({
      success: true,
      message: 'Product removed from catalog',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PATCH /api/products/:id/stock (Admin Only)
router.patch('/:id/stock', requireAdmin, async (req, res) => {
  try {
    const { change } = req.body;
    if (change === undefined) return res.status(400).json({ success: false, message: 'Change amount required' });

    const db = getDB();
    const updated = await db.updateProductStock(req.params.id, parseInt(change, 10));
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found' });

    res.json({
      success: true,
      message: `Stock updated. Current stock: ${updated.stockQuantity}`,
      product: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/products/:id/reviews (Authenticated Customers)
router.post('/:id/reviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required' });
    }

    const db = getDB();
    const prod = await db.getProductById(req.params.id);
    if (!prod) return res.status(404).json({ success: false, message: 'Product not found' });

    const review = await db.createReview({
      productId: prod.id,
      userId: req.user!.id,
      userName: req.user!.name,
      rating: parseInt(rating, 10),
      comment: comment.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your review!',
      review,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
