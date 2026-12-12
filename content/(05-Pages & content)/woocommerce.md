---
title: WooCommerce stores
description: Add product pages and checkout to a Space with the shop starter.
sidebar:
  order: 9
  label: WooCommerce stores
---

> **Private beta** To publish a SpacePress app, your team needs SpacePress turned on in [Labs](/labs). A team owner or admin can join the waitlist.

Use WooCommerce when you want a catalog, cart, shipping rules, and checkout in a SpacePress app. The separate Commerce private beta in [Labs](/labs) has its own enrollment.

For a walkthrough, [set the price of a mug and test checkout](/guides/start-a-shop).

## Add a sample product

Start in the root of your project. Check for existing `/products`, `/shop`, and `/checkout` routes before you add the files.

```bash
sf add shop --dry-run
sf add shop
sf check
```

The recipe keeps existing files by default. Review the output for any skipped files.

| File | What to check |
| --- | --- |
| `sp/shop.ts` | Currency, country, destinations, shipping zones, and payment methods |
| `content/products/ceramic-mug.md` | Name, slug, SKU, decimal price, and category links |
| `content/product-categories/home.md` | Category name and stable ID |
| `sp/app/products/[slug]/page.tsx` | Product details and the **Add to cart** link |
| `sp/app/shop/[...path]/page.tsx` | Nested category pages |
| `sp/app/checkout/page.md` | Native WooCommerce checkout block |

## Test changes before launch

Follow [Start a shop](/guides/start-a-shop) to test the product, shipping, cart, and checkout in a preview. The starter uses USD, US and Canadian destinations, and cash on delivery. Check the rules in `sp/shop.ts` before accepting orders.

Keep decimal prices as strings. Preserve the product and category IDs when you edit the sample files. Check stock and payment setup separately in WooCommerce before launch. The preview database stays separate from live orders.

## Customize the storefront

The recipe imports `store`, `product`, `productCategory`, `productTag`, and `order` from `spacepress/commerce`. Change the product layout in TSX or use the generated cart client for a custom interface. Spacefast manages WooCommerce and the WordPress runtime. Check [supported extensions](/wordpress) before relying on a third-party plugin.

## Show the cart count in React

Skip this step if you use the starter storefront. For a [custom React frontend](/guides/react-frontend), [generate the cart client locally](https://spacepress.dev/docs/integrations/woocommerce/) with the SpacePress compiler. When your project exports `store()`, the compiler writes `commerce.ts`, `cart-store.ts`, and `cart-react.ts` to `sp/_generated/client/`. Check for those files before importing the hooks. `sf check` validates the project without creating them.

Place `CartSummary.tsx` next to the `sp/` directory. Create the hooks once so the header and cart use the same store.

```tsx CartSummary.tsx
import * as React from "react";
import { createCartHooks } from "./sp/_generated/client/cart-react";

const { useCart, useCartCount } = createCartHooks(React);

export function CartSummary() {
  const count = useCartCount();
  const { error } = useCart();
  if (error) return <p role="alert">Check your cart before continuing.</p>;
  return <span>{count === undefined ? "Loading cart…" : `Items in cart: ${count}`}</span>;
}
```

Add the sample mug in a test storefront. Check that the count changes when you update its quantity. The cart shows the new quantity immediately and rolls it back if WooCommerce refuses the change.
