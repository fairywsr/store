# Full-Stack E-Commerce Platform

A full-stack e-commerce monorepo consisting of a customer-facing storefront, an admin analytics & management dashboard, and an Express + PostgreSQL REST API featuring Stripe payments, Cloudinary media storage, and Gemini AI-powered product search.

## Live Deployments

- **Customer Storefront:** https://e-commerce-store12.netlify.app/
- **Admin Dashboard:** https://e-commerce-admin12.netlify.app/

---

## Project Structure

```text
store/
├── client/             # Customer-facing storefront (React + Vite + Tailwind CSS)
├── E-commerce-Admin/   # Admin dashboard (React + Vite + Tailwind CSS + Recharts)
└── server/             # Backend REST API (Express 5 + PostgreSQL)
```

---

## Tech Stack

### Storefront (`client`)
- **Framework:** React 19, Vite 7
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **Routing:** React Router v7 (`react-router-dom`)
- **Styling & UI:** Tailwind CSS, `tailwindcss-animate`, `lucide-react`, `react-toastify`
- **Payments & HTTP:** Stripe (`@stripe/react-stripe-js`, `@stripe/stripe-js`), Axios

### Admin Dashboard (`E-commerce-Admin`)
- **Framework:** React 19, Vite 6
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **Routing:** React Router v7 (`react-router-dom`)
- **Charts & UI:** Recharts, Tailwind CSS, `lucide-react`, `react-toastify`
- **HTTP:** Axios

### Backend (`server`)
- **Runtime & Framework:** Node.js (ESM), Express 5
- **Database:** PostgreSQL (`pg`) with auto-initialized tables (`users`, `products`, `product_reviews`, `orders`, `order_items`, `shipping_info`, `payments`)
- **Auth & Security:** JWT (`jsonwebtoken`), HTTP-only cookies (`cookie-parser`), `bcrypt`, `cors`
- **Media & Email:** Cloudinary, `express-fileupload`, Nodemailer
- **Payments & AI:** Stripe (Payment Intents & Webhooks), Google Gemini API (`gemini-2.0-flash`)

---

## Key Features

### Customer Storefront (`client`)
- Browse products with category, price range, rating, availability, and pagination filters
- AI-powered natural language product search modal (`/api/v1/product/ai-search`)
- Product detail pages with customer reviews and ratings
- Persistent shopping cart sidebar & dedicated cart page
- User authentication (register, login, profile updates, password reset via email)
- Stripe checkout flow and order history tracking
- Light/dark theme support

### Admin Dashboard (`E-commerce-Admin`)
- Role-protected admin authentication (`Admin` role required)
- Analytics dashboard with monthly sales charts, order status charts, top-selling products, and summary stats
- Full product CRUD with image uploads (create, view, update, delete)
- Order management (view all orders, update order status, delete orders)
- User management (view users, delete users)

### Backend API (`server`)
Base path: `/api/v1`

- **Auth (`/api/v1/auth`):** `/register`, `/login`, `/me`, `/logout`, `/password/forget`, `/password-reset/:token`, `/password-update`, `/update-profile`
- **Products (`/api/v1/product`):** `/` (list/filter), `/singleproduct/:productId`, `/post-new-review/:productId`, `/delete-review/:productId`, `/ai-search`, plus admin routes `/admin/create`, `/admin/product-update/:productId`, `/admin/product-delete/:productId`
- **Orders (`/api/v1/order`):** `/new`, `/orders/me`, `/:orderId`, plus admin routes `/admin/all-orders`, `/admin/update/:orderId`, `/admin/delete/:orderId`
- **Admin (`/api/v1/admin`):** `/allusers`, `/delete-user/:id`, `/dashboard-stats`
- **Payments (`/api/v1/payment/webhook`):** Stripe webhook handler for `payment_intent.succeeded` (updates payment/order status and decrements product stock)

---

## Local Development Setup

### Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL database
- Cloudinary account, Stripe account, SMTP credentials, and a Google Gemini API key

### 1. Backend (`server`)

```bash
cd server
npm install
```

Create `server/.env` with the following variables:

```env
PORT=4000
FRONTEND_URL=http://localhost:5173
FRONTEND_ADMIN_URL=http://localhost:5174
DATABASE_URL=your_postgres_connection_string

JWT_SECRET_KEY=your_jwt_secret
JWT_EXPIRES_IN=7d
COOKIE_EXPIRES_IN=7

CLOUDINARY_CLIENT_NAME=your_cloud_name
CLOUDINARY_CLIENT_API=your_api_key
CLOUDINARY_CLIENT_SECRET=your_api_secret

SMTP_HOST=your_smtp_host
SMTP_SERVICE=your_smtp_service
SMTP_PORT=your_smtp_port
SMTP_MAIL=your_smtp_email
SMTP_PASSWORD=your_smtp_password

STRIPE_FRONTEND=your_stripe_publishable_key
STRIPE_SECRET=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key
```

Start the server:

```bash
npm run dev
```

### 2. Customer Storefront (`client`)

```bash
cd client
npm install
```

Create `client/.env`:

```env
STRIPE_FRONTEND=your_stripe_publishable_key
```

> **Note:** Update `baseURL` in `client/src/lib/axios.js` if pointing to a local backend instead of the deployed API.

Start the storefront:

```bash
npm run dev
```

### 3. Admin Dashboard (`E-commerce-Admin`)

```bash
cd E-commerce-Admin
npm install
```

Create `E-commerce-Admin/.env`:

```env
frontendUrl=http://localhost:5173
MODE=development
```

> **Note:** Update `baseURL` in `E-commerce-Admin/src/lib/axios.js` if pointing to a local backend instead of the deployed API.

Start the admin dashboard:

```bash
npm run dev
```

---

## Build Scripts

Run `npm run build` inside `client/` or `E-commerce-Admin/` to generate production bundles in `dist/`.
