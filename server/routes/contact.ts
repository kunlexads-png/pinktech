import { Router } from 'express';
import { getDB } from '../db/index.js';

const router = Router();

// POST /api/contact (Public contact inquiry)
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, subject, and message are required.' });
    }

    const db = getDB();
    const created = await db.createCustomerMessage({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : undefined,
      subject: subject.trim(),
      message: message.trim(),
      isRead: false,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received by PinkTech Support. We will reply within 24 hours.',
      inquiryId: created.id,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
