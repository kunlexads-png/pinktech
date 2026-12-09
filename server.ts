import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import API routes
import authRoutes from './server/routes/auth.js';
import productRoutes from './server/routes/products.js';
import categoryRoutes from './server/routes/categories.js';
import cartRoutes from './server/routes/cart.js';
import orderRoutes from './server/routes/orders.js';
import paymentRoutes from './server/routes/payments.js';
import adminRoutes from './server/routes/admin.js';
import chatbotRoutes from './server/routes/chatbot.js';
import contactRoutes from './server/routes/contact.js';

// API route registrations
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/contact', contactRoutes);

// Public Website Content Endpoint (for homepage banners & contact info)
import { dbManager, getDB } from './server/db/index.ts';
app.get('/api/website-content', async (_req, res) => {
  try {
    const db = getDB();
    const content = await db.getWebsiteContent();
    res.json({ success: true, content });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'PinkTech Electronics (KTech)',
    version: '1.0.0',
    time: new Date().toISOString(),
  });
});

// Vite Integration (Dev middleware in dev, static files in production)
async function setupVite() {
  const isProduction = process.env.NODE_ENV === 'production';
await dbManager.waitUntilReady();
console.log('[PinkTech] Database initialization completed.');
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('[PinkTech] Vite middleware mounted in development mode');
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
    console.log('[PinkTech] Serving production static bundle from /dist');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(` PinkTech Electronics server running at http://0.0.0.0:${PORT}`);
  });
}

setupVite().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
