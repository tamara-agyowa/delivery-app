# BokaGo Aruba — Real authentication milestone (B1)

Start with **START_HERE.md** for deployment and verification.

This package has: real Supabase customer registration, login and password recovery; securely loaded restaurant/driver/admin role assignments; a Supabase-powered read-only restaurant catalog; and restricted demo workspaces. All checkout, delivery, merchant actions, and payment data remain local simulations. There are no live orders or real driver location services.

To deploy, **keep your currently working `supabase-config.js`**. The copy in this ZIP has placeholder credentials. See `START_HERE.md`.

The optional administrator scripts in `admin_sql/` must only be run intentionally from Supabase SQL Editor after editing the placeholder data. They are not for GitHub execution. `TRUST_AND_SAFETY_BLUEPRINT.md` is an internal discussion draft, not a finished legal or public safety policy.
