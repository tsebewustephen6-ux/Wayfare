# Phase 2: Architectural Light Design System & Customer Marketplace UI

> **Goal:** Rebuild the customer-facing frontend (`client/src/`) into a Porsche Finder / Turo / Airbnb-caliber editorial marketplace. Follow `docs/blueprint/design-reference.md` and inspect `docs/blueprint/ref-homepage-ui.jpg` before writing any UI code.

---

## 1. Client Packages & Assets (`client/`)
1. Install in `client/`:
   - `react-day-picker`
   - `date-fns`
   - `recharts` (needed in Phase 3)
2. Update `client/index.html`:
   - Load Google Fonts: `Plus Jakarta Sans` (400, 500, 600, 700, 800) and `JetBrains Mono` (400, 500, 600).
   - Set page title `Wayfare — Luxury Car Rental` and proper meta description.
3. Optimize static images in `client/public/`:
   - Use `banner.png` (dark studio silver SUV) as the hero visual inside the dark architectural hero frame (so there is NO baby-blue background clash!), and compress/convert `hero.png` and `banner.png` to optimized WebP under 250 KB (or keep optimized WebP versions and remove unused `portraits.png`).

---

## 2. Design System (`client/src/index.css`)
Replace the legacy 242-line CSS with clean Tailwind v4 `@theme` tokens:
- `--color-canvas: #FAFAF8` (warm alabaster page background)
- `--color-surface: #FFFFFF` (cards, modals, drawers)
- `--color-surface-subtle: #F3F2EE` (pills, secondary containers, table headers)
- `--color-hero-dark: #0C0F14` (cinematic dark hero & host banner framing)
- `--color-border: #E6E4DD` (crisp hairline borders)
- `--color-border-strong: #CFCBC0` (hover/active borders)
- `--color-ink: #0F1115` (deep carbon primary text & primary buttons)
- `--color-ink-muted: #5E6470` (secondary metadata)
- `--color-accent: #1D4ED8` or `#0F1115` primary carbon CTA + `#C68B2C` warm amber stars
- `--color-success: #15803D` / `#DCFCE7`
- `--color-warning: #B45309` / `#FEF3C7`
- `--color-danger: #B91C1C` / `#FEE2E2`
- Custom CSS rules for `react-day-picker` so selected ranges use `#0F1115` fill with `#FFFFFF` text, range middle uses `#F3F2EE`, and disabled/booked dates are clearly crossed out and muted.

---

## 3. Shared UI Primitives (`client/src/components/ui/`)
Build reusable, accessible components:
1. `ConfirmModal.jsx` — replaces all `window.confirm()` calls; supports title, description, confirmLabel, variant (`danger | default`), Escape key & backdrop close.
2. `Skeleton.jsx` — `CarCardSkeleton`, `CarDetailsSkeleton`, `TableSkeleton`, `DashboardSkeleton` with subtle pulse animation.
3. `Badge.jsx` — status pills (`pending`, `confirmed`, `cancelled`, `completed`, `paid`, `unpaid`, `refunded`) with consistent semantic colors.

---

## 4. Customer Pages & Components

### 4.1 `Navbar.jsx`
- Sticky `backdrop-blur-md bg-[#FAFAF8]/90 border-b border-[#E6E4DD]`.
- Left: `Wayfare.` brand mark + links (`Home`, `Fleet`, `My Bookings`).
- Center/Right: **Wired search bar** (`placeholder="Search make, model, city..."`) — submitting navigates to `/cars?q=<encoded>`.
- Right: `Dashboard` / `List Your Car` button (wired to `listCars()`), user profile menu (avatar + dropdown with My Bookings / Owner Console / Logout) or `Sign In` button.
- Responsive mobile drawer with clean focus & Escape handling.

### 4.2 `Login.jsx`
- Clean white architectural modal over dimmed backdrop.
- Sign In / Create Account mode toggle with clear inline validation.
- **One-Click Recruiter Demo Login** (shown when `import.meta.env.VITE_ENABLE_DEMO_LOGIN !== 'false'`):
  - Compact divider `"Quick Demo Access"` with two subtle buttons: `"Demo Renter"` (`customer@wayfare.demo`) and `"Demo Owner"` (`owner@wayfare.demo`) that authenticate in 1 click so anyone testing the live app can explore both roles immediately.

### 4.3 `Home.jsx`
- **`Hero.jsx`**:
  - Framed dark architectural showcase (`bg-[#0C0F14] rounded-3xl overflow-hidden`) inside the page container, showcasing the studio silver SUV (`banner.webp` / `banner.png`) with subtle vignette lighting.
  - Crisp editorial headline (`"Drive the exact car you reserve."`), concise subtext, and 3 trust indicators (`Exact Model Guaranteed` · `Instant Availability` · `Transparent Pricing`).
  - Floating pure-white search bar (`Location` dropdown from live cities + `Pickup Date` + `Return Date` + carbon `Search Fleet` button) navigating to `/cars?location=...&pickupDate=...&returnDate=...`.
