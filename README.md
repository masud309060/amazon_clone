# Ama Shop Online

**Ama Shop Online** is a full-stack e-commerce web application built with React 19, Vite, Material UI, Firebase Authentication, Stripe Checkout, Express 5, and MongoDB.

- **Live Website:** https://shop-store-masud.web.app/

## Features

- **Interactive Storefront:** Hero promotion carousel, 17-product catalog, category filter pills, rating/saved filters, price & rating sorting, live search, and Quick-View modal.
- **Product Details (`/product/:id`):** Dedicated product view with description, rating, quantity selector, **Add to Basket**, and **Buy Now**.
- **Shopping Basket & Checkout (`/checkout`):** Grouped cart items with `-` / `+` quantity controls, gift option toggle, clear-basket action, and `localStorage` persistence.
- **Authentication (`/login`):** Firebase Email/Password sign-in and registration with input validation and checkout redirect support.
- **Delivery Address & Stripe Payment (`/payment`):** Two-column checkout with editable delivery address, Stripe `CardElement` payment processing, and order summary sidebar.
- **Order History (`/orders`):** Post-payment confirmation banner, order cards with placed date, total, shipping address, payment ID, and **Buy it again** actions.
- **Performance & Testing:** Route-level code splitting (`React.lazy` + `Suspense`) and automated Vitest + React Testing Library suite.

## Tech Stack

### Frontend (`amazon_clone`)
- React 19 & Vite 8
- React Router v7
- Material UI (`@mui/material`, `@mui/icons-material`)
- Firebase Authentication (v13 modular SDK)
- Stripe (`@stripe/react-stripe-js`, `@stripe/stripe-js`)
- `react-number-format` & Axios
- Vitest & React Testing Library

### Backend (`amazon_clone_server`)
- Node.js & Express 5
- MongoDB Driver 8
- Stripe Node SDK
- `cors` & `dotenv`
- `node --test` & Supertest

## Getting Started

### 1. Environment Variables
Copy `.env.example` to `.env` in `amazon_clone/` and fill in your values:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...
```

### 2. Install & Run Locally

```bash
npm install
npm run dev
```

### 3. Build, Test & Deploy

```bash
npm test
npm run build
firebase deploy --only hosting
```
