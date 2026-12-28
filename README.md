# Marketplace

Next.js App Router marketplace with account authentication and user-owned product management.

## Requirements
- Node.js 20+
- PostgreSQL 14+
- SMTP credentials for verification and recovery emails

## Setup
1. Run `npm install`.
2. Copy `.env.example` to `.env` and configure PostgreSQL, a random `AUTH_SECRET` (32+ characters), `APP_URL`, and SMTP.
3. Run `npm run db:generate`.
4. Run `npm run db:migrate` to apply migrations.
5. Run `npm run dev`.

## Authentication
Registration, email verification/resend, login/logout, database-backed opaque sessions, password reset, profile editing, email change verification, password changes, and account deactivation/reactivation. One account supports both buying and selling; every authenticated user can add products.

## Product management
- Create drafts or publish products from **My products**.
- Edit product details, category, price, stock, and publication state.
- Upload up to five JPG, PNG, or WebP images (5 MB each), remove them, and change their order. The first image is the listing thumbnail.
- Deactivate/reactivate products, update stock, and soft-delete products.
- Public visitors can browse Active and Out of Stock products and view public seller display names.
- Product ownership is always derived from the authenticated session; client-supplied owner IDs are never accepted.
- Draft and Inactive products and their images are private to the owner.

## Product rules and defaults
- The initial categories are Electronics, Fashion, Home & Living, Sports & Outdoors, Books, and Other.
- The marketplace currency is Toman; prices are non-negative whole Toman amounts stored as PostgreSQL `DECIMAL(14,0)`.
- Product titles are limited to 120 characters and descriptions to 5,000 characters.
- Images are optional for publication. The per-product limit is five images.
- Deleted products are soft-deleted with `deletedAt` to retain records; normal seller/public access paths exclude them.
- Deactivated user accounts are excluded from public product results.
- Product image bytes are stored under `var/uploads/products`. This directory must be on persistent storage and included in backup/restore procedures. For multi-instance production deployments, replace local storage with shared object storage before scaling horizontally.

## API
- `GET /api/categories`
- `GET /api/products` (authenticated user's products)
- `POST /api/products` (authenticated)
- `PATCH /api/products/:id` and `DELETE /api/products/:id` (owner only)
- `POST /api/products/:id/images` (owner only)
- `PATCH /api/products/:id/images` (owner-only image ordering)
- `DELETE /api/products/:id/images/:imageId` (owner only)
- `GET /api/product-images/:imageId` (public for published products, owner-only for private products)

## Production checklist
Use HTTPS, configure SMTP and trusted proxy IP handling, persist and back up product image storage, run migrations through deployment, add automated integration/security tests, and monitor rate-limit storage. Review CSRF protections if cookie-authenticated mutations are ever enabled cross-origin.


## Product card colors
- Each product stores a curated accent color in `Product.color` (hex string, `VARCHAR(7)`).
- New and existing products default to `#8B6F47` (bronze) through both the Prisma default and the database migration.
- Product creation and editing expose only the six predefined palette colors in `src/lib/product-colors.ts`; server-side validation rejects values outside that palette.
- Apply database changes with `npm run db:deploy` during deployment, then regenerate Prisma Client with `npm run db:generate` as part of the build workflow.
