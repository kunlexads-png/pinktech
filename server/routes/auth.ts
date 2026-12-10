
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { Resend } from 'resend';
import { getDB } from '../db/index.js';
import { generateToken, requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();

const VERIFICATION_EXPIRY_HOURS = 24;
const RESEND_COOLDOWN_SECONDS = 60;

function hashVerificationToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character];
  });
}

function getFrontendUrl(): string {
  return (process.env.FRONTEND_URL || 'https://pinktech-ruby.vercel.app')
    .replace(/\/+$/, '');
}

function getBackendUrl(): string {
  return (process.env.BACKEND_URL || 'https://pinktech-uavl.onrender.com')
    .replace(/\/+$/, '');
}

async function sendVerificationEmail(
  email: string,
  name: string,
  token: string
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM;

  if (!apiKey || !emailFrom) {
    console.error('Email verification is not configured. Check RESEND_API_KEY and EMAIL_FROM.');
    return false;
  }

  try {
    const resend = new Resend(apiKey);

    const verificationUrl =
      `${getBackendUrl()}/api/auth/verify-email?token=${encodeURIComponent(token)}`;

    const safeName = escapeHtml(name);

    const { error } = await resend.emails.send({
      from: emailFrom,
      to: email,
      subject: 'Verify your PinkTech Electronics account',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #333;">
          <h2 style="color: #db2777;">Welcome to PinkTech Electronics!</h2>

          <p>Hello ${safeName},</p>

          <p>Thank you for creating an account with PinkTech Electronics.</p>

          <p>Please verify your email address by clicking the button below:</p>

          <p style="margin: 30px 0;">
            <a
              href="${verificationUrl}"
              style="background-color: #db2777; color: white; padding: 14px 24px; text-decoration: none; border-radius: 6px; display: inline-block;"
            >
              Verify My Email
            </a>
          </p>

          <p>This verification link expires in 24 hours.</p>

          <p>If you did not create this account, you can ignore this email.</p>

          <p>Thank you,<br />PinkTech Electronics Team</p>
        </div>
      `,
    });

    if (error) {
      console.error('Resend email error:', error.message);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Verification email failed:', (err as Error).message);
    return false;
  }
}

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
    res.status(500).json({
      success: false,
      message: (err as Error).message,
    });
  }
});

// POST /api/auth/register
// Customer registration: creates an unverified account and sends a verification email.
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const db = getDB();
    const existing = await db.getUserByEmail(normalizedEmail);

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Generate a secure random verification token.
    const verificationToken = randomBytes(32).toString('hex');
    const verificationTokenHash = hashVerificationToken(verificationToken);

    const verificationExpiresAt = new Date(
      Date.now() + VERIFICATION_EXPIRY_HOURS * 60 * 60 * 1000
    );

    const now = new Date();

    // Always create customer registrations as unverified.
    const newUser = await db.createUser({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      passwordHash,
      role: 'customer',
      adminSlot: null,
      isVerified: false,
      emailVerificationTokenHash: verificationTokenHash,
      emailVerificationExpiresAt: verificationExpiresAt,
      emailVerificationSentAt: now,
    });

    const emailSent = await sendVerificationEmail(
      newUser.email,
      newUser.name,
      verificationToken
    );

    return res.status(201).json({
      success: true,
      emailSent,
      message: emailSent
        ? 'Your account has been created. Please check your email and click the verification link before logging in.'
        : 'Your account has been created, but the verification email could not be sent. Please try resending the verification email.',
      email: newUser.email,
    });
  } catch (err) {
    console.error('Registration error:', (err as Error).message);

    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.',
    });
  }
});

// GET /api/auth/verify-email
// Verifies a customer's email using the hashed token stored in the database.
router.get('/verify-email', async (req, res) => {
  try {
    const token =
      typeof req.query.token === 'string' ? req.query.token : '';

    if (!token) {
      return res.status(400).send(`
        <h2>Invalid verification link</h2>
        <p>The verification token is missing.</p>
      `);
    }

    const db = getDB();
    const tokenHash = hashVerificationToken(token);

    // Find the user whose stored token hash matches this token.
    const users = await db.listUsers();

    const user = users.find(
      candidate =>
        candidate.emailVerificationTokenHash === tokenHash
    );

    if (!user) {
      return res.status(400).send(`
        <html>
          <body style="font-family: Arial; text-align: center; padding: 50px;">
            <h2>Invalid verification link</h2>
            <p>This link is invalid or has already been used.</p>
            <a href="${getFrontendUrl()}">Return to PinkTech</a>
          </body>
        </html>
      `);
    }

    if (user.isVerified) {
      return res.send(`
        <html>
          <body style="font-family: Arial; text-align: center; padding: 50px;">
            <h2>Email already verified</h2>
            <p>Your PinkTech account has already been verified.</p>
            <a href="${getFrontendUrl()}">Continue to PinkTech</a>
          </body>
        </html>
      `);
    }

    const expiresAt = user.emailVerificationExpiresAt
      ? new Date(user.emailVerificationExpiresAt)
      : null;

    if (!expiresAt || Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() < Date.now()) {
      return res.status(400).send(`
        <html>
          <body style="font-family: Arial; text-align: center; padding: 50px;">
            <h2>Verification link expired</h2>
            <p>Your verification link has expired. Please request a new verification email.</p>
            <a href="${getFrontendUrl()}">Return to PinkTech</a>
          </body>
        </html>
      `);
    }

    await db.updateUser(user.id, {
      isVerified: true,
      emailVerificationTokenHash: null,
      emailVerificationExpiresAt: null,
      emailVerificationSentAt: null,
    });

    return res.send(`
      <html>
        <body style="font-family: Arial; text-align: center; padding: 50px;">
          <h2 style="color: #db2777;">Email successfully verified!</h2>
          <p>Your PinkTech Electronics account is now active.</p>
          <p>You can now log in to your account.</p>
          <a
            href="${getFrontendUrl()}"
            style="background-color: #db2777; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;"
          >
            Continue to PinkTech
          </a>
        </body>
      </html>
    `);
  } catch (err) {
    console.error('Email verification error:', (err as Error).message);

    return res.status(500).send(`
      <h2>Verification failed</h2>
      <p>Something went wrong. Please try again later.</p>
    `);
  }
});

// POST /api/auth/resend-verification
// Sends a new verification email with a 60-second cooldown.
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email address is required.',
      });
    }

    const db = getDB();
    const user = await db.getUserByEmail(email.trim().toLowerCase());

    // Do not reveal whether an email address has an account.
    const genericMessage =
      'If an unverified account exists with this email, verification instructions will be sent.';

    if (!user || user.role !== 'customer' || user.isVerified) {
      return res.json({
        success: true,
        message: genericMessage,
      });
    }

    // Enforce the resend cooldown.
    if (user.emailVerificationSentAt) {
      const lastSentAt = new Date(user.emailVerificationSentAt).getTime();

      if (!Number.isNaN(lastSentAt)) {
        const elapsedSeconds = (Date.now() - lastSentAt) / 1000;
        const remainingSeconds = Math.ceil(
          RESEND_COOLDOWN_SECONDS - elapsedSeconds
        );

        if (remainingSeconds > 0) {
          return res.status(429).json({
            success: false,
            message: `Please wait ${remainingSeconds} seconds before requesting another verification email.`,
            retryAfterSeconds: remainingSeconds,
          });
        }
      }
    }

    const verificationToken = randomBytes(32).toString('hex');
    const verificationTokenHash = hashVerificationToken(verificationToken);

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + VERIFICATION_EXPIRY_HOURS * 60 * 60 * 1000
    );

    await db.updateUser(user.id, {
      emailVerificationTokenHash: verificationTokenHash,
      emailVerificationExpiresAt: expiresAt,
      emailVerificationSentAt: now,
    });

    const emailSent = await sendVerificationEmail(
      user.email,
      user.name,
      verificationToken
    );

    if (!emailSent) {
      console.error('Could not resend verification email to customer.');
    }

    return res.json({
      success: true,
      message: genericMessage,
    });
  } catch (err) {
    console.error('Resend verification error:', (err as Error).message);

    return res.status(500).json({
      success: false,
      message: 'Unable to process your request right now. Please try again later.',
    });
  }
});

// POST /api/auth/login
// Customer and administrator login.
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

    // Ensure only administrators can use the administrator portal.
    if (isAdminPortal && user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials. Please try again.',
      });
    }

    // Block unverified customers, but do not block administrators.
    if (user.role === 'customer' && !user.isVerified) {
      return res.status(403).json({
        success: false,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Please verify your email address before logging in. You can request a new verification email.',
      });
    }

    // Record administrator login activity.
    const now = new Date().toISOString();

    if (user.role === 'admin') {
      user.lastLogin = now;

      await db.updateUser(user.id, {
        lastLogin: now,
      });

      await db.logAdminActivity({
        adminId: user.id,
        adminName: user.name,
        action: 'ADMIN_LOGIN',
        details: `Administrator logged into management console from ${req.ip || '127.0.0.1'}`,
        ipAddress: req.ip || '127.0.0.1',
      });
    }

    const token = generateToken(user);

    return res.json({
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
    console.error('Login error:', (err as Error).message);

    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.',
    });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req: AuthRequest, res) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authenticated',
    });
  }

  const { passwordHash: _, ...userSafe } = req.user;

  return res.json({
    success: true,
    user: userSafe,
  });
});

// POST /api/auth/change-password
router.post('/change-password', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match.',
      });
    }

    const db = getDB();
    const user = await db.getUserById(req.user!.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (currentPassword) {
      const match = await bcrypt.compare(currentPassword, user.passwordHash);

      if (!match) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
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

    return res.json({
      success: true,
      message: 'Password updated successfully. You can now use your new password.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: (err as Error).message,
    });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const db = getDB();
    const user = await db.getUserByEmail(email);

    if (!user) {
      return res.json({
        success: true,
        message: 'If an account with this email exists, a password reset link has been dispatched.',
      });
    }

    return res.json({
      success: true,
      message: 'Password reset instructions have been sent to your email address.',
      demoToken: 'pinktech-reset-' + Math.random().toString(36).substring(2, 10),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: (err as Error).message,
    });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and new password are required',
      });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const db = getDB();
    const user = await db.getUserByEmail(email);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    await db.updateUser(user.id, { passwordHash });
    return res.json({
      success: true,
      message: 'Password has been successfully updated. You can now log in with your new password.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: (err as Error).message,
    });
  }
});
export default router;
