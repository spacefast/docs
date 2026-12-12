---
title: Test a digital download
description: Check the catalog, payment mode, and file delivery.
sidebar:
  order: 1
  label: Commerce test checkout
---

Sell a lighting worksheet from one HTML page. The buyer selects a product by key. Your published catalog supplies the price, currency, and file.

**Private beta.** Check **Commerce** in [Labs](/labs) for the team that owns the test Space. This guide uses Spacefast Commerce. If you already manage products in WordPress, follow the [WooCommerce guide](/guides/start-a-shop).

## Choose the test you need

In the team dashboard, open **Commerce** and select **View test payments**. Changing this view filters the dashboard. The catalog below sets the site's payment mode.

- **Demo checkout** lets you try the button without a connected test seller. It creates no payment or order. Stop after checking the demo return page.
- **Stripe test checkout** lets you check an order. An owner or admin can select **Prepare test seller**. If the team already has a test seller, use it. Confirm the dashboard shows **Test seller**.

## Create the selling page

Start in an empty project folder. Save a sample text file as `sell/downloads/light.txt`. Use throwaway content while testing. Keep paid files out of public repositories, shared source, and the public directory.

```jsonc sf.jsonc
{"sell":{"mode":"test","products":"sell/products.json"}}
```

The asset path starts at the catalog's directory. The price is in cents, so `500` means $5.00 in USD.

```json sell/products.json
{
  "schemaVersion": 1,
  "products": [{
    "key": "lighting",
    "kind": "digital",
    "name": "Lighting worksheet",
    "price": { "amountMinor": 500, "currency": "usd" },
    "asset": "./downloads/light.txt"
  }]
}
```

```html index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Lighting worksheet</title>
<script src="/__spacefast/sell/client.js" defer></script>
<h1>Lighting worksheet</h1>
<p>Test checkout. No real payment.</p>
<sf-payment product="lighting">Try checkout</sf-payment>
</html>
```

## Check the files before publishing

```bash
sf check
sf publish --dry-run --json
```

Inspect `data.files.entries`. For this example the public files are `index.html` and `sf.jsonc`. Stop if the catalog or worksheet appears there. The CLI handles the download separately. Check for copies in the build output too.

For a new private test Space, replace `YOUR_TEAM` with the slug of the team you checked earlier. Use the complete project folder.

```bash
sf publish --team YOUR_TEAM --access private
```

## Follow one order

1. Under **Commerce → Published products**, find the Space and **Lighting worksheet**. Confirm **Test payments** and the price. Stop if you see live payments.
2. Open the published page as an authorized visitor. Check that the product loads. Select **Try checkout**.
3. For a demo, verify the demo return page. For Stripe test checkout, use [Stripe test data](https://docs.stripe.com/testing) and an inbox you control. Never enter real payment details for this test.
4. For a test payment, open the order in **Commerce** with **View test payments** selected. Compare its amount and product with the catalog. Check the delivered file against your sample. If delivery fails, inspect the existing order before using **Resend download**.

To change the price, edit the catalog and republish to the same Space. Check the new price on the page and the original amount on the earlier order. A test page stays in test mode even if the team later enables live sales.
