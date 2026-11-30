# BuyWise — Shop Smart. Compare More. Save Better.

BuyWise is an AI-powered shopping intelligence platform for Indian e-commerce. Search products or paste supported retailer product URLs to compare exact variants across Amazon India, Flipkart, Myntra, Croma, Reliance Digital, and Tata CLiQ.

## Architecture

- **Frontend (`frontend/`)**: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide React, Recharts, React Router v7.
- **Backend (`backend/`)**: Node.js, Express, TypeScript, Zod validation, Helmet, Express Rate Limit, Node-Cron scheduled price monitor, Nodemailer email alerts.
- **Database & Auth (`supabase/`)**: 12-table PostgreSQL schema with Row Level Security (RLS), indexes, foreign keys, and automatic profile creation triggers (`supabase/migrations/001_initial_schema.sql`). Includes a transparent Local Dev Storage fallback (`.buywise-local-db.json`) when Supabase credentials are omitted.
- **Retailer Adapters (`backend/src/adapters/`)**: `AmazonAdapter`, `FlipkartAdapter`, `MyntraAdapter`, `CromaAdapter`, `RelianceDigitalAdapter`, and `TataCliqAdapter`, backed by `DemoCatalogProvider` with explicit `DEMO` badges whenever live retailer API keys are not configured.

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```
2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Fill in Supabase, OpenAI, SMTP, and Retailer API keys as needed (see `.env.example`).
3. **Run in development** (starts API on `http://localhost:4000` and Web on `http://localhost:5173`):
   ```bash
   npm run dev
   ```
4. **Typecheck, Build & Test**:
   ```bash
   npm run lint
   npm run build
   npm test
   ```
