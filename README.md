<<<<<<< HEAD
# QuickKart — Quick Commerce Grocery Delivery Application

A full-stack, Blinkit-inspired instant grocery delivery platform built with **React + Vite + Tailwind CSS**, **Node.js + Express**, **MySQL (`quickkart_db`)**, **Socket.io**, **JWT + bcrypt**, **Razorpay (test mode)**, **Cloudinary / local uploads**, and **CSV/PDF reporting**.

## Project Structure

```
quickkart/
├── frontend/          # React + Vite + Tailwind CSS SPA (Customer, Admin, Delivery Partner)
├── backend/           # Express REST API + Socket.io server + MySQL pool + PDF/CSV reports
├── database/          # database.sql (17 relational tables + store_settings + rich seed data)
├── uploads/           # Generated local product & category SVG artwork + uploaded images
├── .env.example       # Environment variable reference
└── README.md
```

## Features Included

### 1. Customer Storefront (`/`)
- Sticky header with logo, location selector (with optional Google Maps embed), live search suggestions & recent searches, profile menu, and slide-over Cart Drawer.
- 12 categories with product counts & 60 seeded products with custom local artwork.
- Home shelves: Popular Products, Best-Selling Products, Discount Offers, Recommended for You, Recently Added, and live Coupon strip.
- Product Listing with category sidebar, brand filter, in-stock toggle, and multi-sort.
- Product Details with reviews, wishlist toggle, and similar products.
- Shopping Cart & Checkout with saved addresses, delivery instructions, coupon application, COD, UPI, and Razorpay test mode.
- Real-time 6-stage Order Tracking (`/track/:id`) via Socket.io (`Order Placed → Order Confirmed → Preparing Order → Packed → Out for Delivery → Delivered`).
- Customer Account (`/account/*`): Profile, Edit Profile, Saved Addresses, My Orders, Cancel Order, Wishlist, Change Password.

### 2. Admin Console (`/admin`)
- Analytics Dashboard with 8 KPI cards, interactive Recharts revenue chart (`Daily / Weekly / Monthly / Yearly`), Order Statistics pie chart, Best-Selling Products bar chart, Low-Stock alerts, and live recent orders.
- Full CRUD & management for Products (with image upload), Categories, Customers, Orders (status updates + assign delivery partner), Delivery Partners, Coupons, Inventory (quick adjust + audit logs), Payments ledger, Settings.
- Exportable Reports (Daily/Weekly/Monthly/Yearly Sales, Product Sales, Customer, Orders) in **CSV** and **PDF**.

### 3. Delivery Partner Panel (`/delivery`)
- Mobile-first dashboard with Online/Offline duty toggle.
- Assigned orders with pickup & customer details, Accept/Reject, and 5-step delivery workflow (`Assigned → Accepted → Picked Up → Out for Delivery → Delivered`).
- Delivery History, Earnings Dashboard, and Profile management.

---

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+ (running locally or accessible remotely)

### 1. Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` settings into `backend/.env` and update your MySQL credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=quickkart_db
JWT_SECRET=your_random_secret_key
```
Optional integrations:
- **Razorpay**: Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (falls back to built-in local test-mode checkout when omitted).
- **Cloudinary**: Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (falls back to local `/uploads` storage when omitted).
- **Google Maps**: Set `VITE_GOOGLE_MAPS_API_KEY` in `frontend/.env` to enable the interactive map inside the Location Selector modal.

### 3. Initialize MySQL Database (`quickkart_db`)
Run the database initializer script (it imports `database/database.sql` and replaces seed password placeholders with real `bcrypt` hashes):
```bash
cd backend
npm run db:init
```

### 4. Start Backend & Frontend
Terminal 1 (Backend API + Socket.io on port `5000`):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend Vite dev server on port `5173`):
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Demo Accounts (after `npm run db:init`)

| Role | Email | Password | Portal |
|---|---|---|---|
| **Admin** | `admin@quickkart.in` | `Admin@123` | `/admin/login` |
| **Delivery Partner** | `rajesh@quickkart.in` | `Partner@123` | `/delivery/login` |
| **Delivery Partner** | `vikram@quickkart.in` | `Partner@123` | `/delivery/login` |
| **Customer** | `ananya@example.com` | `Customer@123` | `/login` |
| **Customer** | `rohan@example.com` | `Customer@123` | `/login` |

## Security Highlights
- `bcryptjs` password hashing
- JWT authentication & role-based authorization (`customer`, `admin`, `delivery_partner`)
- Parameterized MySQL queries preventing SQL injection
- Transactional order placement & stock deduction with `inventory_logs` audit trail
- `helmet` headers, `express-rate-limit` on API & auth routes, `express-validator` input validation
- HMAC-SHA256 Razorpay payment signature verification
=======
# Quickkart_Ai
>>>>>>> 70483e5ff1633af0e60821b9b343e9ea6434a987
