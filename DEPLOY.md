# Deploying Heaven Apparel

The site has two parts that deploy separately:

| Part   | Folder    | Host    | Config file          |
|--------|-----------|---------|----------------------|
| Shop and admin (React) | `client/` | Vercel  | `client/vercel.json` |
| API (Express)          | `server/` | Railway | `server/railway.json` |

The database is MongoDB Atlas. Images go to Cloudinary, and password-reset emails go through SMTP.

## 1. Database (MongoDB Atlas)

1. Create a cluster and a database user.
2. Allow the Railway server to connect (Atlas network access).
3. Copy the connection string. It goes in `MONGO_URI` below.
4. Run the seed once from your computer, pointed at Atlas, to create categories, products and the first super admin. Set `SEED_ADMIN_PASSWORD` in `server/.env` first. The seed refuses to run when `NODE_ENV=production`, because it replaces the whole catalogue, and it never changes an existing admin's password:

   ```bash
   cd server
   npm run seed
   ```

## 2. API on Railway

Create a Railway service from the `server/` folder. Railway reads `server/railway.json` and runs `npm start`.

Set these variables in Railway:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `CLIENT_URL` | the live site address, e.g. `https://heavenapparel.vercel.app` (no trailing slash) |
| `MONGO_URI` | the Atlas connection string |
| `JWT_SECRET` | a random string of at least 32 characters (generate with the command in `server/.env.example`). The server refuses to start without it. |
| `TRUST_PROXY` | `1` (Railway sits in front of the API). Lets rate limits see each visitor's own IP. |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | your email account (reset emails and order emails) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | required on a live server for image uploads |

Check it works: open `https://<your-railway-url>/api/health`.

## 3. Shop and admin on Vercel

Create a Vercel project from the `client/` folder. `client/vercel.json` sets the build and the single-page routing.

Set this variable in Vercel:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://<your-railway-url>/api` |
| `VITE_WHATSAPP_NUMBER` | the business WhatsApp number, country code first, no `+` |

Redeploy after changing variables, because Vite reads them at build time.

## 4. After the first deploy

- Open the site, place a test order, and check the confirmation email arrives.
- Log in to `/admin/login` with the super admin account from the seed, then change the password under **Account**.
- Make sure `CLIENT_URL` matches the live site, or reset links and order-tracking links will point to localhost.
- Never commit real values for `.env` files. They are git-ignored.
