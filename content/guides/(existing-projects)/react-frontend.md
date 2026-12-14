---
title: Connect React to a SpacePress app
description: Share a slide counter across two screens.
sidebar:
  order: 2
  label: Connect a React frontend
---

Run a photo review with a laptop and a projector. A SpacePress page shows the current slide number. A separate React page can advance it. Both read the same record.

Use a private test Space. **Anyone who can reach the app can advance the slide.** This example assumes a single presenter. Simultaneous clicks can land on the same number.

**Keep the laptop and projector on the same slide.**

> Build a local photo review demo for one presenter on Spacefast. Use the generated SpacePress client in React to call an advance mutation. Let the projector follow the saved slide with `useLive`. Check that advancing from slide 12 returns to 1 and that reloading keeps the number. Keep credentials out of the browser and leave the demo unpublished.

## Store the current slide

Start with the [app template](/guides/starters). Keep its homepage.

```bash
sf init photo-review --template app
cd photo-review
```

Add a table with one row per room. The screen starts at slide 1. The first click creates the studio row at slide 2. Later clicks update that row. The server chooses the room and wraps back to 1 after slide 12.

```ts sp/counter.ts
import { f, mutation, table } from "spacepress";

export const screens = table(
  { room: f.text().max(40).unique(), frame: f.integer() },
  { access: { read: "anyone", create: false, update: false, delete: false } },
);

export const advance = mutation(
  { access: "anyone", rateLimit: "10/min" },
  async ({ db }) => {
    const current = await db.screens.get({ room: "studio" });
    if (!current) {
      await db.system.screens.create({ room: "studio", frame: 2 });
      return { frame: 2 };
    }
    const frame = current.frame === 12 ? 1 : current.frame + 1;
    await db.system.screens.update(current.id, { frame });
    return { frame };
  },
);
```

## Render a live counter

The server answers `useLive` for the first render. The browser then follows the same query. The [interactive component](/interactive-components) sends a mutation when you click the button.

```tsx sp/components/Slide.tsx
"use client";
import { useLive, useMutation } from "spacepress/react";
import { api } from "../_generated/api";

export function Slide() {
  const current = useLive(api.screens.list({ where: { room: "studio" }, limit: 1 }));
  const next = useMutation(api.advance);
  const step = async () => {
    try {
      await next.mutate({});
    } catch {
      // The alert below shows the error from the mutation.
    }
  };
  return (
    <section>
      <p aria-live="polite">Slide {current.data?.[0]?.frame ?? 1}</p>
      <button disabled={next.pending} onClick={step}>Next slide</button>
      <p role="alert">{current.error?.message || next.error?.message}</p>
    </section>
  );
}
```

```tsx sp/app/frame/page.tsx
import { Slide } from "../../components/Slide";

export default function Screen() {
  return <main><h1>Photo review</h1><Slide /></main>;
}
```

Run `sf check`. If you only need the projector page, publish a [preview](/channels) and open `/frame` in two tabs. Select **Next slide** in one tab. Both should show the same number after the update.

## Build a separate React controller

To use the [generated client](/wordpress#generated-typescript-client-react-hooks-and-astro-loaders) in an existing React frontend, copy the entire `sp/_generated/client/` directory from the build below into your frontend. Pass the React instance your frontend already uses to `createHooks(React)`. Running `sf check` alone doesn’t generate the client.

Start in `photo-review` on macOS or Linux. The standalone client generator reads `spacepress.config.ts`. Give it a copy of the app in a sibling folder. If your project uses inline app settings, create the generator’s config only in that folder. Only the finished browser bundle goes back into the Space.

```bash
mkdir ../controller-build
cp -R sp ../controller-build/
if [ -f spacepress.config.ts ]; then
  cp spacepress.config.ts ../controller-build/
else
  cat > ../controller-build/spacepress.config.ts <<'EOF'
import { defineConfig } from "spacepress";
export default defineConfig({ name: "photo-review" });
EOF
fi
cd ../controller-build
npm init -y
npm install react react-dom
npm install --save-dev spacepress esbuild
npx spacepress build
```

The local compiler writes `sp/_generated/client/`. Create `controller.tsx` in `controller-build` beside `sp/`. The browser uses the same hostname as the app and needs no API key. The button waits for the server to accept a change. If a request fails, check the last saved slide before clicking again.

```tsx controller.tsx
import * as React from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "./sp/_generated/client";
import { createHooks } from "./sp/_generated/client/react";

const client = createClient({ url: window.location.origin + "/wp-json" });
const { useQuery, useMutation } = createHooks(React);
const screen = client.screens.list({ where: { room: "studio" }, limit: 1 });

function Controller() {
  const current = useQuery(screen);
  const next = useMutation(() => client.actions.advance({}));
  if (current.error) return <p role="alert">Cannot load the slide.</p>;
  if (current.loading) return <p>Loading…</p>;
  return (
    <main>
      <p>Slide {current.data?.[0]?.frame ?? 1}</p>
      <button disabled={next.pending}
        onClick={() => next.mutate().catch(() => undefined)}>
        Next slide
      </button>
      {next.error && <p role="alert">Check the screen before trying again.</p>}
    </main>
  );
}

createRoot(document.getElementById("controller")!).render(<Controller />);
```

Bundle the controller and return to the original project.

```bash
npx esbuild controller.tsx --bundle --minify --outfile=../photo-review/public/controller.js
cd ../photo-review
```

Create the HTML file beside `controller.js` in `public/`. Spacefast serves both files at the root of the site.

```html public/controller.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Photo review controller</title>
<div id="controller"></div>
<script defer src="/controller.js"></script>
</html>
```

## Test one version on both screens

1. In `photo-review`, run `sf check` and `sf publish --target preview --dry-run --json`. Look for `controller.html` and `controller.js` in `data.files.entries`.
2. Run `sf publish --target preview`. Use the new version URL for both screens. Each preview has a separate database.
3. Open `/frame` on the projector and `/controller.html` on the laptop. Both should show **Slide 1**. On the laptop, select **Next slide**. Check for **Slide 2** on both. Reload to check that the value persists.
4. In the laptop browser's developer tools, block requests matching `*/advance/run`. Click the button. Expect the error message and the previous slide number.
5. Remove the block and try again. Check both screens before resuming the review.

After changing a table or action, regenerate the client from the updated source and rebuild the controller before publishing.
