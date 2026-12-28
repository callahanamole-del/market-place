---
status: draft
created: 2026-12-27
priority: medium
created_at: 2026-12-27T10:15:26.337261200Z
updated_at: 2026-12-27T10:15:26.337261200Z
---

# Shopping Cart

> **Status**: draft · **Priority**: medium · **Created**: 2026-12-27

## Overview

Users can collect products before purchasing, review their selections, and adjust their cart across sessions. The cart must show accurate prices and identify unavailable products before checkout.

### Requirements

- **Add products:** Users can add an available product with a positive whole-number quantity, defaulting to one. Adding the same product again increases its existing quantity rather than creating duplicate lines. Reject additions that would exceed current stock.
- **View cart items:** Show each item's product title, primary image or placeholder, unit price with currency, quantity, line total, and current availability. Show a clear empty state when there are no items.
- **Update quantities:** Users can change an item's quantity to a positive whole number within current stock. Reject zero, negative, fractional, malformed, or excessive quantities with a clear message and preserve the previous quantity.
- **Remove products:** Users can remove any item, including an unavailable product. Removing the last item displays the empty state and resets totals to zero.
- **Calculate subtotal:** Calculate each line total as current unit price multiplied by quantity. The subtotal is the sum of all line totals; recalculate after every successful addition, quantity change, removal, or price refresh.
- **Calculate total price:** Show the subtotal and total distinctly. Total equals subtotal minus applicable discounts plus applicable taxes, shipping, and fees. Show each applied adjustment separately; if none apply, total equals subtotal. Clearly label totals as estimates when checkout information is still required.
- **Check stock availability:** Validate product status and stock when adding products, changing quantities, restoring the cart, and proceeding to checkout. Only Active products with sufficient stock can be purchased. Identify affected items and block checkout until unavailable products are removed or excessive quantities are reduced.
- **Persist between sessions:** Save successful cart changes and restore product selections and quantities when the user returns in a later session. Refresh prices and availability on restoration and clearly show changes that require attention.

## Design

- Product identity, price, publication status, and stock depend on [Product Management](../002-product-management/README.md). Draft, Inactive, deleted, and Out of Stock products cannot be added or purchased.
- Store stable product identifiers and quantities. Use current authoritative product data for prices and availability; never trust client-supplied prices or totals.
- Retain existing cart lines that become unavailable and label them clearly so users can remove them. Do not silently remove items or reduce quantities. For private or deleted products, show a generic unavailable entry without exposing private product information.
- Refresh product data when viewing or restoring the cart and immediately before checkout. Notify users of price changes and recalculate totals. If a price cannot be resolved, show the affected line and overall total as unavailable rather than presenting a partial sum as payable.
- Adding to a cart does not reserve or decrement stock. Checkout must revalidate stock at purchase time because availability can change after cart validation.
- Use exact monetary arithmetic in the marketplace currency with consistent rounding and display precision. Discounts, taxes, shipping, and fees use established marketplace rules; do not invent adjustments when those rules or required inputs are absent.
- Associate saved carts with their owning user or guest session and prevent access to another user's cart. Define the guest and signed-in persistence behavior before implementation.
- Failed cart changes preserve the last successfully saved state and provide a clear error with a retry option. An empty cart cannot proceed to checkout.

## Plan

- [x] Define cart ownership, persistence, line identity, and quantity validation.
- [x] Implement adding, updating, and removing products with authoritative stock checks.
- [x] Build cart item display, availability messages, and empty/error states.
- [x] Implement exact line totals, subtotal, and estimated total; no marketplace adjustments are configured.
- [x] Implement signed-in cart persistence and refresh authoritative prices and availability when the cart is viewed.
- [x] Implement server-side pre-checkout validation. Automated verification remains pending.

## Test

- [ ] Adding an available product without a quantity creates a line with quantity one. Adding it again increases that line's quantity without duplication.
- [ ] Adding an unavailable product or exceeding stock through either an initial or repeated addition fails without changing the saved cart.
- [ ] Cart items show the required product details, quantities, prices, line totals, and availability; an empty cart shows a clear empty state.
- [ ] Valid quantity changes persist and recalculate totals. Zero, negative, fractional, malformed, and over-stock quantities fail while preserving the previous quantity.
- [ ] Removing an available or unavailable item persists and recalculates totals. Removing the final item produces zero totals and prevents checkout.
- [ ] Two units at 12.50 and three units at 4.00 produce line totals of 25.00 and 12.00 and a subtotal of 37.00. With no adjustments, total is 37.00; with a 5.00 discount, 2.00 tax, 3.00 shipping, and 1.00 fee, total is 38.00 with each adjustment shown.
- [ ] Monetary calculations avoid floating-point artifacts, use the configured currency precision, and mark totals as estimates when required checkout inputs are missing.
- [ ] Stock reductions, zero stock, deactivation, and deletion after an item was added are detected on view/restoration and before checkout. Affected items remain removable and block checkout until resolved, without leaking private product details.
- [ ] A changed price is shown with a notice and included in recalculated totals. An unresolved price prevents a payable total and checkout.
- [ ] Returning in a later session restores saved selections and quantities for the same cart owner, refreshes prices and stock, and does not expose another user's cart.
- [ ] Failed cart writes preserve the last saved state and allow retry. Adding products does not reserve stock; checkout revalidates availability even after an earlier successful check.

## Notes

- Cart implementation is in place; automated verification remains pending.
- Decisions: carts are persisted per authenticated user in PostgreSQL and are available across sessions/devices. Guest carts and guest-to-user merging are not supported in this iteration. Cart lines retain a last-seen unit-price snapshot so price changes can be shown once and totals use the latest authoritative price.
- Currency is whole-number toman (no fractional precision). Exact Prisma Decimal arithmetic is used. No discounts, tax, shipping, or fees are applied because marketplace rules are not defined; totals remain estimates. Payment processing and order creation remain outside this spec.
