# GreenRoots — Premium Plants & Seeds Store

A full-stack MERN botanical e-commerce web application built with **React (JSX)**, **Tailwind CSS**, **Express.js**, **Node.js**, **MongoDB (Mongoose)**, JWT authentication, and Recharts analytics.

## Features

- **Storefront**: Botanical editorial homepage, 9 product categories, real DB statistics, newsletter signup, and customer testimonials.
- **Shop & Product Details**: Live search, sidebar & mobile drawer filters (category, price range, stock, rating), sorting, pagination, image zoom, gallery thumbnails, botanical/seed specs, product comparison, and verified reviews.
- **Cart & Checkout**: Persistent cart sync, coupon validation (`SEED20`, `GREEN10`, `WELCOME150`), 3-step checkout with Razorpay test-mode HMAC signature verification, UPI, and Cash on Delivery.
- **User Account & Plant Care Assistant**: JWT HttpOnly cookie auth, profile & saved addresses, wishlist, order tracking, Care Library, and My Garden recurring watering reminders.
- **Admin Dashboard (`/admin`)**: Role-protected analytics (Recharts), product CRUD with `multer` image uploads, category management, order status updates, customer directory, review moderation, coupon builder, store settings, and CSV sales export.

## Local Setup

1. Install dependencies:
   ```bash
   cd greenroots
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env`):
   - Optional `MONGODB_URI` to connect to MongoDB Atlas or local MongoDB. If omitted, the server automatically uses a persistent local store (`data/greenroots.json`) pre-seeded with catalog products and demo accounts.
   - Optional `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`.
3. Start development server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build and run for production:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## Deploy on Render

A `render.yaml` Blueprint is included at the repository root, or configure manually:

- **Root Directory**: `greenroots` (or leave blank — root `package.json` forwards scripts automatically)
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Environment Variables**: `NODE_ENV=production`, `JWT_SECRET`, and optionally `MONGODB_URI`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

## Demo Accounts

- **Customer**: `customer@greenroots.com` / `GreenRoots@123`
- **Admin**: `admin@greenroots.com` / `Admin@1234`
