---
status: draft
created: 2026-12-27
priority: medium
created_at: 2026-12-27T10:15:10.359189200Z
updated_at: 2026-12-27T10:15:10.359189200Z
---

# Product Discovery & Catalog

> **Status**: draft · **Priority**: medium · **Created**: 2026-12-27

## Overview

Buyers can discover products published by other users, narrow the catalog to relevant results, and inspect product and seller information before deciding to buy. Public browsing and product details are available without signing in.

### Requirements

- **Browse products:** Visitors can browse all Active products in a paginated catalog. Each result shows the product title, primary image or placeholder, price with currency, availability, and a link to its details.
- **Product details:** Visitors can view a product's title, full description, category, all uploaded images in seller-defined order, price with currency, stock/availability, and public seller information.
- **Search by name:** Visitors can search product titles using a keyword. Matching is case-insensitive, ignores leading/trailing whitespace, and supports partial title matches. An empty query applies no search restriction.
- **Category filter:** Visitors can select a category from the marketplace's available categories and see only products assigned to it. Clearing the selection restores all categories.
- **Price filter:** Visitors can set an optional minimum price, maximum price, or both. Bounds are inclusive and use the marketplace currency. Reject negative or malformed values, unsupported price precision, and a minimum greater than the maximum.
- **Sort results:** Visitors can sort by Newest, Price: Low to High, or Price: High to Low. Newest is the default and uses the product's first publication time.
- **Seller information:** Product details show the seller's public display name and identifier. Private account information, including email and credentials, must not be exposed.
- **Pagination:** Visitors can navigate result pages and see the matching product count and current page. Search, filters, and sorting remain applied while changing pages.
- **Combined controls:** Search, category, and price filters work together, and sorting applies to the complete matching set before pagination. Visitors can clear all controls to restore the default catalog view.

## Design

- Catalog data and visibility depend on [Product Management](../002-product-management/README.md). Active products are browsable; published Out of Stock products also remain visible with a clear unavailable label, consistent with that spec. Draft, Inactive, and deleted products are excluded from browsing, search, counts, and public detail access.
- Apply the same visibility rules on the server for catalog queries and direct product URLs. A product that is deleted or becomes private must no longer expose its details through an old link.
- Apply search and all selected filters together. Compare prices using exact monetary values, and validate query parameters on the server.
- Use a stable product identifier as the final sorting tie-breaker so products with equal prices or publication times have deterministic ordering. Newest reflects first publication, not subsequent edits or restocking.
- Store search, filters, sort order, and page in the URL so links, reloads, and browser back/forward navigation preserve the current view. Changing search, filters, or sort order resets to page one.
- Use a bounded page size. Invalid page numbers or unsupported sort values receive a clear validation response; a valid page beyond the result range shows an empty state and a route back to the first page.
- Show distinct loading, no-results, and request-failure states. No-results views allow visitors to adjust or clear controls; request failures allow retry without losing the current query.

## Plan

- [x] Implement public catalog queries with product visibility and public seller field rules.
- [x] Implement title search and combined category/price filtering with validation.
- [x] Implement newest and price sorting with deterministic tie-breakers and pagination.
- [x] Build catalog cards, query controls, URL state, and loading/empty/error states.
- [x] Build product details with ordered images, availability, and seller information.
- [ ] Verify combined discovery flows, public access boundaries, and browser navigation.

## Test

- [ ] Visitors can browse and view details without signing in. All Active products are reachable through pagination; Out of Stock products are labeled unavailable.
- [ ] Draft, Inactive, and deleted products never appear in catalog results or counts and cannot be viewed through public direct URLs.
- [ ] Title search matches partial names regardless of case, trims surrounding whitespace, and treats an empty query as unrestricted. No matches produce a clear empty state.
- [ ] Category filtering returns only products in the selected category; clearing it removes that restriction.
- [ ] Minimum-only, maximum-only, and bounded price filters work, including exact boundary prices. Invalid bounds and unsupported precision are rejected.
- [ ] Search, category, and price filters intersect correctly; clearing all controls restores the unfiltered first page sorted by Newest.
- [ ] Newest orders by first publication descending; price sorts work in both directions. Equal sort values use a deterministic tie-breaker.
- [ ] Pagination operates on the fully filtered and sorted set, preserves controls, and shows the matching total. With unchanged catalog data, traversing pages neither repeats nor omits products.
- [ ] Changing any search, filter, or sort control returns to page one. Reloading, shared URLs, and browser back/forward navigation restore the corresponding catalog state.
- [ ] Invalid page/sort inputs are handled clearly. Empty catalogs, no matches, and out-of-range pages provide usable empty states; request failures allow retry with controls preserved.
- [ ] Product details show all required product fields, correctly ordered images, and public seller information without exposing private account data.
- [ ] Products deactivated or deleted after a result was displayed become unavailable through that result's detail link.

## Notes

- Catalog implementation is in place; automated verification remains pending.
- Decisions: catalog page size is 12; title keyword limit is 100 characters; public seller fields are display name and stable user identifier only. Price bounds are whole-number toman values and inclusive.
- Relevance ranking, recommendations, reviews, and additional filters are outside this scope.
