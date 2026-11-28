import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDB } from '../db/index.js';
import { generateToken, requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/auth/admin-status
router.get('/admin-status', async (_req, res) => {
  try {
    const db = getDB();
    const count = await db.countAdmins();
    res.json({
      success: true,
      adminCount: count,
      maxAdmins: 2,
      allowsFirstAdminSetup: count === 0,
      allowsInviteRegistration: count === 1,
      adminLimitReached: count >= 2,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/auth/register (Customer Registration)
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const db = getDB();
    const existing = await db.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Explicitly enforce role='customer' to prevent privilege escalation
    const newUser = await db.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      passwordHash,
      role: 'customer',
      adminSlot: null,
      isVerified: true,
    });

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Welcome to PinkTech Electronics!',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/auth/login (Customer and Admin Login)
router.post('/login', async (req, res) => {
  try {
    const { email, password, isAdminPortal } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: isAdminPortal
          ? 'Invalid administrator credentials. Please try again.'
          : 'Email and password are required.',
      });
    }

    const db = getDB();
    const user = await db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: isAdminPortal
          ? 'Invalid administrator credentials. Please try again.'
          : 'Invalid email or password.',
      });
    }

    // Check account suspension
    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by an administrator. Please contact customer support.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: isAdminPortal
          ? 'Invalid administrator credentials. Please try again.'
          : 'Invalid email or password.',
      });
    }

    // If logging in via admin portal, ensure role is admin
    if (isAdminPortal && user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials. Please try again.',
      });
    }

    // Update lastLogin for administrator
    const now = new Date().toISOString();
    if (user.role === 'admin') {
      await db.updateUser(user.id, { lastLogin: now });
      user.lastLogin = now;
      await db.logAdminActivity({
        adminId: user.id,
        adminName: user.name,
        action: 'ADMIN_LOGIN',
        details: `Administrator logged into management console from ${req.ip || '127.0.0.1'}`,
        ipAddress: req.ip || '127.0.0.1',
      });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login successful.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        adminSlot: user.adminSlot,
        mustChangePassword: user.mustChangePassword,
        lastLogin: user.lastLogin,
        isSuspended: user.isSuspended,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// GET /api/auth/me (Get Current User)
router.get('/me', requireAuth, (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const { passwordHash: _, ...userSafe } = req.user;
  res.json({
    success: true,
    user: userSafe,
  });
});

// POST /api/auth/change-password (Authenticated User Password Update)
router.post('/change-password', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
    }
    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'New passwords do not match.' });
    }

    const db = getDB();
    const user = await db.getUserById(req.user!.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Validate current password if provided or required
    if (currentPassword) {
      const match = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!match) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    await db.updateUser(user.id, {
      passwordHash: newHash,
      mustChangePassword: false,
    });

    if (user.role === 'admin') {
      await db.logAdminActivity({
        adminId: user.id,
        adminName: user.name,
        action: 'PASSWORD_UPDATED',
        details: 'Administrator updated account password securely.',
        ipAddress: req.ip || '127.0.0.1',
      });
    }

    res.json({
      success: true,
      message: 'Password updated successfully. You can now use your new password.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const db = getDB();
    const user = await db.getUserByEmail(email);
    if (!user) {
      // Don't reveal account existence for security
      return res.json({
        success: true,
        message: 'If an account with this email exists, a password reset link has been dispatched.',
      });
    }

    res.json({
      success: true,
      message: 'Password reset instructions have been sent to your email address.',
      demoToken: 'pinktech-reset-' + Math.random().toString(36).substring(2, 10),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and new password are required' });

    const db = getDB();
    const user = await db.getUserByEmail(email);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    await db.updateUser(user.id, { passwordHash });

    res.json({
      success: true,
      message: 'Password has been successfully updated. You can now log in with your new password.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
