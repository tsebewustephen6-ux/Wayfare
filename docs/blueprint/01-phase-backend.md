# Phase 1: Backend Architecture, Security, Stripe, Seed & Tests

> **Goal:** Upgrade `server/` into a production-grade Express 5 + MongoDB + Stripe + Zod API with zero business-logic bugs, verified seed data, and passing tests. Do **NOT** touch `client/` in this phase.

---

## 1. Repository Hygiene (Do First)
1. Delete the tutorial transcript file in workspace root if present:
   `Build and Deploy a Full Stack Car Rental Booking App using React js & ImageKit  MERN Stack Project.txt`
2. Ensure root `.gitignore` ignores: `.env`, `node_modules`, `dist`, `.npm-cache`, `.npm-verified-cache`.

---

## 2. Server Packages to Install (`cd server`)
Install:
- `zod` (strict request/query validation)
- `helmet` (HTTP security headers)
- `express-rate-limit` (brute-force protection)
- `stripe` (Checkout Sessions, webhooks, refunds)

---

## 3. Mongoose Models (`server/models/`)

### 3.1 `User.js` (update)
- Keep: `name`, `email` (unique, lowercase, trim), `password` (`select: false`), `role` (`'user' | 'owner'`), `image`.
- Add:
  - `phone: { type: String, default: '', trim: true }`
  - `isDemo: { type: Boolean, default: false }`

### 3.2 `Car.js` (update)
- Keep: `owner`, `brand`, `model`, `image`, `year`, `category`, `seating_capacity`, `fuel_type`, `transmission`, `pricePerDay`, `location`, `description`, `isAvailable`, `bookingRevision`.
- Add:
  - `images: { type: [String], default: [] }` (up to 5 URLs; `images[0]` mirrors `image`)
  - `features: { type: [String], default: [] }` (real per-car features)
  - `ratingAverage: { type: Number, default: 0, min: 0, max: 5 }`
  - `reviewCount: { type: Number, default: 0, min: 0 }`
  - `tripCount: { type: Number, default: 0, min: 0 }`
- Indexes:
  - `{ isAvailable: 1, location: 1 }`
  - `{ category: 1, pricePerDay: 1 }`
  - Text index: `{ brand: 'text', model: 'text', description: 'text', features: 'text' }`

### 3.3 `Booking.js` (update)
- Keep: `car`, `user`, `owner`, `pickupDate`, `returnDate`, `status` (`'pending' | 'confirmed' | 'cancelled' | 'completed'`), `price`.
- Add:
  - `days: { type: Number, required: true, min: 1 }`
  - `basePrice: { type: Number, required: true, min: 1 }`
  - `serviceFee: { type: Number, default: 0 }` (10% of `basePrice`, rounded to 2 decimals)
  - `paymentMethod: { type: String, enum: ['stripe', 'pay_at_pickup'], default: 'pay_at_pickup' }`
  - `paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' }`
  - `stripeSessionId: { type: String, default: '' }`
  - `stripePaymentIntentId: { type: String, default: '' }`
  - `cancelledBy: { type: String, enum: ['user', 'owner', ''], default: '' }`
  - `cancelledAt: { type: Date, default: null }`
- Index: `{ car: 1, status: 1, pickupDate: 1, returnDate: 1 }`

### 3.4 `Review.js` (NEW)
- `car`: ObjectId ref `'Car'`, required, indexed
- `booking`: ObjectId ref `'Booking'`, required, unique (1 review per booking)
- `user`: ObjectId ref `'User'`, required
- `rating`: Number, required, min 1, max 5
- `comment`: String, required, trim, maxLength 1000
- `{ timestamps: true }`

### 3.5 `NewsletterSubscriber.js` (NEW)
- `email`: String, required, unique, lowercase, trim
- `{ timestamps: true }`

---

## 4. Security & Middleware (`server/server.js`, `server/validation/schemas.js`)
1. Apply `helmet()` globally.
2. Restrict CORS via `process.env.CLIENT_URL` (supports comma-separated origins; defaults to `http://localhost:5173` when `NODE_ENV !== 'production'`).
3. Rate limiting (`express-rate-limit`):
   - `/api/user/login` and `/api/user/register`: 25 req / 15 min per IP.
   - General `/api`: 300 req / 15 min per IP.
   - Skip rate limiting when `process.env.NODE_ENV === 'test'`.
4. Mount `POST /api/payments/webhook` with `express.raw({ type: 'application/json' })` **BEFORE** `express.json({ limit: '32kb' })` so Stripe signature verification works.
5. Create `server/validation/schemas.js` using Zod for all auth, car create/edit, booking, review, and newsletter payloads. Return clean `400` responses with readable error messages.

---

## 5. Critical Bug Fixes & Full API Contract

### Mandatory Bug Fixes
1. **Cancelled bookings must NOT block availability:** Every overlap check in `bookingController.js` MUST include `status: { $ne: 'cancelled' }`.
2. **Prevent self-booking:** In `createBooking`, reject with `400` if `String(car.owner) === String(req.user.id)`.
3. **True Monthly Revenue + Series:** Compute real current-calendar-month revenue, previous-month revenue, MoM % delta, all-time revenue, and a 6-month `revenueSeries` array.
4. **Shared Constants:** Define supported `CATEGORIES`, `TRANSMISSIONS`, `FUEL_TYPES`, `CAR_FEATURES`, and `CITIES` (`New York`, `Los Angeles`, `Miami`, `Chicago`, `San Francisco`, `Houston`) in `server/configs/constants.js` and expose filter metadata from `/api/user/cars`.

