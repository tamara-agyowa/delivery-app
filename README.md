# BokaGo — Aruba delivery marketplace prototype

**Original mobile-first demo inspired by the general features of food-delivery marketplaces (including VapVap Eats Aruba).** Not affiliated with VapVap Eats, its operator, restaurants or couriers. All sample merchants, menus, prices, photos, order details and ETAs are illustrative.

## What works

- Customer: browse food/groceries, category/search/filter/favorites, customize items, basket, promo (`BONBINI`), delivery vs pickup, scheduling, address, checkout simulation, order history, reorder and tracking timeline.
- Restaurant: switch merchant, accept orders, begin preparation, mark ready, mark sample items sold out, toggle store availability.
- Driver: shift online/offline, accept ready orders, confirm pickup, mark delivered.
- Admin: order and partner overview, operational demo metrics.
- Browser persistence: localStorage for order state, cart, addresses, favorites and availability.
- Installable PWA, with local app assets cached by a service worker. Third-party food photos and fonts require internet; core app still loads without them after installation.

## Test the full experience

1. Open `index.html` in a browser (or host it over HTTPS).
2. Customer → select a restaurant, add a product, choose extras, open cart, checkout with sample details.
3. Use the **View as** selector → Restaurant → choose that merchant → Accept → Start preparing → Mark ready.
4. Select **Driver** → Accept delivery → Confirm pickup → Mark delivered.
5. Go back to Customer → My orders → Details to view the updated timeline.
6. Use **Admin** to see aggregate order states.

A sample order `BG-2401` is preloaded for testing.

## Deploy to GitHub Pages

Upload **all** files and the `assets` folder to one GitHub repository (no build tools are required). Under **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`. Open the Pages URL on mobile. Use your browser’s **Add to Home Screen / Install app** option. Use a new repository (or add as a separate folder) so that an existing website is not overwritten.

## Important limits — NOT production-ready

- No backend/server, real customer identity verification, role-based permissions or multi-user synchronization.
- No real merchants, real product availability, live opening hours, quotes, or deliveries.
- No payment processing or stored payment details, bank settlement, receipts, refunds or tax calculation.
- No live GPS, driver routing/dispatch, push notifications or customer support operations.
- Data is saved only in each user's browser. Other visitors will not see the same orders.
- The photo URLs in `app.js` link to Unsplash for illustrative food imagery. Substitute verified licensed brand photography before commercial launch.
- For launch: implement a secure backend (Supabase/Postgres or equivalent), merchant verification, authentication, a payment provider that supports Aruba, privacy/security policies, operational processes and legal/tax review.

## Demo settings

- Brand: provisional **BokaGo**. Change identity, logo and palette before launch if preferred.
- Currency: Aruban florin (`ƒ`, AWG), demo pricing assumed tax inclusive.
- Demo promo: `BONBINI` removes the delivery fee.
- To reset: Customer → My details → Reset entire demo.
