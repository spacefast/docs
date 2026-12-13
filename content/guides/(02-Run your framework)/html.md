---
title: Plain HTML
description: Publish a folder of plain files.
slug: guides/recipes/html
sidebar:
  order: 2
---

A folder of HTML, CSS, images, and fonts publishes as it sits on disk. No toolchain, no config file.

**Prepare a folder you can upload as it is.**

> Check this HTML site for a Spacefast upload. Start at `index.html`, follow the local links and check that every image, font and stylesheet is inside the folder. Flag missing files and anything private or unrelated. Show me the file list and a prebuilt preview command. Leave the files in place and stop before uploading.

## Source files

Write `index.html` and put the assets next to it. A menu or calculator can run in browser JavaScript. For an account page, [add SpacePress alongside your HTML](/guides/static-and-spacepress).

```text
my-space/
  index.html
  about.html
  styles.css
  logo.svg
```

Save this as `index.html` to start with a single page.

```html index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Field School</title>
<h1>Saturday workshops</h1>
<ul><li>6 am: Sunrise walk</li><li>Noon: Print review</li></ul>
</html>
```

## Output directory

The folder itself. There is no build output to find, so you hand `sf publish` the directory you wrote.

## Publish

```bash
sf publish ./my-space
```

A single file works too. `sf publish ./index.html` sends one file and serves it at `/index.html`.

## Publish receipt

```text
Published: https://quiet-harbor.space.fast

  Open          https://quiet-harbor.space.fast
  Live URL      https://quiet-harbor.space.fast
  Version URL   https://quiet-harbor--v1.space.fast
  Version       v1 (ready)
  Files         4
```

`about.html` answers `/about`, and `/about.html` redirects there, because clean URLs are on by default. To add custom redirects, rewrites, or response headers, declare them in `spacefast.config.ts` (see [Redirects and rewrites](/redirects) and [Response headers](/headers)); `_redirects` and `_headers` files also work as optional migration conveniences.

## Avoid accidental framework detection

`sf publish` decides between "upload this" and "build this" from the file names in the folder. A `package.json`, a lockfile, or a framework config file sitting next to your `index.html` flips it to the build path. Then it installs dependencies and looks for a build command you may not have.

Force the upload path:

```bash
sf publish ./my-space --prebuilt
```

The same rule applies to a `.zip`. An archive publishes as static files when it holds an `index.html` and none of those build markers.

Full detection rules are on [Frameworks and builds](/guides/frameworks).
