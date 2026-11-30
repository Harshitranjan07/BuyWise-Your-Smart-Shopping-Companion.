# BuyWise Development Status

Last Updated: 2026-11-29

## Phase Progress
- [x] Phase 1: Project Inspection and Setup
- [x] Phase 2: UI Foundation (Design System, Light/Dark Themes, Navbar, Homepage, 3D Hero, Reusable Primitives)
- [x] Phase 3: Product Search and Comparison (Keyword Search, Autocomplete, URL Search with SSRF Guard, Variant-Locked Matching, Multi-Retailer Table, Sorting & Filtering, Pagination)
- [x] Phase 4: Backend and Database (Express REST APIs, 12-Table Supabase Schema + RLS, Auth & Local Dev Fallback)
- [x] Phase 5: AI Integration (`POST /api/ai/recommend`, `POST /api/ai/chat`, Floating Assistant, Dedicated `/assistant`, Grounded Deterministic Fallback)
- [x] Phase 6: Price Tracking (Observed Price History Chart, Wishlist, Target-Price Alerts CRUD, Scheduled `node-cron` Backend Monitor, In-App & Optional SMTP Notifications)
- [x] Phase 7: Retailer Integrations (6 Modular Adapters with `DEMO` / `LIVE` Status Transparency)
- [x] Phase 8: Testing and Optimization (Typechecks, Production Builds, Backend & Frontend Vitest Suites)

## Completed Features
- **All 18+ Routes**: `/`, `/search`, `/product/:id`, `/compare`, `/deals`, `/categories`, `/categories/:slug`, `/tracker`, `/assistant`, `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/dashboard`, `/wishlist`, `/notifications`, `/profile`, `/about`, `/privacy`, `/terms`, plus custom `404` page.
- **Retailer Adapter Architecture**: `AmazonAdapter`, `FlipkartAdapter`, `MyntraAdapter`, `CromaAdapter`, `RelianceDigitalAdapter`, and `TataCliqAdapter` implementing a uniform `RetailerAdapter` contract.
- **Strict Variant Matching**: `productMatcher.ts` normalizes brand, model, RAM, storage, color, size, and connectivity so different variants (e.g. 128GB vs 256GB) are never conflated.
- **SSRF Protection**: `urlValidator.ts` permits only supported Indian retailer hostnames and rejects localhost, private IPv4/IPv6 addresses, embedded credentials, and non-HTTP(S) schemes without making arbitrary backend fetches.
- **Honest Price History & Demo Labeling**: Every unconfigured retailer listing displays `DEMO`, and price history shows `"Price history is building. Check back as we collect verified price observations."` until >= 2 verified observations are recorded.

## Missing API Credentials
Configure these in `.env` (see `.env.example`) to switch from Demo / Local Dev mode to Live Cloud Production mode:
- **Supabase**: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- **AI Provider**: `OPENAI_API_KEY` (optional: `OPENAI_BASE_URL`, `OPENAI_MODEL`)
- **Email Alerts**: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- **Amazon India PA-API v5**: `AMAZON_PAAPI_ACCESS_KEY`, `AMAZON_PAAPI_SECRET_KEY`, `AMAZON_PAAPI_PARTNER_TAG`
- **Flipkart Affiliate**: `FLIPKART_AFFILIATE_ID`, `FLIPKART_AFFILIATE_TOKEN`
- **Myntra / Croma / Reliance Digital / Tata CLiQ**: `MYNTRA_API_KEY` + `MYNTRA_API_ENDPOINT`, `CROMA_API_KEY` + `CROMA_API_ENDPOINT`, `RELIANCE_DIGITAL_API_KEY` + `RELIANCE_DIGITAL_API_ENDPOINT`, `TATACLIQ_API_KEY` + `TATACLIQ_API_ENDPOINT`

## Known Limitations
- Without live retailer API credentials, adapters return sample catalog entries clearly tagged `source: 'demo'` and rendered with `DEMO` badges in the UI.
- Without Supabase credentials, user accounts, wishlists, alerts, and notifications persist locally in `.buywise-local-db.json` for development testing.
- Without `OPENAI_API_KEY`, AI recommendations and chat run via the deterministic grounded analyzer using retrieved catalog data.

## Test Results
- `npm run lint`: Passed (backend `tsc --noEmit` & frontend `tsc -b --noEmit`)
- `npm run build`: Passed (backend `tsc` & frontend `vite build` with chunk splitting)
- `npm test`:
  - `backend/src/tests/adapters.test.ts`: 6/6 passed
  - `backend/src/tests/api.test.ts`: 10/10 passed
  - `frontend/src/tests/utils.test.ts`: 2/2 passed

## Next Steps
- Add your Supabase project URL/keys and run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL editor.
- Add `OPENAI_API_KEY` and official retailer affiliate/PA-API credentials in `.env` when ready for live retail feeds.
