# BokaGo Aruba — Milestone B1: Real accounts & authorized demo workspaces

This version builds on **your already working Supabase catalog integration**. It connects authentication through Supabase Auth and reads server-verified roles from your existing database. It intentionally does **not** create real orders, charge customers, dispatch drivers, or update merchants on Supabase.

## What you already completed

- Supabase foundation script installed (13 RLS-enabled tables)
- Two demonstration restaurants and four menu items display from your shared database
- Supabase Project URL and Publishable key configured in your current GitHub Pages app

**No new database migration is needed for customer sign-up.** The original foundation already installed `bokago_handle_new_user` which inserts a row into `public.profiles` after a Supabase Auth user is created. Role tables are also present.

## Exact deployment steps

1. Before uploading: keep a copy of the `supabase-config.js` from **your currently working GitHub repository** (the file containing your real Project URL and `sb_publishable_...` key).
2. Replace the **placeholder** `supabase-config.js` in this package with that working file. Alternatively, re-enter just those two public values in this package's `supabase-config.js`.
3. In Supabase, go to **Authentication → URL Configuration**. Set **Site URL** to your exact GitHub Pages site URL (`https://YOURUSERNAME.github.io/YOURREPO/`, or your custom domain) and add that same URL under **Redirect URLs**. Do not copy the example literally; use your published URL, including its `/repository/` path if applicable.
4. In Supabase, under **Authentication → Providers → Email**, verify email/password sign-up is enabled. Keep email confirmation **enabled**, particularly for testing account approval. Supabase default email sending has limits; configure custom SMTP before opening registration to many users.
5. Upload all package files, including `bokago-auth.js`, `styles.css`, `index.html`, `app.js`, the `assets` folder, and the updated `sw.js` to the root of your GitHub Pages repository. Commit. (Keep your working config file.)
6. Hard refresh the public HTTPS page after deployment. Click **Sign in → Create an account**, use a test email you control, confirm the email link, and then sign in.
7. Under Supabase **Authentication → Users**, confirm the new user exists. Under **Table Editor → profiles**, confirm a row exists with the same user ID.
8. Confirm the customer **cannot** switch to Restaurant, Driver or Admin. Public browsing works; checkout is still demo-only but now requires an account.
9. To test founder Admin or approved Restaurant/Driver roles, use **one at a time** the optional SQL examples in `admin_sql/`, editing the placeholder values and running them from Supabase SQL Editor after verifying the person/account. Then sign out and sign in again to refresh the role list.

## What is connected

| Feature | Status |
|---|---|
| Supabase email/password sign-up and sign-in | Real |
| Email confirmation and password recovery | Real, if URLs and email provider configured |
| Auto-created customer profile | Real, via existing database trigger |
| Database-backed customer/restaurant/driver/admin role recognition | Real |
| Restaurant staff limited to assigned restaurants in workspace selection | App UI + database RLS boundaries |
| Driver role requires `user_roles.driver` **and** `drivers.approved=true` | Real database-sourced role checks |
| Restaurant catalog and menus | Real read-only shared database |
| Basket, orders, restaurant button actions, driver actions | LOCAL DEMO only |
| Payment, notifications, dispatch, delivery tracking | Not connected |

## Key security principles

- **Customer accounts can never assign privileged roles from the browser.** Role assignment is a deliberate action in privileged SQL Editor or, later, a backend admin workflow.
- RLS is enforced by Postgres. Frontend role checks improve the interface but **are not a replacement** for database policies.
- Keep `sb_secret_...`, `service_role`, database passwords, private API keys, and driver identity documents **out of GitHub Pages**.
- The original foundation SQL already restricts customers to their own profiles and orders, but orders have no browser write policies. Do not add blanket `INSERT`/`UPDATE` permissions to make checkout work.
- Sample orders and address forms are stored only in local browser storage, separated by signed-in account. On sign-out, that account's sample data is cleared on that device. Never enter real financial or sensitive location details in a demonstration.
- Authentication JavaScript is loaded from the Supabase v2 CDN at runtime, requiring internet. Before production, bundle and pin an audited version to reduce third-party dependency and supply-chain risk.

## Roles and approval

- **Customer:** the default for any confirmed account.
- **Restaurant:** accessible after an administrator inserts a verified assignment into `public.restaurant_staff`. Staff can access only assigned restaurant *workspaces*. Production order/menu actions still need backend implementation.
- **Driver:** requires an administrator-granted `driver` role **plus** an approved driver record. Identity and safety verification must happen offline before approval.
- **Admin:** explicitly appointed via `public.user_roles` by a platform owner. Use separate accounts and MFA before launch.

## Why a customer does not immediately see a live order on a restaurant's phone

The shared catalog and real identity are now connected, but the prototype's `placeOrder()`, order dashboard and `changeStatus()` still manipulate local demo records. The next milestone is **secure server-side checkout and atomic order-status transitions with Realtime subscriptions**. Do not onboard live restaurants or accept payments until then.

## Troubleshooting

- **Login link returns to a different website:** verify Site URL and Redirect URLs under Authentication, including exact repo path.
- **Supabase email does not arrive:** check spam, provider limits and Authentication Logs. Configure custom SMTP before external pilot.
- **`Database error saving new user`:** your original profile trigger may have failed; inspect Supabase database logs and the `bokago_handle_new_user` function rather than bypassing it.
- **Role missing:** check the user confirmed their email, the correct user ID was assigned, and the driver `approved` flag is true. Sign out and sign back in to refresh.
- **Can't load Auth library:** check browser network access to `cdn.jsdelivr.net`. The public catalog can still work independently.
- **Blank or old version:** upload all JavaScript files, commit together and hard refresh; `sw.js` now uses a new cache version.
