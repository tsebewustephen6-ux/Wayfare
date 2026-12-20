# Phase 3: Owner Console, Analytics Charts, CI & Final Audit

> **Goal:** Upgrade the Owner Console (`client/src/pages/owner/*` and `client/src/components/owner/*`) to a Stripe/Linear-caliber fleet management workspace, add CI + portfolio README, and run the final end-to-end audit. Inspect `docs/blueprint/ref-dashboard-ui.jpg` before building.

---

## 1. Owner Console Shell (`Layout.jsx`, `owner/Navbar.jsx`, `owner/Sidebar.jsx`)
- **Architectural Light Console** matching the main brand (`#F8F9FA` canvas, `#FFFFFF` sidebar & cards, `#E5E7EB` hairline borders, `#0F1115` carbon text, `JetBrains Mono` tabular figures).
- Collapsible sidebar on desktop/tablet + clean mobile navigation drawer.
- Top breadcrumb bar (`Console / Overview`, `Console / Add Vehicle`, etc.) with a `"Back to Marketplace"` link and quick `"Add Vehicle"` primary button.
- Keep profile avatar upload in the sidebar with crisp loading feedback.

---

## 2. Owner Dashboard (`pages/owner/Dashboard.jsx`)
Powered by the upgraded `GET /api/owner/dashboard`:
1. **Top KPI Row (4 cards):**
   - `Monthly Revenue` (tabular monospace currency + green/red MoM `%` delta badge vs. previous month)
   - `Total Bookings` (with all-time revenue subtitle)
   - `Active Fleet` (`availableCars / totalCars` available)
   - `Pending Requests` (highlighted with amber badge when `> 0`, links to Manage Bookings filtered to Pending)
2. **Analytics Row (2-column asymmetrical grid `1.6fr 1fr`):**
   - **Left: Revenue Trend (`Recharts` `AreaChart`)** — plots `revenueSeries` (6 months) with smooth monotone curve, subtle gradient fill, clean horizontal dashed gridlines, no clutter, and a **custom React tooltip** styled with `#FFFFFF` card, hairline border, and tabular monospace figures (never default Recharts tooltip!).
   - **Right: Booking Status Breakdown** — clean horizontal progress bars or donut breakdown for Confirmed, Pending, and Cancelled counts with percentages.
3. **Recent Bookings Table/Feed:**
   - Displays car thumbnail + name, renter name & email, date range, tabular price, real payment status badge (`Paid` / `Pay at Pickup` / `Refunded`), and booking status badge.

---

## 3. Add Car (`AddCar.jsx`) & Edit Car (`EditCar.jsx`)
- Add route `/owner/edit-car/:id` in `App.jsx`.
- Extract shared `<CarForm />` component used by both `AddCar.jsx` and `EditCar.jsx`:
  - **Multi-Image Uploader (up to 5 photos):** Drag-and-drop or click zone, thumbnail previews, "Cover" badge on first image, remove button on each thumbnail, supports mixing existing ImageKit URLs + newly uploaded files when editing.
  - **Specs Grid:** Brand, Model, Year, Daily Price, Category (`Sedan`, `SUV`, `Coupe`, `Convertible`, `Van`, `Electric`), Transmission, Fuel Type, Seating Capacity, Location (all 6 cities).
  - **Interactive Feature Chips:** Toggleable pills for vehicle features (`360° Camera`, `Apple CarPlay`, `Adaptive Cruise`, `Heated Seats`, `Panoramic Roof`, `Autopilot`, `Premium Audio`, `GPS Navigation`, `Bluetooth`, `AWD`, `Keyless Entry`, `Ventilated Seats`).
  - **Description textarea** with character counter.

---

## 4. Manage Cars (`ManageCars.jsx`) & Manage Bookings (`ManageBookings.jsx`)
- **`ManageCars.jsx`:**
  - Inline search input to filter owner's fleet.
  - Table showing photo, brand/model/year, category, location, tabular daily rate, rating (`★ 4.9` or `—`), availability pill, and actions: Toggle Availability, **Edit** (navigates to `/owner/edit-car/:id`), and **Remove** (opens `<ConfirmModal variant="danger" />` — zero `window.confirm`).
- **`ManageBookings.jsx`:**
  - Filter tabs (`All`, `Pending`, `Confirmed`, `Cancelled`) with counts.
  - Table showing car, renter name/email, date range, tabular total, **real payment badge** (`Stripe · Paid`, `Pay at Pickup`, `Refunded` — NO hardcoded `Offline`), and status action controls (Confirm / Cancel buttons or select with confirmation for cancelling paid bookings).

---

## 5. GitHub Actions CI & Portfolio README
1. Create `.github/workflows/ci.yml`:
   - Runs on `push` and `pull_request` to `main`.
   - Job 1: `server` (`npm ci` + `npm test`).
   - Job 2: `client` (`npm ci` + `npm run build`).
2. Rewrite root `README.md` as a recruiter-ready engineering case study:
   - Live demo credentials (`owner@wayfare.demo` / `customer@wayfare.demo`), feature highlights, architecture overview, key engineering decisions (MongoDB transaction + `bookingRevision` double-booking lock, ImageKit magic-byte validation, Stripe webhook idempotency & refunds, URL-synced search/filtering), local setup, `npm run seed`, and Vercel/Render deployment steps.

---

## 6. Final Full-Project Verification Gate
1. `cd server && npm test` — all tests pass.
2. `cd client && npm run build` — production build succeeds with 0 warnings/errors.
3. Verify zero dead controls, zero hardcoded fake data, and clean git status (no tutorial `.txt` file, no `.env` tracked).
