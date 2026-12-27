---
status: draft
created: 2026-12-27
priority: medium
depends_on:
- 001-user-authentication-management
- 002-product-management
- 004-shopping-cart
created_at: 2026-12-27T10:27:26.685911100Z
updated_at: 2026-12-27T10:27:26.685911100Z
---

# Checkout & Orders

> **Status**: draft · **Priority**: medium · **Created**: 2026-12-27

## Overview

Convert a shopping cart into an order after the buyer reviews items, supplies shipping details, selects a payment method, and accepts the final amount. Buyers can then find their orders, track progress, and cancel eligible orders.

### Requirements

- **Review order details:** Show product titles, sellers, quantities, unit prices, line totals, availability, shipping address, selected payment method, and the final amount before submission. Allow buyers to correct shipping/payment details or return to the cart to edit items.
- **Enter shipping address:** Collect recipient name, address lines, city/locality, region where required, postal code where required, and country. Validate required fields and supported destinations, show field-level errors, and preserve entered values when validation fails.
- **Select payment method:** Show supported payment methods, require an eligible selection, and collect any method-specific information securely. Do not treat selecting a method as successful payment.
- **Calculate final order amount:** Calculate subtotal minus applicable discounts plus taxes, shipping, and fees in the marketplace currency. Show every adjustment and a final, non-estimated amount before order placement. Recalculate when items, address, payment method, or applicable rules change; require renewed review if the amount changes before submission.
- **Validate stock:** Recheck product status and requested quantities immediately before creating the order. Reject unavailable or insufficient-stock items with actionable messages; never silently substitute products or quantities. Empty carts cannot be checked out.
- **Create an order:** A valid submission creates one order owned by the buyer, containing the reviewed items, shipping address, payment method reference, amount breakdown, and initial status. Prevent duplicate orders from double-clicks, retries, or repeated requests.
- **Generate unique order number:** Assign every created order a permanent, unique order number suitable for buyer reference. Show it consistently in confirmation, history, and details.
- **Show order confirmation:** After durable order creation, show its number, items, shipping address, amount breakdown, current order/payment status, and a link to order details. Do not display a success confirmation for an unsuccessful or unresolved submission.
- **View order history:** Buyers can view their own orders, newest first, with order number, placement date, total/currency, current status, and a link to details. Support pagination and a clear empty state.
- **View order details:** Buyers can view their own order's purchased items, seller information, quantities, purchase-time prices, shipping address, total breakdown, selected payment method summary, payment status, and status history.
- **Cancel eligible orders:** Buyers can cancel their own Pending or Confirmed orders before processing begins. Explain why cancellation is unavailable for later or terminal statuses, recheck eligibility on submission, and show the resulting status and any pending refund separately.
- **Track order status:** Show the latest status and timestamped history of changes. Refreshing history or details reflects authoritative status updates; payment state remains distinct from fulfillment state.

## Design

- Buyer identity and account access depend on [User Authentication Management](../001-user-authentication-management/README.md). Require an active authenticated buyer for placement, history, details, and cancellation; enforce ownership on every request, including direct order-number access.
- Checkout consumes the buyer's [Shopping Cart](../004-shopping-cart/README.md). Read prices, seller identity, publication status, and stock from [Product Management](../002-product-management/README.md). Treat client totals and availability as untrusted.
- Store immutable purchase-time snapshots of item titles, seller identifiers, quantities, unit prices, currency, adjustments, and shipping address. Later product edits/deletion or profile changes must not rewrite existing orders.
- Use exact monetary arithmetic and defined rounding rules. Block placement when required shipping, tax, fee, or payment inputs cannot be resolved; never present an estimate as the payable amount.
- Create the order and commit stock allocation atomically, preventing overselling across concurrent buyers. Failure leaves no partial order or partial stock deduction. Once creation succeeds, remove only the purchased quantities from the cart, preserving unrelated changes and making cleanup retry-safe.
- Associate repeated placement attempts with the same submission identity so they return the existing outcome without another order, stock deduction, or payment attempt. After a timeout, resolve that outcome before offering a fresh submission.
- Keep payment status separate from order status. Use secure provider references rather than storing raw card details or security codes. Define authorization/capture timing and recovery before implementation; provider failures must not leave an order falsely marked paid or confirmed.

