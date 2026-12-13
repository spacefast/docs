---
title: Send a private proof gallery
description: Give a client a temporary link to one folder.
sidebar:
  order: 4
  label: Share a proof gallery
---

A gallery can look perfect to you while a client sees empty frames. Your team account can open every image. A client's link can open only the paths you give it.

**Check the gallery before creating a viewer link.**

> Review the local spring proofs as if you could open only /proofs/spring/ and the files inside it. Check both photos, the captions and the stylesheet. Flag missing files, requests outside that folder and any originals or private notes that would be uploaded. Show me a proposed seven-day viewer link command without running it.

## Put the gallery and its images together

Start with a private Space you manage. In **Share**, check **General access** and **Advanced → Path rules** first. A narrow link can't override an existing public grant.

Use copies sized for review. Keep originals and private notes outside the upload. A viewer can save any photo the page displays.

```text
proofs/
  spring/
    index.html
    gallery.css
    garden.jpg
    studio.jpg
```

Use relative paths in `proofs/spring/index.html`.

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Spring proofs</title>
  <link rel="stylesheet" href="./gallery.css">
  <h1>Spring proofs</h1>
  <figure>
    <img src="./garden.jpg" alt="Portrait in the garden">
    <figcaption>01 · Garden</figcaption>
  </figure>
  <figure>
    <img src="./studio.jpg" alt="Portrait in the studio">
    <figcaption>02 · Studio</figcaption>
  </figure>
</html>
```

Add `img { max-width: 100%; }` to `gallery.css`. [Publish the folder](/guides/update-a-space) containing `proofs/`. Open `/proofs/spring/` on the live Space and check both images.

## Limit the link to the spring folder

In **Share → Share link → Create share link**, choose a viewer link for the live Space. Set the landing page to `/proofs/spring/`, the path to `/proofs/spring/**`, and the expiry to seven days.

For the same link from the CLI, replace `my-space` with your Space slug.

```bash
sf share link create --space my-space \
  --name "Spring proofs" --role viewer --target live \
  --landing /proofs/spring/ --path '/proofs/spring/**' --expires 7d
```

The landing page opens the gallery. The path pattern covers its contents, including the photos. Anyone who receives a copy can open it during that period.

## Test as the client

1. Open a fresh private browser window. Visit a photo directly without the link. You should see the access page.
2. Open the link. Check both photos and captions. If an image fails, check whether its URL points outside `/proofs/spring/`.
3. Try another existing private page outside the folder. The link should give you no access there.

Ask the client to send their chosen caption numbers. [Revoke the link](/share#list-copy-update-and-revoke) when the selection is complete.
