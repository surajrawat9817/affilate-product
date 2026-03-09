# Affiliate Product Listing Platform

Production-ready affiliate catalog platform with:

- React + Vite frontend
- Express + Node.js backend
- PostgreSQL data layer
- SEO-friendly product pages
- Admin authentication and product management
- Redirect-based click analytics
- GCP deployment guidance for Cloud Run and Firebase Hosting

## Folder Structure

```text
.
├── backend
│   ├── Dockerfile
│   ├── package.json
│   └── src
│       ├── app.js
│       ├── config
│       │   ├── db.js
│       │   └── env.js
│       ├── controllers
│       │   ├── adminProductController.js
│       │   ├── analyticsController.js
│       │   ├── authController.js
│       │   ├── categoryController.js
│       │   ├── productController.js
│       │   └── redirectController.js
│       ├── middleware
│       │   ├── authMiddleware.js
│       │   ├── errorMiddleware.js
│       │   ├── uploadMiddleware.js
│       │   └── validateMiddleware.js
│       ├── models
│       │   ├── Admin.js
│       │   ├── Category.js
│       │   ├── Product.js
│       │   └── ProductClick.js
│       ├── routes
│       │   ├── adminProductRoutes.js
│       │   ├── analyticsRoutes.js
│       │   ├── authRoutes.js
│       │   ├── categoryRoutes.js
│       │   ├── productRoutes.js
│       │   └── redirectRoutes.js
│       ├── scripts
│       │   └── seed.js
│       ├── services
│       │   ├── analyticsService.js
│       │   ├── storageService.js
│       │   └── tokenService.js
│       └── utils
│           ├── apiError.js
│           ├── catchAsync.js
│           ├── detectRequestMeta.js
│           └── slugifyText.js
├── firebase.json
├── frontend
│   ├── index.html
│   ├── package.json
│   ├── src
│   │   ├── App.jsx
│   │   ├── components
│   │   │   ├── admin
│   │   │   ├── common
│   │   │   ├── layout
│   │   │   └── public
│   │   ├── contexts
│   │   ├── hooks
│   │   ├── pages
│   │   ├── services
│   │   └── utils
│   ├── tailwind.config.js
│   └── vite.config.js
├── package.json
└── README.md
```

## Implemented Features

- Public product grid with search, category filters, sorting, and pagination
- SEO product detail pages at `/product/:slug`
- Backend redirect route at `/redirect/:productId` that records analytics before redirecting
- Product click collection with IP, referrer, user agent, country, and device type metadata
- Admin login with JWT authentication
- Admin dashboard with total clicks, top products, category performance, daily and monthly charts
- Admin product management with create, edit, delete, image upload, slug generation, and category assignment
- Bonus analytics including trending products and click heatmap
- Google Cloud Storage upload support with local upload fallback for development

## Data Models

### Product

- `_id`
- `name`
- `slug`
- `shortDescription`
- `description`
- `category`
- `image`
- `redirectUrl`
- `createdAt`
- `updatedAt`
- `clickCount`
- `isTrending`

### Category

- `_id`
- `name`
- `slug`

### AdminUser

- `adminId`
- `passwordHash`
- `passwordSalt`

### ProductClick

- `productId`
- `productName`
- `timestamp`
- `ipAddress`
- `userAgent`
- `referrer`
- `country`
- `deviceType`

## Core API Routes

### Public APIs

- `GET /api/products`
- `GET /api/products/trending`
- `GET /api/products/:slug`
- `GET /api/categories`
- `GET /redirect/:productId`

### Admin Authentication

- `POST /api/auth/login`
- `GET /api/auth/me`

### Admin Product Management

- `GET /api/admin/products`
- `GET /api/admin/products/:productId`
- `POST /api/admin/products`
- `PUT /api/admin/products/:productId`
- `DELETE /api/admin/products/:productId`

### Analytics APIs

- `GET /api/analytics/total-clicks`
- `GET /api/analytics/product/:productId`
- `GET /api/analytics/top-products`
- `GET /api/analytics/daily-clicks`
- `GET /api/analytics/monthly-clicks`
- `GET /api/analytics/category-performance`
- `GET /api/analytics/heatmap`
- `GET /api/analytics/dashboard`

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

This project does not load runtime settings from `.env` files.

- Backend reads directly from `process.env`
- Frontend uses `VITE_*` shell variables when you need to override defaults
- Any `.env*` files are ignored by git and excluded from Docker build context

For local development, you can usually skip this because the app already has safe defaults:

- Backend defaults to `http://localhost:8080`
- Frontend defaults to `http://localhost:5173`
- PostgreSQL defaults to `127.0.0.1:5432/affiliate_product_platform`

If you want to override them for the current shell session:

```bash
export NODE_ENV=development
export PORT=8080
export DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/affiliate_product_platform
export JWT_SECRET=replace-with-a-long-random-secret
export JWT_EXPIRES_IN=7d
export FRONTEND_URL=http://localhost:5173
export BACKEND_URL=http://localhost:8080
export CORS_ORIGINS=http://localhost:5173
export ADMIN_ID=admin
export ADMIN_PASSWORD=ChangeMe123!
export VITE_API_BASE_URL=http://localhost:8080
export VITE_SITE_URL=http://localhost:5173
```