| Order status | Meaning | Allowed next statuses |
| --- | --- | --- |
| Pending | Created; awaiting payment or acceptance requirements. | Confirmed, Cancelled |
| Confirmed | Payment/acceptance requirements met; processing has not begun. | Processing, Cancelled |
| Processing | Fulfillment has started. | Shipped |
| Shipped | Dispatched to the buyer. | Delivered |
| Delivered | Fulfillment completed. | None |
| Cancelled | Cancelled before processing. | None |

- Only authorized backend/fulfillment actors can advance order status; buyers can request cancellation only. Record each successful transition with a timestamp and reject invalid or stale transitions.
- Cancellation must atomically recheck status, mark the order Cancelled, and release its stock allocation exactly once. Repeated cancellation is harmless. If payment was collected, initiate the applicable refund workflow and display its actual state without claiming immediate completion.

## Plan

- [ ] Define order snapshots, numbering, statuses, ownership, and payment/stock lifecycle policies.
- [ ] Build checkout review, shipping validation, payment selection, and final amount calculation.
- [ ] Implement stock validation and atomic, retry-safe placement with payment outcome handling.
- [ ] Implement confirmation and purchased-cart cleanup/recovery.
- [ ] Implement buyer order history, details, and timestamped status tracking.
- [ ] Implement eligible cancellation, stock release, refund handoff, and failure/concurrency checks.

## Test

- [ ] Review shows all required details; item/address/payment changes update the review. Invalid or unsupported addresses and missing/ineligible payment methods block placement without losing entered information.
- [ ] Subtotal 37.00 minus discount 5.00 plus tax 2.00, shipping 3.00, and fees 1.00 produces a final amount of 38.00 with a complete breakdown. Unresolved charges block submission; changed prices or charges require renewed review.
- [ ] Empty carts, unavailable products, invalid quantities, and insufficient stock block placement with actionable messages and no partial order or stock deduction.
- [ ] Concurrent attempts to buy the last unit cannot both succeed. Successful placement allocates stock once, stores the reviewed snapshots, and generates a unique permanent order number.
- [ ] Double-clicking, retrying after a timeout, and repeating a successful submission return the same order without duplicate stock allocation or payment attempts. Failed or unresolved payment is never shown as paid.
- [ ] Confirmation appears only for a durable order and includes required details and status. Retrying cart cleanup removes purchased quantities once while preserving unrelated cart changes.
- [ ] Buyers see only their own history/details and can cancel only their own orders; unauthenticated, inactive, or other-account direct requests fail.
- [ ] History is newest first, paginated, and usable when empty. Details and confirmation share the same order number and totals; later product/profile edits do not change purchased snapshots.
- [ ] Valid status transitions appear with timestamps; invalid transitions and buyer attempts to advance fulfillment status fail.
- [ ] Pending/Confirmed cancellation succeeds before Processing, releases stock once, and records Cancelled. Processing, Shipped, Delivered, and concurrent status changes prevent cancellation. Refund status is shown independently and accurately.

## Notes

- Scope and acceptance criteria are documented; implementation has not started.
- Before implementation, define supported countries/address rules, payment methods/provider, currency/rounding, tax/shipping/discount rules, pending-order expiry, and payment failure/refund recovery policies.
- Define who fulfills orders and how mixed-seller carts are handled, including shipping charges and coordinated status updates. This spec assumes one buyer-facing order per submission; partial fulfillment and partial cancellation need a separate design if required.
- Carrier integration, returns, and detailed payment-provider implementation are outside this scope; payment selection, outcome handling, and cancellation refund handoff remain required.
