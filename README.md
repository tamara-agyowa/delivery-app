# BokaGo — Supabase Catalog Connection (Milestone B0)

# Connect the BokaGo demo catalog to your Supabase project

## What the package does

This **first connection** reads `public.restaurants` and `public.menu_items` from the exact Supabase database you created. It replaces the eight locally hardcoded storefront listings with the two fictional restaurants and four menu items from your SQL foundation.

The existing app appearance and four role screens remain. **Orders, payments, role switching, profile details, driver actions and restaurant controls are local simulations. There is NO shared order flow, no real login, and no server-side checkout.** Do not advertise or accept real orders with this version.

## Your next steps

1. Open `supabase-config.js` (a simple text file) from this ZIP.
2. Replace `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE` with your own **Project URL** (https://...supabase.co).
3. Replace `PASTE_YOUR_SB_PUBLISHABLE_KEY_HERE` with your **Publishable key** (starts with `sb_publishable_`).
4. Save the file. **Never paste in a database password, `sb_secret_...` key, legacy `service_role` key, or an admin JWT.**
5. Upload **all** the ZIP contents, including `assets` and the two new JavaScript files, into the root of your BokaGo GitHub Pages repo. Commit the changes and reload the published site.
6. Look for the green status bar: `CONNECTED TO SUPABASE · 2 demo restaurants and 4 menu items ...`.
7. On Customer → Explore, confirm that you now see **Island Flame (DEMO)** and **Bon Bini Market (DEMO)**, using the menu and prices from your database. The other six original demo shops should disappear from the catalog.

## Troubleshooting

- **Still in DEMO MODE**: the config file still contains placeholders, or the new file did not deploy. Verify you included both `supabase-config.js` and `supabase-catalog.js` in the same folder as `index.html`.
- **HTTP 401**: verify you copied the *Publishable* key, not `sb_secret_...` and not the wrong project key.
- **HTTP 403 / permission denied**: check that your original SQL script ran in this same project and `GRANT SELECT` plus RLS policies are in place.
- **Zero restaurants**: check `restaurants.is_active` is `true` for the two demo rows.
- **Stale version**: confirm the new commit appeared on GitHub Pages and hard-refresh; the service worker cache name has been updated.
- **Browser opened from a file instead of HTTPS**: use GitHub Pages (`https://...`) so the service worker and the API request operate normally.

## Confirm the data is genuinely shared

In Supabase Table Editor, change the name of `Island Flame (DEMO)` to `Island Flame Test (DEMO)` and save. Refresh the published BokaGo page on *another browser or device*: that updated name should appear there too. Restore the original name afterwards. No SQL changes needed.

## Security boundaries

The publishable key is intentionally visible in the frontend and does not prove a user's identity. Our foundation SQL grants **only SELECT** on the active restaurants/menu to anonymous users, with RLS policies. Every real customer order will require Supabase Auth and a secure server-side checkout function in the next milestone; **do not create open INSERT/UPDATE policies for orders simply to enable checkout**.


---

Original app instructions:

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
