# Wayfare Car Rental

Wayfare pairs an exact-vehicle rental marketplace with a fleet operations console. Renters can check a specific car’s availability, see the full price before booking, choose how to pay, and review verified trips. Owners can publish vehicles, edit photos and features, manage reservations, and track real booking and revenue figures.

## Live Deployment

- **Live App:** https://wayfare-dusky-six.vercel.app
- **API Base URL:** https://wayfare-api-smoky.vercel.app
- **API Health Check:** https://wayfare-api-smoky.vercel.app/api/health

Both the React/Vite frontend (`client`) and Express/MongoDB API (`server`) are deployed as separate Vercel projects connected to MongoDB Atlas and ImageKit.

## Try the demo

Run the seed command below to enable the demo accounts and populate eight vehicles across six cities. Both accounts use **WayfareDemo2026!**.

| Role | Email | Explore |
| --- | --- | --- |
| Renter | customer@wayfare.demo | Find a vehicle, reserve it, and manage your trips |
| Owner | owner@wayfare.demo | Review fleet analytics, manage listings, and respond to requests |

The sign-in dialog can open either role in one click. Set VITE_ENABLE_DEMO_LOGIN=false on any deployment where quick access should be hidden. Seed demo data only in a database intended for public demo access.

## Engineering decisions

| Area | Implementation |
| --- | --- |
| Availability | MongoDB transactions increment the car’s bookingRevision before checking overlapping bookings and inserting a reservation. Concurrent writes for the same car serialize, cancelled bookings release dates, and owners cannot reserve their own cars. |
| Pricing | The server calculates UTC rental days, the base price, and a 10% service fee using integer cents. It stores all amounts on the reservation. |
| Payments | Stripe Checkout and refunds activate through environment variables. Signed webhooks run before JSON parsing. Status guards and transactions keep repeated events from counting a trip twice. Stripe idempotency keys protect refund retries. Pay at Pickup is available without Stripe. |
| Uploads | ImageKit stores optimized images. The API checks PNG, JPEG, and WebP magic bytes and applies file size and gallery limits. |
| Fleet discovery | Search, date range, filters, sort, and pagination live in the URL. Shared links and refreshes restore the same API request. |
| Analytics | The owner dashboard aggregates current and previous calendar months, six months of booking and revenue trends, and booking status counts from MongoDB records. |

The frontend uses React, Vite, Tailwind CSS, DayPicker, and Recharts. The API uses Express 5, Mongoose, Zod, bcrypt, and JWT. Request validation, role checks, rate limits, and restricted CORS protect the API boundary.

## Run locally

Use Node.js 22 or later and a MongoDB replica set. Atlas supplies a replica set for transactions. Copy the environment examples and configure MongoDB, JWT, and any optional integrations using the [credentials and setup guide](docs/blueprint/04-credentials-and-setup.md).

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
npm --prefix server ci
npm --prefix client ci
npm --prefix server run seed
npm --prefix server run server
```

In a second terminal, run the marketplace at http://localhost:5173.

```powershell
npm --prefix client run dev
```

ImageKit credentials enable owner photo and avatar uploads. Stripe’s test secret and webhook signing secret enable online payments and refunds. The API remains usable for Pay at Pickup without those Stripe values.

## Verify

```powershell
npm --prefix server test
npm --prefix client run build
```

GitHub Actions runs these checks on pushes and pull requests targeting main.

## Deploy to Vercel and Render

1. Create a Render Node web service with root directory server. Use npm ci for the build and npm start for the start command. Set NODE_ENV=production, MongoDB, JWT, and the integration environment variables there.
2. Import the repository into Vercel and choose client as the root directory and Vite as the preset. Set VITE_BASE_URL to the HTTPS API origin. The included rewrite handles nested client routes.
3. Set CLIENT_URL on the API to the deployed marketplace origin and redeploy. If multiple origins are required, use a comma-separated list with the primary checkout return origin first.
4. For Stripe, register the API’s /api/payments/webhook endpoint for checkout.session.completed and checkout.session.expired. Set STRIPE_WEBHOOK_SECRET to that endpoint’s signing secret.
5. For a public portfolio demo, run the seed against its dedicated database and enable demo access on the client. Keep personal and production data in separate deployments.

The API also includes a Vercel configuration in server/vercel.json. Deploy the server as its own project and use its HTTPS origin for VITE_BASE_URL.
