---
title: Build a real-time collaboration interface
description: Show who’s reviewing a page, subscribe to changes and switch rooms when your app navigates.
sidebar:
  label: Collaboration SDK
  order: 4
---

A design team wants the names of everyone reviewing a proof beside the image. Put a small presence list there and let Spacefast handle who can join the page.

If the [Space Bar’s live review tools](/live-review) already fit your project, keep the default controls. Choose a custom interface when your app needs to render its own controls. You’ll be responsible for showing any pins, replies, cursors and errors your reviewers need.

## Choose a client

| Where you’re working | What to use |
| --- | --- |
| A browser on the Space | `space.collaboration` from the page client. It uses the visitor’s [Spacefast Share](/share) access. |
| A script or server that lists, replies to or exports threads | [Comments API, CLI or MCP](/comments#cli-api-mcp-and-sdk). Keep API keys off the page. |
| A page on a different website | [Embed Comments](/comments#let-another-website-embed-comments) with an allowed origin. |
| A team editing the same draft | [Collaborative editing in WordPress](/wordpress). |

The collaboration store tracks review activity. Keep your app’s own records, such as a final approval or a booking, in the [Database](/database). A reviewer’s name in a room doesn’t grant them an [App user](/users) role.

## Set up a test Space

Use a dedicated, claimed Space with [Page Enhancements and Comments enabled for previews](/comments#before-you-start). Check [who can open and comment on the version](/guides/client-review). You need permission to update Space settings.

**This changes the review interface for the whole Space**, including live pages where Comments run. Use the Space’s saved `config.collab.ui` setting. The CLI can warn that it ignores `collab` in a project file. Publishing a preview alone won’t select your custom controls.

With the [Spacefast CLI](/cli) and `jq`, replace `spc_EXAMPLE` with the test Space ID. [Read the Space](/api/reference/spaces/getspace) first and confirm the ID, name and current mode.

```bash
SPACE_ID=spc_EXAMPLE
sf api GET "/v1/spaces/$SPACE_ID" |
  jq '.data | {id, title, mode: (.config.collab.ui // "default")}'
```

If it already says `custom`, skip the update. Otherwise use [updateSpace](/api/reference/spaces/updatespace) to switch from `default` to `custom`. The API replaces the saved config, so carry over the other settings. The digest prevents overwriting a change made since you read them.

```bash
mode=custom
sf api GET "/v1/spaces/$SPACE_ID" |
  jq -e --arg mode "$mode" '
    .data | select(has("config") and .settingsDigest)
    | {baseSettingsDigest: .settingsDigest,
       config: ((.config // {}) | .collab.ui = $mode)}
  ' |
  sf api PATCH "/v1/spaces/$SPACE_ID" --input - |
  jq '.data | {id, mode: .config.collab.ui}'
```

Confirm the response shows `custom`. If you get `publish_base_changed`, check the new settings before trying again. To restore the built-in controls after the test, run the update again with `mode=default`. Neither mode grants access or turns Comments on.

## Show who’s here without a build step

Add this page to the project as `review.html`. The Space serves the browser module from the same origin.

```html review.html
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <title>Proof review</title>
  <h1>Review the cover</h1>
  <p id="reviewers" role="status">Connecting…</p>
  <script type="module">
    import { space } from "/__spacefast/client.js";

    const output = document.querySelector("#reviewers");

    try {
      const { store } = await space.collaboration.connect();

      function render() {
        const { connection, roster } = store.getState();
        if (connection !== "connected") {
          output.textContent = "Review room — " + connection;
          return;
        }

        const others = [...roster.values()].filter(person => !person.is_self);
        output.textContent = others.length
          ? "Also here — " + others.map(person => person.name).join(", ")
          : "You’re the only reviewer here.";
      }

      render();
      store.subscribe(state => state.connection, render);
      store.subscribe(state => state.roster, render);
    } catch {
      output.textContent = "Review unavailable. Check this preview’s settings and access.";
    }
  </script>
</html>
```

A successful `connect()` gives you the store while the room can still be connecting. Read the first snapshot with `getState()`. Each `subscribe(selector, callback)` runs the callback when its selected value changes. Rendering with `textContent` keeps a guest’s name plain text.

## Test with another person

Run `sf check` in the project root, then `sf publish --space "$SPACE_ID" --target preview` to the test Space you checked above.

1. Open `/review.html` on the ready preview. Use the resulting URL if a clean-URL rule redirects you.
2. Give a second reviewer [commenter access to that version](/guides/client-review#send-the-review-link). Have them open the same path under their own identity. Each browser should show the other reviewer’s name.
3. Close the second page. Once the session leaves the roster, the first page should show only you. Try going offline and reconnecting to check the status message.

A roster contains live sessions. Use it to display who’s here, never to measure unique visitors or decide permissions.

## Use a bundled app

For a project with a build step, install the browser client. Use one of these imports in place of the browser URL.

```bash
npm install @spacefast/client
```

```ts
import { space } from "@spacefast/client";
```

If you already [generate a client for Connectors](/connectors), import `space` from `./spacefast.generated` instead. Use one client instance for the page. Call `connect()` in the browser after the page mounts. Repeated calls on the same client share the connection.

### Switch pages and accounts

A room follows the page path. On a given version, `/proofs/cover?zoom=2` and `/proofs/cover#notes` share a room. To separate two proofs, use different paths. See [how draft and live threads differ](/comments#comment-on-a-version-or-the-live-space).

The HTML example keeps its subscriptions for the life of the document. For a router that replaces a view without loading a new document, give one owner responsibility for the connection.

1. Keep the unsubscribe function returned by each `store.subscribe`. Call them when leaving the view.
2. On a pathname change, call `space.collaboration.disconnect()`. After the router updates the address, call `connect()` again and subscribe to the new store. Ignore a late result if the view has already unmounted. A client configured with `collaboration.pagePath` uses that path instead of the current one.
3. A change of Spacefast account disconnects the old room. Clear the old names and threads, then reconnect after the new session is ready.
4. Call `space.destroy()` when retiring the entire client. It also releases the client’s other subscriptions and cached connector answers.

### Show connection status in React

Pass the connected room to a child component. React unsubscribes when the child unmounts or gets a different store. The page that owns the connection handles navigation and disconnection.

```tsx
import { useSyncExternalStore } from "react";
import type { Collaboration } from "@spacefast/client";

export function RoomStatus({ room }: { room: Collaboration }) {
  const { store } = room;
  const status = useSyncExternalStore(
    notify => store.subscribe(state => state.connection, notify),
    () => store.getState().connection,
    () => "idle",
  );
  return <span role="status">{status}</span>;
}
```

## Troubleshoot a connection

| What you see | What to check |
| --- | --- |
| The Space Bar owns collaboration | Check the Space’s saved `config.collab.ui`, wait for the settings change to finish and reload the page. |
| Collaboration has no room to join | Check [page additions](/page-additions) and [where Comments run](/comments#choose-where-comments-run). Open the published preview on its own origin. |
| Your session changed | Discard the pending result. Reconnect for the current page and account. |
| Connected, but unable to post | Check the room’s capabilities and the reviewer’s grant. Being present doesn’t imply permission to comment. |
| Old names after navigation | Check for a retained subscription, an explicit `pagePath` or a second client. Disconnect before switching rooms. |

Next, [render a thread, reply and handle live updates](/collaboration-store).