### Endpoints to Implement / Upgrade
- **`/api/user`**
  - `POST /register`, `POST /login`, `GET /data` (auth)
  - `GET /cars` — supports query params: `q`, `location`, `category`, `transmission`, `fuel_type`, `minPrice`, `maxPrice`, `minSeats`, `features` (comma-separated), `pickupDate`, `returnDate`, `sort` (`newest | price_asc | price_desc | rating_desc`), `page` (default 1), `limit` (default 12). Returns `{ success, cars, total, page, totalPages, filters: { locations, categories, features, maxPrice } }`.
  - `GET /cars/:id` — returns `{ success, car, bookedRanges: [{ pickupDate, returnDate }], reviews }` (populates `owner: 'name image'` and `reviews` with `user: 'name image'`). Only includes active (`status !== 'cancelled'`, `returnDate >= today`) bookings in `bookedRanges`.
- **`/api/owner`** (all except `change-role` require `protect` + `requireOwner`)
  - `POST /change-role` (auth)
  - `POST /add-car` — accepts `upload.array('images', 5)` (also remains compatible if single `'image'` field is sent). Uploads all images to ImageKit, validates `carData` JSON with Zod including `features[]`, saves `image: urls[0]` and `images: urls`.
  - `PUT /cars/:id` — edits owned car fields, `features[]`, keeps `existingImages[]`, uploads any newly attached `images[]` (max 5 total), updates `image` & `images`.
  - `GET /cars`, `POST /toggle-car`, `POST /delete-car`, `POST /update-image`
  - `GET /dashboard` — returns `{ success, dashboardData: { totalCars, availableCars, totalBookings, pendingBookings, confirmedBookings, cancelledBookings, monthlyRevenue, previousMonthRevenue, revenueDeltaPercent, totalRevenue, revenueSeries: [{ month, revenue, bookings }], statusBreakdown: [{ status, count }], recentBookings } }` (with `car` and `user: 'name email image'` populated on `recentBookings`).
- **`/api/bookings`**
  - `POST /check-availability` — excludes `status: 'cancelled'`, supports optional `location`.
  - `POST /create` (auth) — keeps MongoDB transaction + `bookingRevision` lock; computes `days`, `basePrice`, `serviceFee` (10%), `price` (`basePrice + serviceFee`). Supports `paymentMethod: 'stripe' | 'pay_at_pickup'`. When `stripe` and `process.env.STRIPE_SECRET_KEY` is set, creates a Stripe Checkout Session (`success_url: ${clientUrl}/my-bookings?payment=success`, `cancel_url: ${clientUrl}/my-bookings?payment=cancelled`) and returns `{ success, booking, checkoutUrl }`. Otherwise returns `{ success, booking }`.
  - `GET /user` (auth) — returns customer bookings with `car` populated and `hasReview: boolean`.
  - `POST /cancel` (auth) — lets customer cancel their own `pending` or upcoming `confirmed` booking (`pickupDate > today`). Triggers Stripe refund if `paymentStatus === 'paid'` and Stripe is configured.
  - `GET /owner` (auth + owner) — populates `car` and `user: 'name email image'`.
  - `POST /change-status` (auth + owner) — confirms or cancels pending bookings, increments `car.tripCount` on confirm, triggers Stripe refund if cancelling a paid booking.
- **`/api/payments`**
  - `GET /config` — returns `{ success: true, stripeEnabled: Boolean(process.env.STRIPE_SECRET_KEY) }`.
  - `POST /webhook` — verifies Stripe signature (`STRIPE_WEBHOOK_SECRET`), handles `checkout.session.completed` (marks `paid` + `confirmed`, saves `stripePaymentIntentId`, increments `car.tripCount`) and `checkout.session.expired` (cancels unpaid pending booking to release dates).
- **`/api/reviews`**
  - `GET /featured` — returns top 6 highest-rated recent reviews with `user: 'name image'` and `car: 'brand model year location'`.
  - `POST /` (auth) — verifies user has a `confirmed` or `completed` booking for that car, prevents duplicate review per booking, creates review, recalculates `car.ratingAverage` and `car.reviewCount`.
- **`/api/newsletter`**
  - `POST /subscribe` — Zod-validated email upsert into `NewsletterSubscriber`.

---

## 6. Seed Script (`server/scripts/seed.js`)
Add `"seed": "node scripts/seed.js"` to `server/package.json`.
Make it **idempotent** (safe to run multiple times without duplicating demo users/cars):
- Demo Owner: `owner@wayfare.demo` / `WayfareDemo2026!` (`role: 'owner'`, `isDemo: true`)
- Demo Customer: `customer@wayfare.demo` / `WayfareDemo2026!` (`role: 'user'`, `isDemo: true`)
- 8 realistic luxury vehicles across the 6 cities with real `features[]`, realistic pricing (`$165`–`$490`/day), and **verified HTTP 200 image URLs** (verify every URL with a quick HEAD/GET check before committing `seed.js` — zero broken images!).
- 6 bookings spread across the last 4 months (confirmed, pending, cancelled) + 4 verified reviews so dashboard charts, ratings, and homepage testimonials look rich immediately.

---

## 7. Phase 1 Verification Gate
Before moving to Phase 2:
1. Update/expand `server/test/booking.test.js` and `server/test/server.test.js` to test:
   - `overlapQuery` excludes `status: 'cancelled'`
   - `calculatePricing` computes exact `days`, `basePrice`, `serviceFee`, `price`
   - Zod schemas accept valid inputs and reject malformed payloads
   - Express health, 404, missing DB config, and auth protection
2. Run `cd server && npm test` — **must pass 100% with 0 failures**.
