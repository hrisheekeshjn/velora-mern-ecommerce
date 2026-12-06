# Velora — MERN Commerce Platform

A responsive, animated full-stack e-commerce capstone built with MongoDB, Express, React and Node.js.

## Showcase features
- Premium storefront with featured products, catalogue browsing, search, category filtering and sorting
- 24 seeded products across 6 categories with product imagery, stock and compare-at pricing
- Customer/admin roles, JWT authentication, bcrypt password hashing and protected routes
- Persistent server-side cart and wishlist
- Saved delivery addresses and checkout with clearly labelled mock payment
- Six sample orders across Placed, Confirmed, Shipped, Delivered and Cancelled states
- Admin dashboard with sales/order/customer/product metrics, recent orders, product/category management and order fulfilment controls
- Responsive UI, Framer Motion transitions, reusable components and toast feedback

## Tech stack
- Frontend: React, Vite, React Router, Axios, Framer Motion, Lucide React
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
- Payment: Demo-only mock payment. No real card details are collected.

## Requirements
Node.js 18+, npm, MongoDB Community or MongoDB Atlas.

## Run locally
1. Create a MongoDB database and copy `server/.env.example` to `server/.env`.
2. Set `MONGO_URI` to your MongoDB connection string and set a long random `JWT_SECRET`.
3. From `server/`, run `npm install`.
4. From `server/`, run `npm run seed` to create showcase accounts, categories, products, a customer address, cart, wishlist and sample orders.
5. From `server/`, run `npm run dev`.
6. In a second terminal, from `client/`, run `npm install` and `npm run dev`.
7. Open `http://localhost:5173`.

## Demo accounts
- Admin: `admin@velora.demo` / `Admin123!`
- Main customer: `customer@velora.demo` / `Customer123!`
- Extra customers: `aarav@velora.demo`, `mira@velora.demo`, `kabir@velora.demo` — all use `Customer123!`.

These are local demonstration credentials only. Change them before any public deployment.

## Seed behaviour and reset warning
`npm run seed` is designed for the showcase database. It upserts the named demo accounts, six demo categories and 24 named demo products. It deletes and recreates orders, carts and wishlists belonging to the seeded demo customers, and updates the main demo customer's Home address. It does not delete unrelated users or their orders. Do not run it against a production database.

## Environment variables
Server (`server/.env`):
- `PORT` — API port, default 5000
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret used to sign JWTs
- `CLIENT_URL` — frontend origin for CORS
- `NODE_ENV` — development or production

Client (`client/.env`, optional):
- `VITE_API_URL` — API base URL, default http://localhost:5000/api

## Deploy to Render + MongoDB Atlas
The repo includes a `render.yaml` Blueprint that deploys a single Render web service: Express serves the API at `/api` and the built React app from `client/dist`, so no CORS setup is needed.
1. Create a free MongoDB Atlas cluster, a database user, and allow network access from `0.0.0.0/0`. Copy the connection string (include a database name, e.g. `/velora`).
2. In Render, choose **New > Blueprint**, select this repository, and enter `MONGO_URI` when prompted. `JWT_SECRET` is generated automatically.
3. Optionally seed showcase data once from your machine: `cd server && MONGO_URI="<atlas uri>" npm run seed`. Change the demo passwords afterwards.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/products`, `GET /api/products/:id`, admin CRUD at `/api/products`
- `GET/POST/PUT/DELETE /api/categories`
- `GET /api/cart`, `POST /api/cart/items`, `PATCH/DELETE /api/cart/items/:productId`
- `GET/POST /api/wishlist`, `DELETE /api/wishlist/:productId`
- `GET/POST /api/addresses`, `PUT/DELETE /api/addresses/:id`
- `POST /api/orders`, `GET /api/orders/my`, `GET /api/orders/:id`
- Admin orders: `GET /api/orders/admin/all`, `PATCH /api/orders/:id/status`
- `GET /api/admin/stats`

## Database model overview
`User`, `Category`, `Product`, `Cart`, `Wishlist`, `Address`, and `Order`. Orders store immutable item and address snapshots so order history remains consistent if a product or address changes later.

## End-to-end demo workflow
1. Sign in as admin and inspect the dashboard, catalogue and sample order queue.
2. Add or edit a product and create a category.
3. Sign in as the main customer, browse/search, add an item to wishlist and cart.
4. Use the preloaded Home address or add another address, then place a mock-paid order.
5. Open customer order history and tracking.
6. Return to admin and update an order status to Confirmed, Shipped or Delivered.

## Notes
- Mock payment is intentionally simulated; it does not collect or process real payment credentials.
- Product image URLs are remote Unsplash demo assets and require internet access in the browser. Replace with your own licensed assets or an approved image-upload service for a final public release.
- Add rate limiting for all sensitive routes, email verification, password reset delivery, audit logging and production monitoring before real-world use.
