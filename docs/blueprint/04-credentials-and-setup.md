# Credentials & External Integrations Setup (Your Only Manual Steps)

Everything in the codebase is wired to environment variables and degrades gracefully (e.g., Pay at Pickup works immediately even before Stripe keys are added). Paste your credentials below to activate every integration end-to-end.

---

## 1. MongoDB Atlas (Required)
1. Create a free M0 cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. **Database Access** → Add database user (`Read and write to any database`).
3. **Network Access** → Add your IP (and `0.0.0.0/0` when deploying to Vercel/Render).
4. **Connect → Drivers** → Copy the URI and fill in your password (URL-encode special characters like `@` → `%40`).
   - Env var: `MONGODB_URI`

## 2. ImageKit (Required for Car & Avatar Uploads)
1. Create a free account at [imagekit.io](https://imagekit.io).
2. Go to **Developer Options** and copy:
   - `IMAGEKIT_PUBLIC_KEY`
   - `IMAGEKIT_PRIVATE_KEY`
   - `IMAGEKIT_URL_ENDPOINT`

## 3. Stripe Test Mode (Optional — Unlocks Online Checkout & Auto-Refunds)
1. Create a free account at [stripe.com](https://stripe.com) and switch to **Test Mode**.
2. **Developers → API Keys** → copy **Secret key** (`sk_test_...`) into `STRIPE_SECRET_KEY`.
3. **Local webhook testing:**
   ```powershell
   stripe listen --forward-to localhost:3000/api/payments/webhook
   ```
   Copy the `whsec_...` secret into `STRIPE_WEBHOOK_SECRET`.
4. **Production webhook (after deploy):**
   - Stripe Dashboard → **Developers → Webhooks → Add endpoint**:
     - Endpoint URL: `https://<your-api-domain>/api/payments/webhook`
     - Events: `checkout.session.completed`, `checkout.session.expired`
   - Paste that endpoint's signing secret into your hosted `STRIPE_WEBHOOK_SECRET`.

## 4. JWT Secret (Generate Locally)
```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

---

## `.env` Templates

### `server/.env`
```env
PORT=3000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
JWT_SECRET=<paste-generated-96-char-hex>

IMAGEKIT_PUBLIC_KEY=public_...
IMAGEKIT_PRIVATE_KEY=private_...
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/<your-id>

# Optional: enables Stripe Checkout & automated refunds
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### `client/.env`
```env
VITE_BASE_URL=http://localhost:3000
VITE_CURRENCY=$
VITE_ENABLE_DEMO_LOGIN=true
```

---

## Run, Seed & Deploy

```powershell
# 1. Seed 8 luxury vehicles, demo accounts, bookings & reviews
cd server
npm run seed

# 2. Start API
npm run server

# 3. Start Frontend (in a second terminal)
cd client
npm run dev
```

**Seeded Demo Accounts (also available as 1-click buttons on the Login modal):**
- **Renter:** `customer@wayfare.demo` / `WayfareDemo2026!`
- **Owner:** `owner@wayfare.demo` / `WayfareDemo2026!`
