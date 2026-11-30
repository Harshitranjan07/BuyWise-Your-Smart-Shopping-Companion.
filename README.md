<p align="center">
  <img src="frontend/public/favicon.svg" alt="BuyWise Logo" width="84" height="84" />
</p>

<h1 align="center">BuyWise</h1>

<p align="center">
  <strong>Shop Smart. Compare More. Save Better.</strong><br>
  <em>AI-powered shopping intelligence & real-time price comparison engine for Indian e-commerce.</em>
</p>

<p align="center">
  <a href="https://harshitranjan07.github.io/BuyWise-Your-Smart-Shopping-Companion./">
    <img src="https://img.shields.io/badge/🌐_Live_Website-Visit_BuyWise-2563EB?style=for-the-badge" alt="Live Website" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Framer_Motion-11.0-0055FF?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Node.js-Express-green?style=flat-square&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License" />
</p>

---

## 🌐 Live Demo

**Try BuyWise Live:** [**https://harshitranjan07.github.io/BuyWise-Your-Smart-Shopping-Companion./**](https://harshitranjan07.github.io/BuyWise-Your-Smart-Shopping-Companion./)

> Deployed via GitHub Pages with an interactive client-side catalog & live open-catalog search fallback so you can search any product, compare prices, inspect Recharts price history, test OLED dark mode, and jump directly to retailer stores right in your browser.

---

## 📌 Table of Contents

- [Live Demo](#-live-demo)
- [Overview](#-overview)
- [Advantages — Why BuyWise?](#-advantages--why-buywise)
- [Design Identity & UI/UX](#-design-identity--uiux)
- [Key Features](#-key-features)
- [Supported Retailers](#-supported-retailers)
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Configuration](#environment-configuration)
  - [Running the Application](#running-the-application)
- [API Reference](#-api-reference)
- [Database & Schema](#-database--schema)
- [Background Tasks & Price Monitoring](#-background-tasks--price-monitoring)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Contributing](#-contributing)
- [License](#-license)

---

## 📖 Overview

**BuyWise** is a full-stack, AI-powered shopping intelligence platform built to eliminate overpaying and endless tab-switching on Indian e-commerce platforms. 

Whether you search by name across **any product category** (from smartphones, laptops, and audio gear to bedsheets, footwear, fashion, kitchen appliances, and fitness equipment) or paste a direct product link from a supported store, BuyWise instantly:
1. **Aggregates listings** across top Indian retailers with real, verified product photography.
2. **Enforces strict variant-locking** (e.g. comparing 128GB to 128GB, or King-size to King-size) so you are never misled by mismatched specifications.
3. **Generates AI shopping intelligence** detailing the best deal, warranty terms, delivery speed, and price drop risk.
4. **Visualizes historical price trends** with 30-day, 90-day, and all-time interactive charts.
5. **Enables automated price drop tracking** with background cron monitoring and email alerts.
6. **Supplies direct, working store links** so shoppers can purchase immediately on the retailer's official website.

---

## 🏆 Advantages — Why BuyWise?

| Advantage | How BuyWise Solves It |
| :--- | :--- |
| **Zero Mismatched Comparisons** | Strict **variant-locking** ensures 128GB is never compared against 256GB, and King-size bedding is never compared against Queen-size. |
| **Universal Category Coverage** | Unlike electronics-only trackers, BuyWise supports **17+ categories** — fashion, footwear, bedding, kitchen appliances, beauty, fitness, and more. |
| **Transparent Data Integrity** | Clearly distinguishes `LIVE` retailer API data from `DEMO` mode and never fabricates broken affiliate links. |
| **Time & Money Saved** | Eliminates opening 6+ browser tabs across Amazon, Flipkart, Myntra, Croma, Reliance Digital, and Tata CLiQ — surfacing the lowest price and exact savings in seconds. |
| **Smarter Buying Timing** | Historical price charts + AI BuyWise Pick reasoning help you decide whether to **buy now** or **set a target price alert**. |
| **True OLED Dark Mode & Clean UX** | Minimalist Swiss-inspired interface with pure `#000000` OLED dark mode and subtle 3D Framer Motion transitions — fast, readable, and clutter-free. |

---

## 🎨 Design Identity & UI/UX

BuyWise follows an **Editorial Minimalism + Swiss Design** visual identity:

- **Typography First**: Clean hierarchy powered by modern sans-serif typefaces (`Inter`), generous whitespace, and sharp contrast rather than visual clutter.
- **Color System**:
  - **Primary**: Electric Blue (`#2563EB`)
  - **Neutral Base**: Pitch Black (`#0A0D14`), Slate (`#64748B`), Soft Muted (`#94A3B8`), and Clean White (`#FFFFFF`)
  - **Accents**: Violet (`#7C3AED`) and Mint (`#10B981`)
- **True OLED Dark Mode**: Pure `#000000` pitch background paired with subtle high-contrast borders (`#1F2937`) to maximize energy savings on OLED displays.
- **Subtle 3D Transitions**: Smooth perspective shifts (`perspective: 1200px`, `rotateX`, `rotateY`, `scale`) powered by Framer Motion for interactive product cards and hero states without jitter or layout shifts.
- **Custom Brand Mark**: Handcrafted SVG vector wordmark and logo icon representing smart shopping intelligence (`BuyWiseLogo.tsx`, `public/favicon.svg`).

---

## ⚡ Key Features

### 1. Universal Multi-Category Catalog
Search for **any product across 17+ categories**:
- 📱 **Smartphones & Tablets** (Apple, Samsung, Nothing, OnePlus, Google Pixel)
- 💻 **Laptops & Monitors** (MacBook Air/Pro, Dell XPS, ASUS ROG, ThinkPad)
- 🎧 **Audio & Wearables** (Sony WH-1000XM5, AirPods Pro, Bose QC45, Galaxy Watch)
- 🛏️ **Home, Bedding & Furniture** (Cotton Bedsheets, Memory Foam Pillows, Ergonomic Chairs)
- 👗 **Fashion & Footwear** (Sneakers, Formal Shoes, Levi's Jeans, Jackets)
- 🍳 **Kitchen & Home Appliances** (Air Fryers, Espresso Machines, Front-Load Washing Machines)
- 💄 **Beauty & Personal Care** (Moisturizers, Serums, Grooming Kits)
- 🏋️ **Fitness & Sports** (Smart Bands, Dumbbells, Yoga Mats)
- 📚 **Books, Groceries, & More**

Backed by dual data engines: a verified curated database, an open global catalog integration (`DummyJSON`), and dynamic multi-retailer fallback searching.

### 2. Dual Search Modes
- **Keyword Search**: Type any product name with real-time debounced autocomplete suggestions.
- **Product URL Parsing**: Paste a product link from Amazon India, Flipkart, Myntra, Croma, Reliance Digital, or Tata CLiQ. The URL parser automatically identifies the retailer, extracts product identifiers (ASIN, PID, SKU, etc.), and pulls matching cross-store offers.

### 3. Strict Variant-Locked Price Comparison
BuyWise eliminates false comparisons:
- ❌ Does not compare a 128GB iPhone against a 256GB model.
- ❌ Does not compare an Over-Ear headphone to an In-Ear earbud.
- ❌ Does not compare Queen size bedding to King size bedding.
- ✅ Groups listings strictly by verified storage, RAM, color, size, and model attributes.

### 4. AI Shopping Intelligence
Every product query includes a structured AI analysis:
- **BuyWise Pick**: Top recommended retailer with transparent savings calculations.
- **Decision Engine**: Highlights hidden factors such as authorized warranty, bank card discounts, and delivery speed.
- **Price Drop Forecast**: Advises whether to buy now or wait for an upcoming seasonal sale.

### 5. Interactive Price History Charts
- Track daily price movements across all retailers.
- Filter by **30 Days**, **90 Days**, or **All Time** with Recharts interactive tooltips.
- Displays all-time high, all-time low, and target price threshold indicators.

### 6. Automated Price Tracking & Email Alerts
- Logged-in users can create target price alerts (e.g. *"Alert me when Sony WH-1000XM5 drops below ₹24,000"*).
- An automated background daemon (`node-cron`) checks prices periodically and triggers real-time email notifications via **Nodemailer**.

### 7. Real Store Links
- Direct "View Deal" and "Shop on Store" buttons direct users straight to the retailer's official product listing or search page.

---

## 🏬 Supported Retailers

| Retailer | Platform Domain | Status | Adapter Implementation |
| :--- | :--- | :---: | :--- |
| **Amazon India** | `amazon.in` | Verified / Active | `backend/src/adapters/amazonAdapter.ts` |
| **Flipkart** | `flipkart.com` | Verified / Active | `backend/src/adapters/flipkartAdapter.ts` |
| **Myntra** | `myntra.com` | Verified / Active | `backend/src/adapters/myntraAdapter.ts` |
| **Croma** | `croma.com` | Verified / Active | `backend/src/adapters/cromaAdapter.ts` |
| **Reliance Digital** | `reliancedigital.in` | Verified / Active | `backend/src/adapters/relianceDigitalAdapter.ts` |
| **Tata CLiQ** | `tatacliq.com` | Verified / Active | `backend/src/adapters/tataCliqAdapter.ts` |

*Note: Whenever live retailer API credentials are not provided in `.env`, BuyWise gracefully operates in Demo Mode (`DEMO` badge shown in UI) to ensure full interactive exploration without breaking the app.*

---

## 🏗️ Architecture & Tech Stack

```mermaid
graph TD
    Client["Frontend (React 18 + Vite + Tailwind + Framer Motion)"]
    API["Express Backend API (TypeScript + Zod)"]
    Cron["Background Price Monitor (Node-Cron)"]
    AI["AI Engine (OpenAI / Heuristic LLM)"]
    DB[("Supabase PostgreSQL / Local Dev Storage")]
    Email["Nodemailer (SMTP Alerts)"]
    Retailers["Retailer Adapters (Amazon, Flipkart, Myntra, Croma, Reliance, Tata CLiQ)"]

    Client -->|REST API Requests| API
    API -->|Catalog Queries & Matching| Retailers
    API -->|Shopping Reasoning| AI
    API -->|Data Persistence & Auth| DB
    Cron -->|Periodic Price Check| Retailers
    Cron -->|Threshold Check & Update| DB
    Cron -->|Dispatch Notifications| Email
```

### Frontend
- **Framework**: React 18, Vite, TypeScript
- **Styling**: Tailwind CSS, Tailwind Animate
- **Icons**: Lucide React
- **Animations**: Framer Motion (subtle 3D perspective shifts, spring transitions)
- **Charts**: Recharts
- **Routing**: React Router v7

### Backend
- **Runtime**: Node.js, Express, TypeScript
- **Validation**: Zod schema validation
- **Security**: Helmet, Express Rate Limit, CORS protection
- **Scheduling**: `node-cron`
- **Mail Services**: Nodemailer

### Database & Storage
- **Production**: Supabase PostgreSQL with 12 normalized tables, Row Level Security (RLS) policies, foreign keys, and indexes.
- **Local Development**: Built-in JSON persistent storage fallback (`storageService.ts`) for zero-configuration local runs.

---

## 📁 Project Structure

```
BuyWise/
├── frontend/                   # React 18 Single Page Application
│   ├── public/                 # Static assets, SVG favicons
│   ├── src/
│   │   ├── components/         # Modular UI components
│   │   │   ├── ui/             # BuyWiseLogo, buttons, badges, cards, inputs
│   │   │   ├── Navbar.tsx      # Navigation with OLED theme toggle & auth modal
│   │   │   ├── Footer.tsx      # Clean minimalist footer
│   │   │   └── SearchBar.tsx   # Dual-mode search input with URL auto-detect
│   │   ├── context/            # ThemeContext (Light & OLED Dark Mode)
│   │   ├── lib/                # API client (`api.ts`), Supabase client, utils
│   │   ├── pages/              # Route pages (Home, Search, Product, Tracker, etc.)
│   │   ├── types/              # Frontend TypeScript definitions
│   │   ├── App.tsx             # Root router & layout wrapper
│   │   └── main.tsx            # Application entrypoint
│   └── package.json
│
├── backend/                    # Node.js + Express API Server
│   ├── src/
│   │   ├── adapters/           # Modular retailer scraper/API adapters
│   │   │   ├── amazonAdapter.ts
│   │   │   ├── flipkartAdapter.ts
│   │   │   ├── myntraAdapter.ts
│   │   │   ├── cromaAdapter.ts
│   │   │   ├── relianceDigitalAdapter.ts
│   │   │   └── tataCliqAdapter.ts
│   │   ├── routes/             # REST route handlers
│   │   │   ├── products.ts     # Products, search, and details
│   │   │   ├── compare.ts      # Multi-retailer comparison logic
│   │   │   ├── alerts.ts       # Target price alert management
│   │   │   ├── wishlist.ts     # User wishlist routes
│   │   │   ├── user.ts         # User profiles & preferences
│   │   │   └── health.ts       # API & retailer connectivity health checks
│   │   ├── services/           # Business logic & integrations
│   │   │   ├── aiService.ts    # AI shopping intelligence & recommendations
│   │   │   ├── alertService.ts # Cron monitor & email dispatch
│   │   │   ├── catalogService.ts # Multi-category product lookup
│   │   │   ├── matchingService.ts # Strict variant matching engine
│   │   │   └── storageService.ts # Supabase / Local storage layer
│   │   ├── utils/              # URL validators, ASIN extractors, normalization
│   │   └── index.ts            # Server bootstrap & background workers
│   └── package.json
│
├── supabase/                   # Database migrations & schemas
│   └── migrations/
│       └── 001_initial_schema.sql # 12-table relational schema with RLS
│
├── .env.example                # Template for environment configuration
├── package.json                # Root package for workspace orchestration
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- *(Optional)* Supabase project credentials for production PostgreSQL & Auth.
- *(Optional)* OpenAI API key for real-time GPT-powered shopping recommendations.

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Harshitranjan07/BuyWise-Your-Smart-Shopping-Companion..git
   cd BuyWise-Your-Smart-Shopping-Companion.
   ```

2. **Install root and workspace dependencies**:
   ```bash
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

### Environment Configuration

Copy `.env.example` to `.env` in the root (or configure individual `.env` files inside `frontend/` and `backend/`):

```bash
cp .env.example .env
```

Key environment variables:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Backend Express server port | `4000` |
| `NODE_ENV` | Runtime environment (`development` / `production`) | `development` |
| `FRONTEND_URL` | Allowed CORS origin for web app | `http://localhost:5173` |
| `SUPABASE_URL` | Supabase project URL | *(Optional in dev)* |
| `SUPABASE_ANON_KEY` | Supabase anonymous public key | *(Optional in dev)* |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role secret key | *(Optional in dev)* |
| `OPENAI_API_KEY` | OpenAI API Key for smart reasoning | *(Optional, fallback active)* |
| `SMTP_HOST` | SMTP server for email price alerts | *(Optional)* |
| `SMTP_PORT` | SMTP port | `587` |
| `SMTP_USER` | SMTP username | *(Optional)* |
| `SMTP_PASS` | SMTP password | *(Optional)* |

*If Supabase credentials are left blank, the application automatically uses the internal local development storage engine so you can test immediately.*

### Running the Application

Run both frontend and backend concurrently with a single command from the project root:

```bash
npm run dev
```

- **Frontend App**: `http://localhost:5173`
- **Backend API**: `http://localhost:4000`
- **Health Check**: `http://localhost:4000/api/health`

---

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/health` | `GET` | Health status of API and integrated retailer adapters |
| `/api/products/search?q=:query` | `GET` | Search catalog across 17+ categories with suggestions |
| `/api/products/popular` | `GET` | Fetch trending products and featured deals |
| `/api/products/categories` | `GET` | List all supported product categories |
| `/api/products/:id` | `GET` | Retrieve full product details, specs, and variants |
| `/api/products/:id/history` | `GET` | Get historical price data points for trend charts |
| `/api/compare/url` | `POST` | Parse product URL and fetch cross-retailer matches |
| `/api/compare/product/:id` | `GET` | Compare prices for a specific product across stores |
| `/api/compare/ai-recommendation`| `POST` | Generate AI shopping analysis & BuyWise recommendation |
| `/api/alerts` | `GET` | Fetch active price alerts for the current user |
| `/api/alerts` | `POST` | Create a new target price alert |
| `/api/alerts/:id` | `DELETE`| Remove a price alert |
| `/api/wishlist` | `GET` | Fetch saved wishlist products |
| `/api/wishlist` | `POST` | Add a product to the user's wishlist |
| `/api/wishlist/:id` | `DELETE`| Remove a product from the wishlist |

---

## 🗄️ Database & Schema

BuyWise includes a production-ready PostgreSQL migration schema located at `supabase/migrations/001_initial_schema.sql`.

It establishes:
1. `profiles`: User information linked to Supabase Auth (`auth.users`).
2. `categories`: Hierarchical product taxonomy.
3. `brands`: Manufacturer and brand records.
4. `products`: Master product catalog records.
5. `product_variants`: Exact specs (storage, RAM, color, size, etc.).
6. `retailers`: Integrated platforms with domain definitions.
7. `retailer_listings`: Current pricing, stock availability, and verified retailer URLs.
8. `price_history`: Immutable time-series price data for Recharts analytics.
9. `price_alerts`: Target price thresholds and notification channels.
10. `alert_notifications`: Audit log of triggered price drops.
11. `wishlist_items`: User saved items.
12. `recent_comparisons`: Search history and quick comparison links.

All tables are protected with **Row Level Security (RLS)** policies ensuring users can only read and write their own alerts and wishlists.

---

## ⏱️ Background Tasks & Price Monitoring

Price tracking is powered by `backend/src/services/alertService.ts`:
- Uses `node-cron` running on an hourly schedule (configurable via `ALERT_CRON_SCHEDULE`).
- Queries all active target price alerts.
- Fetches the current lowest price across integrated retailers for the specific product variant.
- Compares against the user's `target_price`.
- If a price drop is detected, logs a notification event in the database and dispatches a clean HTML notification email via **Nodemailer**.

---

## 🧪 Testing & Quality Assurance

BuyWise features comprehensive automated test suites for both frontend and backend:

```bash
# Run all backend unit & integration tests
npm test --prefix backend

# Run all frontend unit tests
npm test --prefix frontend

# Typecheck backend
npm run typecheck --prefix backend

# Typecheck frontend
npm run typecheck --prefix frontend

# Run linter
npm run lint
```

- **Backend tests** cover adapter initialization, ASIN/PID URL extraction, price comparison calculations, and REST API routing.
- **Frontend tests** cover URL normalization, currency formatting, and variant comparison checks.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/amazing-feature`.
3. Commit your changes: `git commit -m "feat: add amazing feature"`.
4. Push to the branch: `git push origin feature/amazing-feature`.
5. Open a Pull Request.

---

## 📄 License

This project is licensed under the **MIT License**. See the `LICENSE` file for details.

<p align="center">
  Built with ❤️ for smarter shopping decisions.
</p>
