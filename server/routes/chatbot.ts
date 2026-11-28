import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';
import { getDB } from '../db/index.js';

const router = Router();

// Initialize GoogleGenAI SDK with required telemetry header
let genAIClient: GoogleGenAI | null = null;
const rawKey = process.env.GEMINI_API_KEY;
if (rawKey && rawKey !== 'MY_GEMINI_API_KEY' && rawKey.length > 10) {
  try {
    genAIClient = new GoogleGenAI({
      apiKey: rawKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (e) {
    console.warn('Gemini client initialization error:', (e as Error).message);
  }
}

// GET /api/chatbot/history?sessionId=...
router.get('/history', async (req, res) => {
  try {
    const sessionId = (req.query.sessionId as string) || 'default-session';
    const db = getDB();
    const history = await db.getChatHistory(sessionId);
    res.json({ success: true, history });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/chatbot/message
router.post('/message', async (req, res) => {
  try {
    const { message, sessionId = 'default-session' } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, message: 'Message text is required.' });
    }

    const db = getDB();

    // 1. Save user's question
    await db.saveChatMessage({
      sessionId,
      role: 'user',
      content: message.trim(),
    });

    // 2. Fetch REAL products and categories from database
    const [products, categories] = await Promise.all([
      db.getProducts(),
      db.getCategories(),
    ]);

    // Format current live catalog for Gemini grounding
    const productCatalogSummary = products.map(p => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.categoryName,
      price: `$${p.price.toFixed(2)}`,
      discountPrice: p.discountPrice ? `$${p.discountPrice.toFixed(2)}` : null,
      inStock: p.stockQuantity > 0,
      stockQuantity: p.stockQuantity,
      description: p.description,
      specifications: p.specifications,
    }));

    const systemInstruction = `
You are "Pinky", the AI Shopping Assistant for PinkTech Electronics (also known as KTech Electronics).
Company Tagline: "Smart Technology. Better Living."

CRITICAL ACCURACY & GROUNDING RULES:
1. ONLY recommend and quote real products present in the REAL LIVE CATALOG provided below.
2. NEVER invent non-existent products, artificial discounts, false prices, or fictitious specs.
3. If a product is out of stock (stockQuantity <= 0), you must explicitly inform the customer that it is currently unavailable.
4. E-commerce Policy & Buying Rules:
   - Guests are warmly welcomed to browse products, read reviews, check prices, and chat with you.
   - However, to add to cart, checkout, or place an order, customers MUST create an account or sign in.
   - Payment method: Secured by Paystack (supports Mastercard, Visa, Verve, bank transfer).
   - Delivery: Fast door-to-door courier delivery ($15 standard shipping, FREE on orders over $300).
   - Contact / Support: PinkTech Customer Care line and support@pinktech.com.
5. Tone: Warm, helpful, tech-savvy, and polite with a light touch of PinkTech's friendly personality.
6. Format your answer with clean Markdown (bullet points, bold product names, clear comparisons).
7. If asked about televisions, radios, speakers, soundbars, or home theatres, highlight the exact models from the catalog and explain their specs.

REAL LIVE CATALOG CURRENTLY IN DATABASE:
${JSON.stringify(productCatalogSummary, null, 2)}

CATEGORIES AVAILABLE:
${categories.map(c => c.name).join(', ')}
`;

    let replyText = '';

    // If Gemini client is active, call gemini-3.8-flash
    if (genAIClient && process.env.GEMINI_API_KEY) {
      try {
        const response = await genAIClient.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: message.trim(),
          config: {
            systemInstruction,
          },
        });
        replyText = response.text || '';
      } catch (geminiErr) {
        console.warn('Gemini generateContent notice:', (geminiErr as Error).message);
      }
    }

    // High quality intelligent fallback if Gemini key is not set or network fails
    if (!replyText) {
      const q = message.toLowerCase();
      const matched = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );

      if (q.includes('tv') || q.includes('television') || q.includes('screen') || q.includes('oled') || q.includes('qled')) {
        const tvs = products.filter(p => p.categoryName.toLowerCase().includes('tv'));
        replyText = `### Top Television Recommendations at PinkTech Electronics:
Here are our top-rated TV models currently in stock:
${tvs.map(t => `- **${t.name}** (${t.brand}) — **$${(t.discountPrice ?? t.price).toFixed(2)}** ${t.discountPrice ? `*(Regular $${t.price})*` : ''}\n  - Specs: ${Object.entries(t.specifications).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' | ')}\n  - Status: ${t.stockQuantity > 0 ? `In Stock (${t.stockQuantity} units)` : 'Out of stock'}`).join('\n\n')}

*Note: You can view full specs on our Shop page. Remember to sign in before proceeding to checkout!*`;
      } else if (q.includes('radio') || q.includes('fm') || q.includes('am')) {
        const radios = products.filter(p => p.categoryName.toLowerCase().includes('radio'));
        replyText = `### Featured Radios at PinkTech Electronics:
${radios.map(r => `- **${r.name}** — **$${(r.discountPrice ?? r.price).toFixed(2)}**\n  - ${r.description}\n  - Availability: ${r.stockQuantity > 0 ? `${r.stockQuantity} in stock` : 'Sold out'}`).join('\n\n')}

Need assistance with tuning or rechargeable battery life? Let me know!`;
      } else if (q.includes('speaker') || q.includes('soundbar') || q.includes('theatre') || q.includes('audio') || q.includes('bass')) {
        const audio = products.filter(p =>
          p.categoryName.toLowerCase().includes('speaker') ||
          p.categoryName.toLowerCase().includes('soundbar') ||
          p.categoryName.toLowerCase().includes('theatre')
        );
        replyText = `### Premium Audio & Home Theatre Systems:
${audio.map(a => `- **${a.name}** (${a.categoryName}) — **$${(a.discountPrice ?? a.price).toFixed(2)}**\n  - Power & Features: ${Object.entries(a.specifications).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' | ')}\n  - Status: ${a.stockQuantity > 0 ? 'Available Now' : 'Currently Unavailable'}`).join('\n\n')}`;
      } else if (q.includes('delivery') || q.includes('ship') || q.includes('cost')) {
        replyText = `### Delivery Procedures & Shipping:
- **Standard Courier Delivery**: $15 flat rate nationwide.
- **FREE Shipping**: On all orders over $300!
- **Estimated Delivery Time**: 2 to 4 business days. Real-time order tracking is available in your Customer Dashboard after dispatch.`;
      } else if (q.includes('pay') || q.includes('paystack') || q.includes('card')) {
        replyText = `### Payment Methods & Security:
- All transactions are securely processed through **Paystack**.
- We accept **Mastercard, Visa, Verve debit/credit cards**, and bank transfers.
- Card details are never stored on our servers.`;
      } else if (q.includes('how to buy') || q.includes('purchase') || q.includes('register') || q.includes('account')) {
        replyText = `### How to Purchase on PinkTech:
1. **Browse**: Guests can freely explore all televisions, radios, and speakers.
2. **Sign In / Register**: When you are ready to buy, simply create a free account or log in.
3. **Add to Cart & Checkout**: Add your desired items to your cart and proceed to checkout.
4. **Complete Payment**: Pay safely via Paystack. You will instantly receive an order confirmation and live tracking!`;
      } else if (matched.length > 0) {
        replyText = `### Matching Products from our Live Database:
${matched.slice(0, 3).map(m => `- **${m.name}** — **$${(m.discountPrice ?? m.price).toFixed(2)}**\n  - Category: ${m.categoryName}\n  - In Stock: ${m.stockQuantity > 0 ? `${m.stockQuantity} units available` : 'Out of stock'}\n  - Description: ${m.description}`).join('\n\n')}

Would you like more technical details or help comparing any of these?`;
      } else {
        replyText = `Hello! I am **Pinky**, your PinkTech Electronics shopping assistant. I have direct access to our live inventory of LED TVs, Smart 4K TVs, Vintage and Digital Radios, Bluetooth Speakers, Soundbars, and 7.1 Home Theatre systems.\n\nHow can I help you today? You can ask me to **recommend a TV**, **compare speakers**, or explain **delivery procedures**!`;
      }
    }

    // Save assistant reply
    await db.saveChatMessage({
      sessionId,
      role: 'assistant',
      content: replyText,
    });

    res.json({
      success: true,
      reply: replyText,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/chatbot/sessions (Admin view)
router.get('/sessions', async (_req, res) => {
  try {
    const db = getDB();
    const sessions = await db.getAllChatSessions();
    res.json({ success: true, count: sessions.length, sessions });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
