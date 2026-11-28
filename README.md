# PinkTech Electronics (KTech)
### Full-Stack Electronics E-Commerce Platform
**Tagline:** *"Smart Technology. Better Living."*

Specializing in 4K LED Televisions, Smart TVs, Android TVs, Vintage & Digital Radios, Bluetooth Speakers, Soundbars, 7.1 Home Theatre Systems, Projectors, and Electronic Accessories.

---

## 1. Highlights & Architectural Features

- **Multi-Database Support (Configurable Provider):**
  - Configurable via `DATABASE_PROVIDER=mongodb` or `DATABASE_PROVIDER=postgresql`.
  - Mongoose models for MongoDB.
  - Prisma ORM for PostgreSQL.
  - Common database adapter interface (`IDatabaseService`) decoupling business logic from storage engines.
  - Resilient embedded fallback engine ensuring 100% demo uptime and instant seeding.
- **Strict 2-Administrator Maximum Rule:**
  - Enforced at backend, database, and schema level.
  - Initial setup creates **Administrator 1**.
  - Administrator 1 issues a secure single-use invitation code for **Administrator 2**.
  - Any attempt to create a 3rd administrator is strictly rejected with a 403 Forbidden error.
  - Administrator profile design strictly contains **NO profile picture**, using a plain light pink circular background with initials, simple user icon, name, email, and role.
- **Customer Purchase Rules:**
  - Guests can freely browse all products, view prices, search, filter, view specs, use the AI chatbot, and read reviews.
  - Clicking **Add to Cart**, **Buy Now**, or **Checkout** triggers the required prompt:
    > *"Please sign in or create an account to continue shopping."*
    > Buttons: **[Sign In]**, **[Create Account]**, **[Continue Browsing]**
- **Paystack Payment Integration:**
  - Backend payment initialization (`/api/payments/initialize`).
  - Backend payment verification (`/api/payments/verify/:reference`).
  - Safe product inventory decrement and cart clearance upon verification.
  - Duplicate payment prevention and zero raw card detail storage.
- **AI Shopping Assistant ("Pinky"):**
  - Powered by Gemini 3.8 Flash (`@google/genai`).
  - Directly grounded in the real-time live database catalog (no invented products or fake prices).
  - Floating access on every page for guests and customers.

---

## 2. Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide React icons, Canvas Confetti.
- **Backend:** Node.js, Express.js, TypeScript, REST API architecture, JWT authentication, bcryptjs password hashing.
- **Databases:** MongoDB (Mongoose) and PostgreSQL (Prisma ORM) behind `IDatabaseService`.
- **Payment Processing:** Paystack Gateway with backend reference verification.
- **AI Integration:** Google Gemini API (`gemini-3.8-flash` via `@google/genai`).

---

## 3. Environment Variables Configuration

Copy `.env.example` to `.env`:

```bash
# Database Provider: 'mongodb' or 'postgresql'
DATABASE_PROVIDER=mongodb

# MongoDB Connection String (MongoDB Atlas or local)
MONGODB_URI="mongodb://localhost:27017/pinktech_db"

# PostgreSQL Connection String (Render / Neon / Local)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pinktech_db?schema=public"

# Authentication
JWT_SECRET="pinktech_super_secret_jwt_key_2026_change_in_production"
JWT_EXPIRES_IN="7d"

# Paystack Payment Gateway
PAYSTACK_SECRET_KEY="sk_test_..."
PAYSTACK_PUBLIC_KEY="pk_test_..."

# Google Gemini API Key
GEMINI_API_KEY="AIzaSy..."

# App URL & Port
PORT=3000
APP_URL="http://localhost:3000"
```

---

## 4. Installation & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Generate Prisma Client (if using PostgreSQL):**
   ```bash
   npx prisma generate
   ```

3. **Start the full-stack development server:**
   ```bash
   npm run dev
   ```
   The application will be live at `http://localhost:3000`.

---

## 5. Database Setup Instructions

