# Testing the BOGO discount & using the dev theme

Use this to confirm the app works, then test with real products on your dev theme.

## Prerequisites

- **App:** From this repo run `npm run dev` (or `shopify app dev`). Leave it running.
- **Store:** chamelo-app-dev (set as dev store in the app).
- **Theme:** Your dev theme lives in `chamelo-shopify`. You’ll run theme dev against the same store.

---

## Part 1: Create the BOGO discount

The function only runs when a **discount** that uses it exists and is active. Create one of the following.

### Option A: Create discount in Shopify Admin (simplest)

1. Open the app preview URL from the terminal where `shopify app dev` is running (e.g. the “Preview URL” or press `(p)`).
2. Or go to **Admin** → **Settings** → **Discounts** → **Create discount**.
3. If you see an **“App discount”** or **“Valentines Day BOGO 2026”** (or similar) option, use that and create an **automatic** discount. Set a title (e.g. “Valentine’s BOGO”) and active dates, then save.

### Option B: Create discount via GraphiQL

1. With `shopify app dev` running, press **`(g)`** in the terminal to open GraphiQL, or go to **http://localhost:3457/graphiql**.
2. Paste the **mutation** from `docs/create-bogo-automatic-discount.graphql` into the query panel.
3. Paste the **variables** from `docs/create-bogo-automatic-discount.variables.json` into the “Query Variables” panel (adjust `startsAt` / `endsAt` if needed).
4. Run the query. If you get errors, try using `functionId` instead of `functionHandle` — get the ID by running `docs/get-function-id.graphql` after creating a discount once in Admin, or from Partners → App → Extensions → value-bogo.

After creating the discount, it should appear under **Settings** → **Discounts** and be **Active** for the current time.

---

## Part 2: Verify the BOGO on the storefront

1. Open your **storefront** (see Part 3 for using the dev theme).
2. Add **at least two products** to the cart (any products).
3. Go to **checkout** (or cart page, depending where discounts are applied).
4. **Check:**
   - The **second-most expensive** line should show **50% off**.
   - The discount message should be: **“Valentine's BOGO 50% Off (second item)”**.
5. If you also created a **shipping** discount that uses this app’s function, the first delivery option can show **FREE DELIVERY**.

If that matches, the BOGO app is working.

---

## Part 3: Test with the dev theme and real products

To use your **chamelo-shopify** theme against the same store (so the same BOGO discount and real products apply):

1. **Stop** any existing `shopify theme dev` for this theme (if it’s pointed at another store).
2. From the **chamelo-shopify** directory run:

   ```bash
   cd /Users/user/Development/chamelo-shopify
   shopify theme dev --store chamelo-app-dev.myshopify.com
   ```

3. Use the **URL** the CLI prints (e.g. a tunnel or preview URL). That’s your dev theme on chamelo-app-dev.
4. On that storefront:
   - Add **real products** from chamelo-app-dev.
   - Add at least two items and go to checkout.
   - Confirm the **second-most expensive** line gets 50% off and the message is correct.

**Summary:** Same store (`chamelo-app-dev`) = same discounts and products. The app runs the BOGO logic; the theme just needs to be the one you’re developing and connected to that store.

---

## Quick reference

| What              | Where / command |
|-------------------|-----------------|
| App dev           | `cd valentines-day-bogo-2026` → `npm run dev` |
| GraphiQL          | While app dev running: `(g)` or http://localhost:3457/graphiql |
| Admin             | https://admin.shopify.com/store/chamelo-app-dev |
| Dev theme (store) | `cd chamelo-shopify` → `shopify theme dev --store chamelo-app-dev.myshopify.com` |

---

## Troubleshooting

- **No discount applied:** Ensure a discount that uses “Valentines Day BOGO 2026” exists and is **Active** and its dates include today.
- **“Couldn't find an app toml”:** Run `shopify app dev` from **inside** `valentines-day-bogo-2026`, not from the parent directory.
- **Function build errors:** See `extensions/value-bogo/BUILD.md` (Rust target, etc.).