- **Category Quick-Filter Strip**:
  - Horizontal pills (`All Fleet`, `SUV`, `Sedan`, `Coupe`, `Convertible`, `Electric`) linking directly to `/cars?category=...`.
- **`FeaturedSection.jsx`**:
  - 3-column grid of top 6 cars with `CarCardSkeleton` while loading.
- **`Banner.jsx`**:
  - High-contrast dark split card for vehicle owners with `"List Your Car"` button **wired to `listCars()`**.
- **`Testimonial.jsx`**:
  - Fetches real verified reviews from `GET /api/reviews/featured`. Displays reviewer name, vehicle rented, amber star rating, and quote. Gracefully hides or shows clean empty state if 0 reviews exist.
- **`Newsletter.jsx`**:
  - Wired to `POST /api/newsletter/subscribe` with loading spinner, email validation, and toast feedback.
- **`Footer.jsx`**:
  - 4 clean columns with real `<Link>` navigation, working `mailto:concierge@wayfare.app`, and zero dead `<span>` links pretending to be buttons.

### 4.4 `CarCard.jsx`
- Pure white card (`bg-white border border-[#E6E4DD] rounded-2xl overflow-hidden hover:border-[#CFCBC0] hover:shadow-md transition-all`).
- `aspect-[16/10]` photo with subtle `group-hover:scale-[1.03]` transition.
- Top-left: crisp frosted pill (`Available`). Top-right: rating badge (`★ 4.9 (12)` or `New`).
- Body: `Brand Model` (`font-semibold text-[#0F1115]`), `Year · Category · Location`, 4 compact spec items (seats, fuel, transmission, location).
- Footer row with hairline divider: tabular monospace price (`$285 / day`) on left, subtle `"View details →"` on right.

### 4.5 `Cars.jsx` (Fleet Explorer)
- **Fully URL-synced (`useSearchParams`)** with `GET /api/user/cars`:
  - Search bar (`q`), Location dropdown, Category pills, Date Range availability picker, Transmission, Fuel Type, Minimum Seats, Max Price slider, Feature multi-select chips, and Sort dropdown (`Newest`, `Price: Low to High`, `Price: High to Low`, `Top Rated`).
- Desktop: horizontal sticky filter bar + expandable `"All Filters"` popover/drawer with active filter count badge and `"Clear all"` button.
- Mobile: `"Filters"` button opening a clean slide-over drawer.
- Server-backed pagination controls (`Previous`, page indicator, `Next`).

### 4.6 `CarDetails.jsx`
- Fetches directly from `GET /api/user/cars/:id` (works reliably on hard reload / shared links).
- **Multi-Image Gallery**: Main `16:10` showcase + clickable thumbnail strip when `car.images.length > 1`.
- **Vehicle Header & Host Strip**: Brand/model, year, category, rating summary, and Host card (`owner.name`, avatar, `Verified Host`).
- **4-Tile Spec Grid** + **Description** + **Dynamic Features Grid** (renders `car.features` from DB).
- **Sticky Booking Card**:
  - Custom-styled `react-day-picker` range calendar disabling past dates AND every date inside `bookedRanges`.
  - **Live Price Breakdown** in `JetBrains Mono` tabular numbers: `$rate × N days = $base`, `Service fee (10%) = $fee`, `Total = $total`.
  - Payment method toggle: `"Pay Online (Stripe)"` (shown when `GET /api/payments/config` returns `stripeEnabled: true`) and `"Reserve & Pay at Pickup"`.
  - Submitting calls `POST /api/bookings/create`; if `checkoutUrl` is returned, redirects to Stripe Checkout; otherwise navigates to `/my-bookings?booked=true`.
- **Verified Reviews Section**: Renders `reviews` from DB with star rating breakdown.

### 4.7 `MyBookings.jsx`
- Fetches `GET /api/bookings/user`.
- Reads `?payment=success`, `?payment=cancelled`, `?booked=true` query params to show clear toast notifications and cleans the URL.
- Each booking card displays car image, title, dates, location, status badge, payment status badge, and tabular price breakdown.
- **Customer Actions**:
  - `"Cancel Booking"` button (opens `<ConfirmModal variant="danger" />`, calls `POST /api/bookings/cancel`, refreshes list).
  - `"Leave a Review"` button on confirmed/completed bookings where `!booking.hasReview` (opens clean review modal with 1–5 star picker + textarea, posts to `POST /api/reviews`).

---

## 5. Phase 2 Verification Gate
Before moving to Phase 3:
1. Run `cd client && npm run build` — **must pass with 0 errors**.
2. Grep `client/src/` to verify zero `Search Products`, zero `Offline` hardcoded strings, zero `window.confirm`, zero hardcoded `features = [` in `assets.js`, and zero dead `onSubmit={e => e.preventDefault()}`.
