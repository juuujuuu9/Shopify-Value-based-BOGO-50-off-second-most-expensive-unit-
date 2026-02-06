# Valentine's Day BOGO — Shopify discount app

A **Shopify extension-only app** that runs a **value-based Buy One Get One** discount at checkout: **50% off the second-most expensive item** in the cart. Optional **free shipping** can be enabled for the same discount.

No server, no database — just a [Shopify Function](https://shopify.dev/docs/apps/build/functions) (Rust) and an Admin UI extension so merchants can create and configure the discount in Shopify Admin.

---

## What it does

- **Automatic discount**: When the discount is active, it applies at checkout with no code required.
- **Product discount**: 50% off **one unit** — the **second-most expensive by unit price** (not by line subtotal). Duplicates count: e.g. 2× $300 and 1× $200 → the second $300 item gets 50% off.
- **Optional shipping discount**: If the merchant enables the Shipping discount class, the same discount can offer 100% off the first delivery group (free delivery).

Merchants create the discount in **Settings → Discounts → Create discount** and choose **Valentine's BOGO 50%**. They set title, dates, and which discount classes (Product and/or Shipping) to apply.

---

## How the BOGO logic works

1. **Expand by quantity**  
   Each cart line is treated as one entry per unit. Example: 2× $300 and 1× $200 → three units: $300, $300, $200.

2. **Sort by unit price (descending)**  
   Units are ordered from highest to lowest unit price. Ties keep their order; duplicates are not removed.

3. **Pick the second unit**  
   The discount applies to the unit at index **1** (the second in that list).

4. **Apply 50% to that unit**  
   The function returns a product discount targeting that cart line with **quantity 1**, so only one unit is discounted even if the line has quantity > 1.

**Examples**

| Cart | Sorted units | Discounted |
|------|--------------|------------|
| 1× $100 | (only 1 unit) | None (need ≥ 2 units) |
| 2× $50 | $50, $50 | One $50 unit |
| 2× $300, 1× $200 | $300, $300, $200 | One $300 unit |
| 1× $40, 1× $35 | $40, $35 | The $35 unit |

---

## Architecture

- **Extension-only app**  
  No backend server. The app is a container for extensions and config (`shopify.app.toml`).

- **`value-bogo` (function extension)**  
  - **Targets**: `cart.lines.discounts.generate.run` (product), `cart.delivery-options.discounts.generate.run` (shipping).  
  - **Runtime**: Rust compiled to WebAssembly.  
  - **Input**: Cart lines (id, quantity, cost) and discount classes.  
  - **Output**: Discount operations (e.g. 50% off one cart line, or 100% off delivery).

- **`discount-ui` (Admin UI extension)**  
  - **Target**: `admin.discount-details.function-settings.render`.  
  - Renders the configuration block when a merchant creates or edits a discount that uses this app (title, description, Product/Shipping class toggles).  
  - Ensures the discount is created with the right function and classes so the BOGO runs at checkout.

- **Discount metafield**  
  The UI writes a minimal `function-configuration` metafield so the discount saves. The function does not read it; behavior is fixed (50% second item, 100% shipping when that class is enabled).

---

## Requirements

- **Node.js** (LTS) and **npm** (or yarn/pnpm)
- **Shopify CLI** (`npm install -g shopify-cli` or use `npx shopify`)
- **Rust** (for the function): [rustup](https://rustup.rs), then:
  ```bash
  rustup target add wasm32-unknown-unknown
  ```
- **Shopify Partner account** and a **development store** (or production store) to install the app

---

## Getting started

### Install dependencies

```bash
npm install
```

### Link to your app and run locally

From the app root:

```bash
npm run dev
```

This builds the function and the UI extension, connects to your Partner app and dev store, and watches for changes. Use the preview URL to open the store admin; create a discount and choose **Valentine's BOGO 50%** to see the UI and test at checkout.

### Create the discount (after app is running)

1. In Shopify Admin go to **Settings → Discounts → Create discount**.
2. Select **Valentine's BOGO 50%** (or **Valentines Day BOGO 2026**).
3. Set title and active dates; leave **Product** (and optionally **Shipping**) enabled.
4. Save. The discount will apply automatically when the cart has at least two units.

---

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Run app dev (function + UI extension, connected to your dev store). |
| `npm run build` | Build all extensions (function + UI). |
| `npm run deploy` | Deploy a new app version to Partners (release it in the dashboard if needed). |

---

## Project layout

```
├── extensions/
│   ├── value-bogo/          # Rust Shopify Function
│   │   ├── src/
│   │   │   ├── main.rs
│   │   │   ├── cart_lines_discounts_generate_run.rs    # BOGO product logic
│   │   │   ├── cart_lines_discounts_generate_run.graphql
│   │   │   ├── cart_delivery_options_discounts_generate_run.rs
│   │   │   └── cart_delivery_options_discounts_generate_run.graphql
│   │   ├── schema.graphql
│   │   └── shopify.extension.toml
│   └── discount-ui/         # Admin UI extension (discount config)
│       ├── src/DiscountFunctionSettings.jsx
│       └── shopify.extension.toml
├── docs/                    # GraphQL snippets (optional discount creation)
├── shopify.app.toml         # App config, scopes, discount metafield
├── package.json
└── README.md
```

---

## Building the function by itself

If `shopify app dev` fails with a function build error, build the function locally for clearer errors:

```bash
cd extensions/value-bogo
cargo build --target=wasm32-unknown-unknown --release
```

See `extensions/value-bogo/BUILD.md` for Rust toolchain and target setup.

---

## Testing and edge cases

- **&lt; 2 units in cart** → No discount.
- **2× same product** → One unit gets 50% off.
- **2× $300, 1× $200** → One $300 unit gets 50% off (second-most expensive unit).
- **Ties** (e.g. two units at same price): One of them is chosen as “second”; behavior is deterministic but which one is not guaranteed.
- **Discount dates**: Only applies when the discount’s start/end dates include the current time.

---

## Deploying to production

1. From the app root: `npm run deploy`.
2. In [Partners](https://partners.shopify.com) → your app → release the new version if it isn’t auto-released.
3. Install (or update) the app on the production store.
4. In the **production** store admin, create the automatic discount (Valentine's BOGO 50%) and set its active dates.

---

## License

Unlicense or MIT — use and modify as you like. No warranty.

---

## References

- [Shopify Functions](https://shopify.dev/docs/apps/build/functions)
- [Discount Function API](https://shopify.dev/docs/api/functions/reference/discount)
- [Build a discount UI (Admin UI extensions)](https://shopify.dev/docs/apps/build/discounts/build-ui-extension)
- [Extension-only apps](https://shopify.dev/docs/apps/build/app-extensions/build-extension-only-app)
