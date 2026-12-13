---
title: Build a live review panel
description: Show who is on a page, point to a button, and save feedback with the collaboration store.
sidebar:
  label: Collaboration store
  order: 5
---

Two reviewers are testing a workshop booking page. They can point at the same button while they talk, then leave a comment for the person who will change it.

Start with [a custom collaboration UI](/collaboration). The TypeScript examples below share one module and take the connection returned by `await space.collaboration.connect()` as `room`. For the built-in controls, see [Live review](/live-review).

## Show who is here

Pass a text container and a submit button to `bindPanel`. Read the initial state yourself. `store.subscribe(selector, callback)` calls the callback when the selected value changes. Keep the unsubscribe function for when the panel closes.

```ts
import type { Collaboration } from "@spacefast/client";

function bindPanel(room: Collaboration, summary: HTMLElement, send: HTMLButtonElement) {
  const { store } = room;
  const render = () => {
    const state = store.getState();
    const online = state.connection === "connected";
    send.disabled = !online || !state.session?.capabilities.comments_create;
    const peers = [...state.roster.values()].filter(person => !person.is_self);
    const names = peers.map(person => person.name).join(", ");
    const open = [...state.threads.values()].filter(thread => thread.status === "open");
    summary.textContent = online
      ? `${names || "No other reviewers here"} · ${open.length} open threads`
      : state.connection;
  };
  render();
  return store.subscribe(
    s => [s.connection, s.session, s.roster, s.threads],
    render,
  );
}
```

`roster` is keyed by session ID. One person can have several tabs open. Use `actor_id` to group sessions by reviewer, and `session_id` to match a pointer to a tab. Treat names, messages and thread bodies as plain text.

The server checks each write. Check [Comments access](/comments#before-you-start) if a reviewer can see the page but cannot post. Read `comments_moderate` and `drawing_create` separately from `comments_create` before offering moderation or drawing tools.

## Point to the booking button

With a custom UI, your code sends and draws pointers. Give the button the same stable ID on both pages, for example `<button id="book">Book</button>`. Call this function on an explicit **Point here** click. The coordinates are fractions of the button's width and height, so the center works on different screen sizes.

```ts
async function pointToBooking(room: Collaboration) {
  await room.sendEphemeral("cursor:update", {
    el: "#book:button",
    point: { x: 0.5, y: 0.5 },
  });
  await room.sendEphemeral("cursor:chat", { text: "Can we show the price here?" });
}
```

On the other page, subscribe to `s => s.cursors`. For each cursor whose `target.el` is `"#book:button"`, look up the known button. Skip it if it's missing. Place a fixed marker at `rect.left + target.x * rect.width` and `rect.top + target.y * rect.height`, using the button's current `getBoundingClientRect()`. Recalculate on scroll and resize.

Send the pointer first so the chat line has a place to appear. Anonymous visitors need comment access to chat. Show `cursor.chat` only briefly, using `cursor.chat_at` (milliseconds since the epoch) to expire it. Send `"cursor:chat"` with `{ text: "" }` to clear the message and `"cursor:update"` with `{ gone: true }` to remove the pointer.

Remove the marker when the session disappears from `cursors`. Send updates sparingly. Catch rejections from `pointToBooking` and discard the update if the connection drops or the room refuses chat. These messages have no history.

Follow is a separate control. The custom store in `@spacefast/client` 0.17.0 has no `followActor` action. A pointer update alone never changes another reviewer's page.

## Leave a page comment

Call `postComment` from your submit handler. The anchor uses the page and version that the room joined. The room's source URL omits query parameters and fragments.

```ts
async function postComment(room: Collaboration, text: string) {
  const { store, manifest } = room;
  const state = store.getState();
  if (state.connection !== "connected" || !state.session?.capabilities.comments_create) {
    throw new Error("You cannot comment here right now.");
  }
  if (!text.trim()) throw new Error("Enter a comment.");
  return store.actions.createThread({
    v: 2,
    resolver_version: 2,
    type: "page",
    source: {
      space_id: manifest.space.id,
      version_id: manifest.artifact.id,
      canonical_path: manifest.pagePath,
      url: manifest.sourceUrl,
    },
  }, text.trim());
}
```

Disable repeat submissions while the request is pending. On success, use the returned thread ID to select the thread when it appears in `store.getState().threads`. If the request fails, keep the text and show a retry option. After a lost connection, check the thread list before submitting again.

## Read and reply to a thread

Read `thread.body` for the opening comment. `thread.comments` can contain only the latest replies. When someone opens a thread, call `await room.store.actions.loadReplies(thread.id, room)`. If it returns `false`, keep the visible replies and offer to retry. Otherwise read the thread again from the store. Call `room.store.actions.markRead(thread.id)` when the reviewer has seen it.

For a text reply, call `writeDraft` on input and `submitReply` on submit. Copy the map when updating it so subscribers see the change. Drafts belong to the current store and disappear when you discard the connection.

```ts
function writeDraft(room: Collaboration, threadId: string, body: string) {
  room.store.setState(({ drafts }) => {
    const replies = new Map(drafts.replies);
    const attachments = replies.get(threadId)?.attachments ?? [];
    if (body || attachments.length) replies.set(threadId, { body, attachments });
    else replies.delete(threadId);
    return { drafts: { ...drafts, replies } };
  });
}

async function submitReply(room: Collaboration, threadId: string) {
  const state = room.store.getState();
  const draft = state.drafts.replies.get(threadId);
  if (!draft?.body.trim()) return;
  if (state.connection !== "connected" || !state.session?.capabilities.comments_create) {
    throw new Error("You cannot reply here right now.");
  }
  if (draft.attachments.some(file => file.status !== "done")) {
    throw new Error("Wait for uploads or remove failed attachments.");
  }
  await room.store.actions.reply(threadId, draft.body, []);
}
```

The empty array means no mentions. After a successful reply, the store clears the submitted draft and keeps any newer edits. On failure, show an error and let the reviewer edit the draft. Render from `drafts.replies.get(threadId)?.body` so a late response cannot erase newer text.

## Add thread controls

| Task | Call on `room.store.actions` | Read back |
| --- | --- | --- |
| Attach files to a reply | `addDraftAttachments({ kind: "reply", threadId }, files)` with a `File[]` | Each attachment in the reply draft has a `pending`, `done` or `failed` status. |
| Remove a staged file | `removeDraftAttachment({ kind: "reply", threadId }, file.localId)` | The draft keeps its other files. |
| [Toggle a reaction](/comments#react-to-a-thread) | `react(threadId, "👍")` | `thread.reactions` holds the counts and participants. |
| [Resolve or reopen](/comments#resolve-and-reopen-a-thread) | `archive(threadId)` or `unarchive(threadId)` | `thread.status` becomes `"archived"` or `"open"`. |

These controls return immediately. Render errors from `state.ui.toasts` and keep watching the thread. A refused change can revert an optimistic update.

## Check it with two reviewers

Open the same preview path in two browser profiles with comment access. Point at the button in one and check its position in the other. Post a comment, reply in the second profile and reload. The thread and reply should still be there. The pointer and chat line should leave no record in the thread. Repeat with a viewer who has read-only access and check that the submit button stays disabled.
