---
title: Start a WooCommerce shop
description: Check a product, cart, and checkout before taking orders.
sidebar:
  order: 6
  label: Start a shop
---

Sell a Field School mug alongside your workshops. Use the [WooCommerce starter](/woocommerce) to connect a product in Markdown to a category, a product page, and checkout. Stop before placing an order.

> **Private beta.** To publish this example, sign in with the [CLI](/cli) and use a test team with SpacePress turned on in [Labs](/labs). The Commerce waitlist in Labs covers a separate product.

## Create the storefront

```bash
sf init field-shop --template static
cd field-shop
sf add shop
```

For an existing site, run `sf add shop --dry-run` from the full source folder first. Check for files that already serve `/shop`, `/products`, and `/checkout`. Run `sf add shop` after you resolve any conflicts.

## Price the mug

Open `content/products/ceramic-mug.md`. Change only these two values in the existing frontmatter.

```yaml
name: Field School mug
price: "18.00"
```

Keep the price as a quoted decimal. Leave the slug, SKU, and IDs in place. The ID in `categories` must match the `uid` in `content/product-categories/home.md`. The slug in that file determines the category URL, `/shop/home`.

Open `sp/shop.ts` and check the sample currency and destinations. The default store sells in US dollars to the United States and Canada. It offers standard shipping for $9 and free shipping at $100. The payment method is cash on delivery.

## Check the page types

If your TypeScript checker reports an implicit `any` for `params` or `db`, add this type import to both generated page files.

```ts
import type { PageProps } from "spacepress/app";
```

Keep the function bodies. Replace only the opening line of each function, including the opening brace.

In `sp/app/products/[slug]/page.tsx` use the product route.

```tsx
export default async function ProductPage({ params, db }: PageProps<"products/[slug]">) {
```

In `sp/app/shop/[...path]/page.tsx` use the category route.

```tsx
export default async function CategoryPage({ params, db }: PageProps<"shop/[...path]">) {
```

## Test the cart in a preview

```bash
sf check
sf publish --target preview
```

1. On the returned version URL, open `/shop/home`. Find **Field School mug**. If the category is empty, check the IDs and [content sync](/content-sync) for this version.
2. Follow the product link to `/products/ceramic-mug`. Check the price against the Markdown file. If the page says **Currently unavailable**, check the product's stock and sale settings in WooCommerce.
3. Start with an empty cart. Choose **Add to cart** once. Check that `/checkout` shows one mug and an $18 item subtotal before shipping and tax.
4. Use a test shipping address within the configured zone. With the starter's rules, one $18 mug falls below the $100 threshold. Check for the $9 standard rate. Leave checkout without placing an order.

The preview uses a separate database. Before launch, review the products on the live store, choose your own destinations and payment methods, and check tax and shipping rules with your team.

## Change a category and price in Markdown

The starter binds `content/products/*.md` to products and `content/product-categories/*.md` to categories. Test the change on a separate preview.

1. Save a copy of the current product and category in Git. Ask the editor whether the store has a newer description or price.
2. In `content/product-categories/home.md`, change `name` to `Gifts`. Keep the existing `uid` and `slug`. In `content/products/ceramic-mug.md`, set `price: "20.00"`. Keep the reference under `categories`.
3. If an editor also changed the description, compare the editor's text with the last shared file. Keep the new description alongside the price change. If you both changed the price, agree on the amount before publishing.
4. Run `sf check` and publish a fresh preview. Open `/shop/home` and check for **Gifts**. Check the description and $20 price on the mug page. Add one mug to an empty cart and check the subtotal. Stop before ordering.

A new preview has separate data. Before releasing the change, [check for intervening edits](/content-sync#review-a-change-on-both-sides). Confirm the intended price and description in WooCommerce and on the storefront. Publishing code alone doesn't guarantee that an existing product record changed.
