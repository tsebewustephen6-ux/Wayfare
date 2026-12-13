# Wayfare Car Rental

A React/Vite and Express/MongoDB application with customer booking and an owner dashboard. Vehicle listings and bookings come from MongoDB. The homepage vehicle artwork and testimonial portraits are original generated illustrations. The logo is an original SVG and interface icons use Lucide (ISC).

## Local setup

Use Node.js 22.12+ and npm. Open two terminals from the workspace root.

```powershell
cd server
npm ci
Copy-Item .env.example .env
npm run server
```

Set the server environment variables before starting the API:

| Variable | Value |
| --- | --- |
| `PORT` | Local API port, default 3000. |
| `MONGODB_URI` | In Atlas, create a cluster and database user, configure Network Access, then copy the Drivers connection string. Fill in the database user's password and URL-encode any reserved characters. The server selects the `car-rental` database. |
| `JWT_SECRET` | Generate your own secret of at least 32 characters, for example with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. |
| `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY` | Copy the keys from the ImageKit dashboard's Developer Options. |
| `IMAGEKIT_URL_ENDPOINT` | Copy the URL endpoint from your ImageKit dashboard. |

```powershell
cd client
npm ci
Copy-Item .env.example .env
npm run dev
```

Set `VITE_CURRENCY=$` and `VITE_BASE_URL=http://localhost:3000` in `client/.env`. Use the Vite URL printed in the terminal. Register, select **List Cars** to become an owner, then open **Dashboard → Add Car** to create the first listing. Use a second account to book the listing and return to the owner account to confirm or cancel it.

## Checks

Run `npm test` in `server` for the local tests and `npm run build` in `client` for the production bundle. Availability treats the return date as exclusive and checks every existing booking regardless of status, following the tutorial. The dashboard follows the tutorial's confirmed-booking sum under Monthly Revenue.

## Vercel

1. Import the repository into Vercel with `server` as the root directory. Add the MongoDB, JWT and ImageKit variables listed above and deploy the API.
2. Make sure the Atlas network configuration allows the deployed backend to connect. Visit the API root for the Express response, then request `/api/user/cars` to verify the database connection.
3. Import the same repository in a second Vercel project with `client` as the root and the Vite preset. Add `VITE_CURRENCY` and set `VITE_BASE_URL` to the deployed API origin. Deploy the frontend.
4. Verify a direct visit to `/cars` and run the customer and owner workflow with configured accounts.