Reference values remain available in:

- [backend/.env.example](/Users/suraj.rawat/Documents/affilate-product/backend/.env.example)
- [frontend/.env.example](/Users/suraj.rawat/Documents/affilate-product/frontend/.env.example)

### 3. Seed the database

```bash
npm run seed --workspace backend
```

### 4. Start the apps

Run in separate terminals:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Frontend runs on `http://localhost:5173`.

Backend runs on `http://localhost:8080`.

## Redirect Analytics Flow

```text
User clicks Buy Now
-> Frontend sends browser to /redirect/:productId
-> Backend loads product
-> Backend records ProductClick document
-> Backend increments Product.clickCount
-> Backend redirects to external affiliate URL
```

## Deployment on GCP

### Architecture

- Frontend: Firebase Hosting
- Backend: Cloud Run
- Database: Cloud SQL for PostgreSQL
- Product images: Google Cloud Storage bucket

### 1. Cloud SQL for PostgreSQL

- Create a PostgreSQL instance in Cloud SQL
- Create a database, for example `affiliate_product_platform`
- Create an application user with a strong password
- Note the instance connection name in the form `PROJECT:REGION:INSTANCE`

### 2. Create a storage bucket for images

```bash
gcloud storage buckets create gs://YOUR_AFFILIATE_IMAGE_BUCKET --location=us-central1
```

Set these backend environment variables:

- `GCS_BUCKET`
- `GCS_PROJECT_ID`
- `GCS_PUBLIC_BASE_URL` if you serve from a CDN or custom domain

### 3. Deploy backend to Cloud Run

Build and push:

```bash
gcloud builds submit ./backend --tag gcr.io/YOUR_GCP_PROJECT_ID/affiliate-api
```

Deploy:

```bash
gcloud run deploy affiliate-api \
  --image gcr.io/YOUR_GCP_PROJECT_ID/affiliate-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,PORT=8080,FRONTEND_URL=https://YOUR_FIREBASE_DOMAIN,BACKEND_URL=https://YOUR_CLOUD_RUN_URL,CORS_ORIGINS=https://YOUR_FIREBASE_DOMAIN,MONGO_URI=YOUR_ATLAS_URI,JWT_SECRET=YOUR_SECRET,JWT_EXPIRES_IN=7d,GCS_BUCKET=YOUR_BUCKET,GCS_PROJECT_ID=YOUR_GCP_PROJECT_ID
```

### One-command deployment script

Use [scripts/deploy-gcp.sh](/Users/suraj.rawat/Documents/affilate-product/scripts/deploy-gcp.sh) when you want the repo to:

- enable required GCP APIs
- build and push the backend image to Artifact Registry
- deploy the backend to Cloud Run with Cloud SQL attachment
- build the frontend with the resolved Cloud Run URL
- deploy the frontend to Firebase Hosting
- optionally seed the PostgreSQL database through a Cloud Run Job

Example:

```bash
GCP_PROJECT_ID=your-gcp-project \
CLOUD_SQL_CONNECTION_NAME='your-gcp-project:us-central1:affiliate-db' \
DB_NAME='affiliate_product_platform' \
DB_USER='affiliate_app' \
DB_PASSWORD='replace-with-a-strong-password' \
JWT_SECRET='replace-with-a-long-random-secret' \
FRONTEND_URL='https://your-gcp-project.web.app' \
RUN_SEED=true \
./scripts/deploy-gcp.sh
```

### 4. Deploy frontend to Firebase Hosting

Set production frontend env values before building:

```bash
VITE_API_BASE_URL=https://YOUR_CLOUD_RUN_URL
VITE_SITE_URL=https://YOUR_FIREBASE_DOMAIN
```

Build:

```bash
npm run build --workspace frontend
```

Deploy:

```bash
firebase deploy --only hosting
```

The hosting configuration already exists in [firebase.json](/Users/suraj.rawat/Documents/affilate-product/firebase.json).

## Docker

Backend container file: [backend/Dockerfile](/Users/suraj.rawat/Documents/affilate-product/backend/Dockerfile)

Build locally:

```bash
docker build -t affiliate-api ./backend
```

Run locally:

```bash
docker run \
  -e NODE_ENV=production \
  -e PORT=8080 \
  -e MONGO_URI='mongodb://host.docker.internal:27017/affiliate-product-platform' \
  -e JWT_SECRET='replace-with-a-long-random-secret' \
  -e FRONTEND_URL='http://localhost:5173' \
  -e BACKEND_URL='http://localhost:8080' \
  -p 8080:8080 \
  affiliate-api
```

## Verification Notes

- Backend JavaScript passed `node --check`
- Frontend production build passed with `npm run build --workspace frontend`
- The frontend bundle was code-split so admin analytics is lazy-loaded instead of shipping in the initial catalog payload

## Production Considerations

- Replace the seeded admin password immediately in production
- Do not commit `.env` files; the repository ignores `.env*` by default
- Set production secrets in Cloud Run or Secret Manager, not in git
- Prefer a private Cloud Run service account with bucket-scoped permissions
- Terminate custom domains at Firebase Hosting and Cloud Run
- Put MongoDB Atlas network access and secret rotation under infrastructure management
- For stricter analytics fidelity, place Cloud Run behind a load balancer that forwards country headers consistently
