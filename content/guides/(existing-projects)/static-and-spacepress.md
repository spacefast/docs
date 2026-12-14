---
title: Add accounts to a static website
description: Keep your HTML and add a SpacePress account page and a Worker.
sidebar:
  order: 1
  label: Add accounts to HTML
---

Field School needs a sign-in page for students. Its home and About pages already work. Keep both files and add an account area at `/account` in the same Space.

Use the [Spacefast CLI](/cli) to check the project offline. For the hosted preview, choose a test Space where you can publish.

**Give students a private account page beside your HTML.**

> Keep my HTML homepage and About page. Run `sf add auth --dry-run` and check for files or redirects that could hide the account page. If the routes are free, add the Spacefast sign-in starter and a My account link. Run `sf check` and show me both HTML files and the managed app in the preview dry run. Stop before uploading.

## Start with HTML

For an existing HTML project, work in a copy of the complete source folder. Keep your existing files and add the **My account** link to your navigation. If you already have an account page, review [app sign-in](/users) before changing it.

To try the example from scratch, create an empty folder called `field-school`. Save these files inside it.

```html index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Field School</title>
<h1>Field School</h1>
<p>Weekend workshops in field photography.</p>
<a href="/about">About the school</a>
<a href="/account">My account</a>
</html>
```

```html about.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>About Field School</title>
<h1>About Field School</h1>
<p>Bring a camera and get to know the landscape.</p>
<a href="/">Home</a>
</html>
```

The account link has no destination yet. Run these commands in the folder containing `index.html`.

```bash
sf add auth --dry-run
sf add auth
```

## Inspect the account page

The [sign-in starter](/guides/starters) keeps your HTML. In a plain folder it adds these files.

| File | What to check |
| --- | --- |
| `spacefast.config.ts` or `spacepress.config.ts` | Look for the app name under `app` in the project config or in the separate app config. |
| `sp/app/login.tsx` | Renders the sign-in screen. |
| `sp/app/account/page.tsx` | Redirects signed-out visitors to sign in and shows the current user's display name on return. |

**Give each URL one owner.** If the project contains `account.html` or `account/index.html`, a browser request can reach the file before SpacePress checks the user. Check the generated output too. Keep private data out of static files. See [request routing](/request-lifecycle).

## Add an optional Worker

To see how a JavaScript endpoint fits beside the account page, create `functions/api/time.mjs`. This [Worker](/functions) returns the server time without a database call.

```js functions/api/time.mjs
export function GET() {
  return Response.json(
    { utc: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
```

## Check the combined project

```bash
sf check
sf publish --target preview --dry-run --json
```

In the JSON plan, look for both HTML files in `data.files.entries` and the app configuration in `data.build.spacepress`. With the Worker, `data.build.worker.routes` includes `GET /api/time`. Nothing has been uploaded.

## Try it on a preview

1. Sign in with the CLI. The generated login screen includes [Sign in with Spacefast](/users).
2. Replace `YOUR_TEST_SPACE` with that Space's slug or ID. Publish the entire project to a [preview](/channels).

   ```bash
   sf publish --space YOUR_TEST_SPACE --target preview
   ```

3. Open the fixed version URL as a visitor who can [open the Space](/share) but hasn't signed in to the app. Follow **About the school**, then return home.
4. Choose **My account**. Sign in and check that the account page shows your name. If the wrong page opens, check for a static file or redirect on that path.
5. If you added the Worker, open `/api/time` on the same version URL. Expect JSON with a UTC timestamp. Check that the live version hasn't changed.

A private viewer link controls who can open the Space. The app account identifies a student inside it. When you [add reservations](/guides/workshop-booking), enforce [record permissions](/protect-pages) on the server as well.
