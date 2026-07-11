# Luxe Bazaar — Luxury E-Commerce MERN Application

A full-stack luxury fashion & beauty marketplace built with the MERN stack (MongoDB, Express, React, Node.js), styled after the uploaded "The Luxe Bazaar" reference screenshots with an elevated, more premium UI.

## Tech Stack

**Frontend:** React 19 (Vite), JavaScript, React Router DOM, Redux Toolkit, Axios, Tailwind CSS, Framer Motion, React Hook Form, React Hot Toast, React Icons.

**Backend:** Node.js, Express.js, MongoDB (local via Compass), Mongoose, JWT Auth, bcryptjs, Multer (image uploads), Helmet, Rate Limiting.

## Folder Structure

```
luxe-bazaar/
├── server/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # Route handlers (auth, product, cart, order, etc.)
│   ├── middlewares/              # auth, error handling, file upload
│   ├── models/                   # Mongoose schemas
│   ├── routes/                   # Express routers
│   ├── uploads/                  # Uploaded product images
│   ├── utils/                    # asyncHandler, ApiError, generateToken
│   ├── seed.js                   # Demo data seeder
│   ├── server.js                 # App entry point
│   └── .env
└── client/
    ├── src/
    │   ├── components/           # layout, product, cart, home, auth
    │   ├── pages/                # route-level pages incl. /pages/admin
    │   ├── layouts/              # MainLayout, AdminLayout
    │   ├── redux/                # store + slices (auth, cart, wishlist)
    │   ├── services/             # axios API calls
    │   └── App.jsx / main.jsx
    └── .env
```

## Database Schema (Collections)

- **users** — name, email, password (hashed), role (customer/seller/admin), addresses[], wishlist[]
- **categories** — name, slug, image
- **brands** — name, slug, logo
- **products** — title, slug, images[], price, discountPrice, stock, variants[], category, brand, seller, ratings, badge
- **reviews** — product, user, rating, comment (1 review/user/product, auto-recalculates product rating)
- **carts** — user (1:1), items[] (product, qty, size, color, priceAtAdd), couponCode/discount
- **orders** — user, items[], shippingAddress, paymentMethod/status, status + statusHistory[], totals
- **coupons** — code, discountType, discountValue, minOrderAmount, expiresAt

## Setup Instructions

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (MongoDB Compass / `mongod` on `127.0.0.1:27017`)

### 2. Backend Setup
```bash
cd server
npm install
# .env is already configured for local MongoDB:
# MONGO_URI=mongodb://127.0.0.1:27017/luxe_bazaar
npm run dev          # starts on http://localhost:5000
```

### 3. Seed Demo Data (recommended)
```bash
cd server
node seed.js
```
This creates:
- **Admin:** admin@luxebazaar.com / admin123
- **Seller:** seller@luxebazaar.com / seller123
- **Customer:** shubhangieee@gmail.com / customer123
- 3 categories, 3 brands, 8 demo products, and the `LUXE20` coupon (20% off, min ₹999, max ₹500).

### 4. Frontend Setup
```bash
cd client
npm install
npm run dev          # starts on http://localhost:5173
```

The client `.env` already points to `VITE_API_URL=http://localhost:5000/api`.

## Key Features Implemented

- JWT authentication (register/login), role-based access (customer/seller/admin), protected routes
- Profile management, multiple saved addresses, change password
- Product catalog with text search, category/brand/price/rating filters, sorting, pagination
- Product detail page: image gallery, variants (size/color), stock, ratings, reviews (write + list), related products
- Wishlist (toggle, persisted per user)
- Cart as a slide-in drawer: quantity controls, remove item, coupon application, live totals (subtotal, GST, shipping, discount)
- Checkout: address form, payment method selection (COD/Razorpay/Stripe/Wallet placeholders), order summary, coupon
- Orders: order history, status badges, cancel (before shipped), full status history stored server-side
- Admin Dashboard: revenue/orders/users/products stats, manage products (CRUD), manage orders (status updates), manage users (block/unblock), manage coupons (CRUD)
- Seller Dashboard: scoped stats (their products/orders/revenue)
- Image upload endpoint (Multer, served from `/uploads`)
- Centralized error handling, async wrapper, input validation, security middleware (Helmet, CORS, rate limiting)

## API Overview

All endpoints are prefixed with `/api`.

| Resource | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/profile`, `PUT /auth/change-password`, `POST/DELETE /auth/address` |
| Products | `GET /products`, `GET /products/:slug`, `GET /products/collections/:type`, `POST/PUT/DELETE /products` (seller/admin) |
| Categories/Brands | `GET /categories`, `GET /brands`, admin CRUD |
| Cart | `GET/POST /cart`, `PUT/DELETE /cart/:itemId`, `POST /cart/coupon` |
| Wishlist | `GET /wishlist`, `POST /wishlist/:productId` |
| Orders | `POST /orders`, `GET /orders/my`, `GET /orders/:id`, `PUT /orders/:id/cancel`, `GET /orders` (admin/seller), `PUT /orders/:id/status` |
| Reviews | `GET/POST /reviews/:productId`, `DELETE /reviews/:id` |
| Coupons | full CRUD (admin only) |
| Admin | `GET /admin/stats`, `GET /admin/seller-stats`, `GET /admin/users`, `PUT /admin/users/:id/block` |
| Upload | `POST /upload` (multipart, up to 6 images) |

## Deployment Guide (Outline)

1. **Database:** Use MongoDB Atlas or a managed MongoDB instance for production; update `MONGO_URI` in `server/.env`.
2. **Backend:** Deploy `server/` to Render/Railway/EC2. Set `NODE_ENV=production`, `JWT_SECRET` (strong random value), `CLIENT_URL` to your deployed frontend domain.
3. **Frontend:** Run `npm run build` in `client/`, deploy the `dist/` folder to Vercel/Netlify, set `VITE_API_URL` to your deployed backend's `/api` URL.
4. **Images:** For production, swap local Multer disk storage for Cloudinary (the `uploadMiddleware.js`/`uploadController.js` are structured so this is a drop-in swap).
5. **CORS:** Ensure backend `CLIENT_URL` matches your frontend's production origin.

## Notes on Scope

This build covers the full architecture and all core customer/seller/admin flows end-to-end with real, working code (no placeholders). A few of the more peripheral items from the original spec — Cloudinary integration, Redis caching, Google OAuth, refresh-token rotation, OTP/email verification, Razorpay/Stripe live payment integration, and PWA/infinite-scroll polish — are designed for (the schema, routes, and UI hooks support them) but left as documented extension points rather than fully wired up, to keep this a genuinely working, testable deliverable rather than a wall of unverified scaffolding.
