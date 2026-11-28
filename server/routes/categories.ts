import { Router } from 'express';
import { getDB } from '../db/index.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/categories
router.get('/', async (_req, res) => {
  try {
    const db = getDB();
    const categories = await db.getCategories();
    res.json({
      success: true,
      categories,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/categories/:id
router.get('/:id', async (req, res) => {
  try {
    const db = getDB();
    const cat = await db.getCategoryById(req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, category: cat });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/categories (Admin Only)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, description, image } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Category name is required' });

    const db = getDB();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const cat = await db.createCategory({
      name,
      slug,
      description: description || '',
      image: image || 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
    });

    res.status(201).json({
      success: true,
      message: 'Category created',
      category: cat,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// PUT /api/categories/:id (Admin Only)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const db = getDB();
    const cat = await db.updateCategory(req.params.id, req.body);
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, message: 'Category updated', category: cat });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// DELETE /api/categories/:id (Admin Only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const db = getDB();
    const ok = await db.deleteCategory(req.params.id);
    if (!ok) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
