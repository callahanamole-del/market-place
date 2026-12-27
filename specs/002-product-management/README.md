---
status: draft
created: 2026-12-27
priority: medium
created_at: 2026-12-27T10:14:39.401127200Z
updated_at: 2026-12-27T10:14:39.401127200Z
---

# Product Management

> **Status**: draft · **Priority**: medium · **Created**: 2026-12-27

## Overview

Every registered user can publish and manage their own products using their existing account. Sellers need control over product information, images, stock, and publication status, while visitors need access to public product listings.

### Requirements

- **Add a product:** Any authenticated, active account can create a product owned by that account, save it as a Draft, or publish it when all required information is valid. No seller role or separate seller registration is required.
- **Edit product information:** Owners can update their own product's title, description, category, price, images, and stock/availability.
- **Delete or deactivate:** Owners can soft-delete their own product or set it to Inactive. Deleted products disappear from seller and public listings; inactive products remain manageable and can be reactivated.
- **Multiple images:** Owners can upload up to five JPEG, PNG, or WebP images (5 MB each), remove them, and reorder them. The first image is the public listing thumbnail.
- **Title and description:** Published products must have a nonempty title (maximum 120 characters) and description (maximum 5,000 characters).
- **Category:** Published products must belong to a valid category from the marketplace's seeded categories.
- **Price:** Published products must have a non-negative whole-number price in Toman. Prices are stored as exact decimal values with zero fractional digits.
- **Stock/availability:** Owners can maintain a nonnegative whole-number stock quantity. A published product with zero stock is Out of Stock and unavailable for purchase.
- **Product status:** Support Draft, Active, Inactive, and Out of Stock with the visibility and transition rules below.
- **Own products:** Owners can view and manage all their own nondeleted products, including unpublished and unavailable products, with their current status, price, and stock.
- **Public listing:** Visitors can view Active products and Out of Stock products with title, description, category, price, images, stock/availability, and seller display name and identifier. Draft, Inactive, and deleted products are hidden.

## Design

- Product ownership relies on [User Authentication Management](../001-user-authentication-management/README.md). Every registered user can sell without creating a separate seller account. Enforce ownership on every product and image mutation; derive the owner from the authenticated session and never accept an owner ID from the client.
- Public visibility rules apply to both listings and direct product URLs. Expose only public seller identity, without private account details. Products owned by deactivated accounts are hidden publicly.
- Allow incomplete Drafts, but validate all required information before publication or reactivation. Edits to published products must preserve publication requirements.
- Treat stock and publication intent separately so that changing stock never silently publishes a Draft or reactivates an Inactive product.

| Status | Meaning and public visibility | Transitions |
| --- | --- | --- |
| Draft | Work in progress; visible only to its owner. | Publishing a valid product produces Active when stock is positive, or Out of Stock when stock is zero. |
| Active | Published, visible publicly, and available for purchase. | Zero stock produces Out of Stock; seller deactivation produces Inactive. |
| Inactive | Unpublished by its owner; visible only to its owner. | Explicit reactivation produces Active or Out of Stock according to stock, after validation. |
| Out of Stock | Published and visible publicly, but unavailable for purchase. | Positive stock produces Active; seller deactivation produces Inactive. |

- Deletion uses soft-delete retention through `deletedAt`; deleted products are excluded from all normal API, seller, and public access paths.
- Image storage uses local persistent disk under `var/uploads/products`. Validate image signatures, MIME types, and file sizes on upload. Enforce a five-image per-product limit. Failed uploads remove any newly written files and do not modify product data or previously uploaded images. Production deployments must mount persistent storage; multi-instance deployments need shared object storage.
- Images for Draft and Inactive products are served only to their owner; published product images are public.
- Store monetary values with exact decimal precision. This implementation uses whole Toman values (zero decimal places).

## Plan

- [x] Define product fields, ownership, validation, and status transitions.
- [x] Implement creation and editing, including Draft saving and publication.
- [x] Implement multiple image upload, removal, ordering, and validation.
- [x] Implement stock changes, deactivation, reactivation, and deletion.
- [x] Implement the seller's own product list and management actions.
- [x] Implement public product listing and detail access with visibility and availability rules.

## Test

- [ ] Any authenticated registered user can create a product; ownership is assigned to that user. Unauthenticated creation is rejected.
- [ ] Sellers can edit, delete, deactivate, reactivate, and manage images only for their own products, including when attempting access through direct requests.
- [ ] An incomplete product can be saved as Draft. Publication and reactivation reject missing title, description, category, price, or stock, and reject invalid field values.
- [ ] Published product edits persist and remain valid; invalid edits leave the existing product unchanged.
- [ ] Multiple images can be uploaded, reordered, and removed. The first image supplies the listing thumbnail; invalid or excessive uploads fail without damaging existing data.
- [ ] Negative prices, unsupported price precision, invalid categories, and negative or fractional stock quantities are rejected.
- [ ] Publishing with positive stock produces Active; publishing with zero stock produces Out of Stock. Zero stock prevents purchase.
- [ ] Active products become Out of Stock at zero stock and return to Active when replenished. Stock updates leave Draft and Inactive products unpublished.
- [ ] Deactivation hides a product from public listings and direct URLs while preserving it in its owner's list. Explicit reactivation follows validation and stock rules.
- [ ] Deletion removes a product from seller listings, public listings, and direct access.
- [ ] Sellers see all their own nondeleted products across all statuses and cannot see another seller's private products.
- [ ] Public listings and details show Active products and clearly labeled Out of Stock products with the required public fields; Draft, Inactive, and deleted products are inaccessible publicly.

## Notes

- Implementation code and migration are added on `feature/002-product-management`. LeanSpec status frontmatter remains draft because the repository's required LeanSpec MCP/CLI board/search/update commands are not available in this environment; frontmatter was not edited manually.
- Publication does not require an image. Currency is Toman with whole-number precision. The seeded category set is documented above.
- Automated tests and local build/typecheck require a checkout, package installation, and configured PostgreSQL/SMTP environment; they have not been run in this environment.