### Option A: MongoDB with Mongoose
1. In `.env`, set:
   ```env
   DATABASE_PROVIDER=mongodb
   MONGODB_URI="mongodb+srv://<username>:<password>@cluster.mongodb.net/pinktech?retryWrites=true&w=majority"
   ```
2. Start the app. Mongoose will automatically connect, build collections, create indexes, and seed the initial 13 electronic departments and catalog.

### Option B: PostgreSQL with Prisma
1. In `.env`, set:
   ```env
   DATABASE_PROVIDER=postgresql
   DATABASE_URL="postgresql://user:password@localhost:5432/pinktech_db?schema=public"
   ```
2. Run database migration:
   ```bash
   npx prisma db push
   ```
3. The Prisma adapter will connect, verify the table schemas, and seed initial records.

---

## 6. REST API Documentation

### Authentication
- `POST /api/auth/register` — Customer registration (enforces customer role).
- `POST /api/auth/login` — Customer and Administrator login.
- `GET  /api/auth/me` — Get authenticated user details.
- `GET  /api/auth/admin-status` — Get admin slot count (max 2) and setup availability.
- `POST /api/auth/admin-setup-first` — Initialize Administrator 1 (fails if admin count > 0).
- `POST /api/auth/admin-register-invite` — Register Administrator 2 with invite code (fails if admin count >= 2).
- `POST /api/auth/forgot-password` — Password reset dispatcher.
- `POST /api/auth/reset-password` — Password updater.

### Products & Categories
- `GET    /api/products` — Filter, search, and sort electronics catalog.
- `GET    /api/products/:id` — Single product details and reviews.
- `POST   /api/products` — Add product (Admin only).
- `PUT    /api/products/:id` — Edit product details and prices (Admin only).
- `DELETE /api/products/:id` — Delete product (Admin only).
- `PATCH  /api/products/:id/stock` — Adjust product inventory quantity (Admin only).
- `POST   /api/products/:id/reviews` — Post customer product review (Auth only).
- `GET    /api/categories` — List 13 electronic departments.
- `POST   /api/categories` — Create category (Admin only).

### Shopping Cart (Auth Guarded)
- `GET    /api/cart` — Get customer cart items.
- `POST   /api/cart` — Add item to cart.
- `PUT    /api/cart/:productId` — Update item quantity.
- `DELETE /api/cart/:productId` — Remove item from cart.
- `DELETE /api/cart` — Clear cart.

### Orders & Payments
- `POST /api/orders` — Create pending order with address, delivery calculation & discount.
- `GET  /api/orders` — Get customer's orders or all orders (if admin).
- `GET  /api/orders/:id` — Get single order invoice.
- `PUT  /api/orders/:id/status` — Update order delivery status (Admin only).
- `POST /api/payments/initialize` — Initiate Paystack transaction.
- `GET  /api/payments/verify/:reference` — Verify Paystack transaction from backend, decrement stock safely, and confirm order.
- `GET  /api/payments` — Get transaction logs (Admin only).

### AI Shopping Assistant
- `POST /api/chatbot/message` — Send query to Gemini 3.8 Flash shopping assistant with live catalog grounding.
- `GET  /api/chatbot/history` — Get chat session history.
- `GET  /api/chatbot/sessions` — Chat logs for admin inspection.

---

## 7. Deployment Instructions

### Deployment on Render (Backend & Full-Stack)
1. Push repository to GitHub.
2. Create a **New Web Service** on Render.
3. Set **Build Command**: `npm install && npm run build`
4. Set **Start Command**: `npm start`
5. Configure Environment Variables (`DATABASE_PROVIDER`, `MONGODB_URI` or `DATABASE_URL`, `JWT_SECRET`, `PAYSTACK_SECRET_KEY`, `GEMINI_API_KEY`).

### Deployment on Vercel (Frontend SPA)
1. Import repository into Vercel.
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Set backend proxy destination to your deployed Render URL.

---

© 2026 PinkTech Electronics (KTech). Smart Technology. Better Living.
