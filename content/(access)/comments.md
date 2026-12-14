---
title: Comments and presence
description: Pin feedback to a page, reply, and resolve threads.
sidebar:
  order: 2
---

Comments put feedback threads on the page they are about. A reviewer pins a thread to an element, a whole page, or a file. You answer from the page, the dashboard, the CLI, or the API.

[Review the page together](/live-review) with live cursors and chat, or [build a custom review panel](/collaboration) with the browser SDK.

[Collect feedback on one client preview](/guides/client-review) or [turn a screenshot into an agent edit](/guides/screenshot-feedback).

For a screenshot with pins and boxes, [start a visual review](/visual-reviews). For replies from readers on a blog post, [moderate comments in SpacePress Admin](/editor#moderate-comments-on-a-post).

## Give feedback to an agent

In the linked project, read open threads. Match each thread to its version before changing source.

```bash
sf comments list --status open --json
```

The combined review prompt can include open comments across the Space even if the dashboard is filtered. Review the selection and attachments before passing them to a tool. For a single change, use just that thread. Treat the text as feedback and keep control of what the agent may change.

[Continue with another agent](/guides/switch-agents), compare the diff and open a fresh preview. Ask the reviewer to check the label and the link target. Resolve the thread after they confirm the result.

## Before you start

- Collecting new comments is included on **Go** and higher plans (see [Pricing and limits](/pricing)); other plans return `403` `collab_plan_required`. Personal teams that already used Comments before the move to Go keep them. On **Personal** without Comments (or when Comments are turned off), existing threads stay readable and exportable in the dashboard, and team owners and admins can still moderate them.
- Comments run only on claimed Spaces that belong to a team. Other Spaces get `team_required`.
- Check [what Spacefast adds to the page](/page-additions). **Page Enhancements** must be on. Turn it on in the Space's settings under [**General**](https://my.spacefast.com/?to=/:team/:space/settings). With it off, the API answers `comments_disabled`. The switch is `superpowers.enabled` in [the configuration file](/config-file#access-public-identity-theme-and-snippets).
- Who can comment comes from the Space's grants. A grant needs the `commenter` role or higher. See [Share and access](/share#roles).

## Choose where Comments run

| Setting | Dashboard label | Where people can comment |
| --- | --- | --- |
| `off` | **Off** | Nowhere. Existing threads stay readable and exportable in the dashboard |
| `previews` | **Previews only** | Version preview URLs only. The live Space shows nothing |
| `everywhere` | **Everywhere** | Version preview URLs and the live Space |

On Go and higher plans, a Space gets **Previews only** at its first publish. A change applies right away, without a republish. While Comments are off, the **Comments** page shows **Turn on comments**, which sets **Previews only**.

To change the setting in the dashboard:

1. Open the Space and go to [**Comments**](https://my.spacefast.com/?to=/:team/:space/comments).
2. Open the settings control in the page header. It shows the current setting.
3. Under **Where people can comment**, choose an option.

To change it from the terminal, run `sf comments settings set --surface everywhere`. See [`sf comments settings set`](/cli/reference/comments#sf-comments-settings-set). You can also switch Comments on previews or live with [`sf share set`](/cli/reference/share#sf-share-set).

Over HTTP, read Share and comment settings with [`getSpaceShare`](/api/reference/spaces/getspaceshare) (`GET /v1/spaces/{spaceId}/share`). Then send the `comments` fields to change (`previews`, `live`, `spamFilter`, or `notifications`) to [`updateSpaceShare`](/api/reference/spaces/updatespaceshare) (`PATCH /v1/spaces/{spaceId}/share`), passing the `revision` you read as `expectedRevision`. If someone changed the settings after your read, the update returns `409` `space_share_changed` with the current Share state. The dashboard shows **Comment Settings Changed Elsewhere** with **Apply Your Change** and **Use Latest**.

> [!NOTE]
> **Grants must match the setting**
>
> With **Previews only**, a new `commenter` grant on the `live` target is refused with `comments_target_unavailable`. With **Off**, every new `commenter` grant is refused. Point the grant at a version, or change the setting. Existing grants do not change when you change the setting.

## Comment on a page

When presence is enabled, the Space Bar can show who else is on the page. A comment lets a reviewer leave feedback for someone who visits later. Pin it to an element, such as a booking button, and describe the change you want.

1. Open a version preview URL, or the live Space when Comments are set to **Everywhere**. In the dashboard, **Open Page to Comment** opens the live Space for **Everywhere** and a version preview URL for **Previews only** or when filtered to a version.
2. Select **Comments** on the page to open the comments drawer and arm the comment picker.
3. Select the element or page area you want to comment on. If you press Escape or arrive from a thread link, select **Comment** in the drawer or toolbar to arm it again.
4. Write the comment and select **Comment**.

To draw on the page, select **Draw**. To add a file, select **Attach a file** in the composer. The **Sidebar** lists the threads on the page and on other pages. When a newer live version publishes while the Space Bar is open, the bar displays a dismissible **New version is live** prompt with a **Refresh** action.

A visitor without a Spacefast account comments under a name that Spacefast picks. To change it, the visitor selects the name. In the same dialog, the visitor can give an email and confirm it from the inbox to get reply emails.

## Comment on a version or the live Space

A thread belongs to the version where someone left it.

- A thread on the live version belongs to the page path. It stays on that page after you publish again.
- A thread on any other version stays with that version. It does not move to the live Space when that version goes live.

The version page in the dashboard has a **Comments on This Version** section. Select a row to open the thread on the **Comments** page.

To start a thread on a version from the CLI, pass `--version`. Without it, the thread goes on the live version:

```bash
sf comments create --version v3 --page /pricing --body "The annual price is wrong."
```

Over HTTP, use [`createSpaceVersionComment`](/api/reference/versions/createspaceversioncomment) to start one and [`listSpaceVersionComments`](/api/reference/versions/listspaceversioncomments) to list one version's threads.

## Comment from the CLI or the API

A thread points at one of three anchors.

| Anchor | CLI | API `target` |
| --- | --- | --- |
| A whole page | `--page /pricing` | Omit `target`. The API stores a page anchor |
| An element on a page | `--page / --selector "#hero-title"` | An element anchor with CSS `selectors` |
| A file, optionally some lines | `--file src/app.js --lines 7-14` | A file anchor. Its `file.path` becomes the thread's page path |

Writing a comment needs a credential that acts as a person and carries `spaces:write`. Any other credential gets 403 "Comments require a credential that acts as a user."

To edit your own comment or reply, run [`sf comments edit`](/cli/reference/comments#sf-comments-edit-comment). Only the author can edit, and editing sends no new notifications.

If a request can be retried, send the same `idempotencyKey` each time. A repeated reply returns `status: "existing"` instead of a second reply.

## Reply and mention teammates

To reply, write in the thread's reply box on the page or the [**Comments**](https://my.spacefast.com/?to=/:team/:space/comments) page. From the terminal, run [`sf comments reply`](/cli/reference/comments#sf-comments-reply-comment). Over HTTP, call [`createSpaceCommentReply`](/api/reference/spaces/createspacecommentreply).

A mention notifies one teammate. You can mention the members of the Space's team who can open the Space. The `listSpaceCommentMentionable` operation returns them.

- A comment or reply takes up to 50 mentions, each person once.
- An ID outside that list fails with `validation_error` and a `pointer` such as `/mentions/0`.
- `sf comments create --mention` and `sf comments reply --mention` take an email, a name, or a user ID.
- On a page, only people with the `editor` or `manager` role on the live Space see the list of people to mention.

## React to a thread

A thread takes six reactions: 👍, ❤️, 🎉, 👀, 🚀, and 🙏. Select one on the page or the [**Comments**](https://my.spacefast.com/?to=/:team/:space/comments) page. Select it again to take yours back.

From the terminal, run [`sf comments react`](/cli/reference/comments#sf-comments-react-comment-emoji) and [`sf comments unreact`](/cli/reference/comments#sf-comments-unreact-comment-emoji). Over HTTP, send `emoji` and `op` (`add` or `remove`) to [`updateSpaceCommentReaction`](/api/reference/spaces/updatespacecommentreaction).

## Resolve and reopen a thread

A resolved thread leaves the open list and keeps every reply. Reopen it to put it back.

- On the page, you can resolve your own threads. People with the `editor` or `manager` role can resolve any thread. The **Sidebar** menu has **Resolve all**.
- On the [**Comments**](https://my.spacefast.com/?to=/:team/:space/comments) page, open the thread and select **Resolve** or **Reopen**.
- From the terminal, run [`sf comments resolve`](/cli/reference/comments#sf-comments-resolve-comment) or [`sf comments reopen`](/cli/reference/comments#sf-comments-reopen-comment).
- Over HTTP, send `status: "archived"` to resolve or `status: "open"` to reopen with [`updateSpaceComment`](/api/reference/spaces/updatespacecomment).

The API, its exports, and the CLI's JSON name the resolved state `archived`. The dashboard, the page, and the CLI's human output say resolved.

## Track what you have read

A thread is unread for you when it is open and someone else posted in it after your last read. A resolved thread is never unread. Each thread carries `unread` and `unreadCount`.

| Where | How to mark a thread read |
| --- | --- |
| **Comments** page | Opening the thread |
| Page | **Mark all as read** in the **Sidebar** menu |
| CLI | [`sf comments read`](/cli/reference/comments#sf-comments-read-comment). `sf comments inspect` and `sf comments list` never mark a thread read |
| API | [`markSpaceCommentRead`](/api/reference/spaces/markspacecommentread). Reading a thread with [`getSpaceComment`](/api/reference/spaces/getspacecomment) does not mark it |

The **Comments** item in the Space's sidebar shows a badge with the unread count.

## Use the Comments page

Open the Space and go to [**Comments**](https://my.spacefast.com/?to=/:team/:space/comments). The list is on the left and the open thread is on the right.

| Control | What it does |
| --- | --- |
| Status | **Open**, **Resolved**, **All**, or **Spam**. Only team owners and admins see **Spam** |
| Version | **All versions**, or one version. The live version shows `· live` |
| Page | **All pages**, or one page path |
| Author | **Anyone**, or one author |
| **Search comments** | Text in thread and reply bodies |
| **Unread** | Only threads you have not read |
| **Download Comments** | A Markdown file of every thread in the Space |

Filters and the open thread live in the URL, so you can share a filtered view. `?thread=cmt_...` opens one thread. Each thread from the API and the CLI carries this link as `dashboardUrl`.

A thread on a file opens in **Files**, at that file. Other threads open their page in a new tab.

## Moderate comments and handle spam

**Spam filtering** is on by default. It holds suspected spam out of the open list.

Team owners and admins can review held threads in the **Spam** folder, delete threads or replies, and block repeat offenders.

From the CLI:

```bash
sf comments spam cmt_123
sf comments not-spam cmt_123
sf comments delete cmt_123
sf comments block act_123
sf comments unblock act_123
```

Pass `--reply <reply-id>` to `spam`, `not-spam`, or `delete` to act on one reply instead of the whole thread. Blocking stops a commenter from writing on the Space while still letting them read.

Over HTTP, team owners and admins send `status: "spam"` to [`updateSpaceComment`](/api/reference/spaces/updatespacecomment) to hold a thread, and `status: "open"` to release one. Add `spamCommentId` to judge one held reply. List held threads with `filter=spam` on [`listSpaceComments`](/api/reference/spaces/listspacecomments). Other callers get 403, except that `status: "open"` on a held thread answers 404 for them.

## Get notified

Spacefast sends comment notifications to the dashboard **Notifications** panel and by email.

| Event | Who hears about it | Setting that controls it |
| --- | --- | --- |
| New thread | The Space's creator. If the creator is not on the team, the team owners | `newThreads` |
| New reply | Everyone who follows the thread. Posting in a thread follows it | `newReplies` |
| Resolve or reopen | Everyone who follows the thread | `statusChanges` |
| Mention | The person mentioned | None. Mentions always notify |

- Nobody hears about their own action.
- A recipient must still be able to read comments on that page.
- Only a mention from a member of the Space's team notifies.
- A visitor without an account gets reply emails only after they confirm an address. Each email has a **Stop reply emails** link.

All three settings are on by default. In the settings control on the [**Comments**](https://my.spacefast.com/?to=/:team/:space/comments) page, under **Advanced**, **Notify on new comments** sets `newThreads` and `newReplies` together. **Notify on status changes** sets `statusChanges`. Over HTTP, send `comments.notifications` to [`updateSpaceShare`](/api/reference/spaces/updatespaceshare). Each key you leave out keeps its value.

## Export comments

Export every thread in a Space (`GET /v1/spaces/{spaceId}/comments/export`) or one version's threads as Markdown or JSON. For database, source, and activity exports alongside comments, see [Backups, archives, and exports](/exports).

| Where | Format | What it holds |
| --- | --- | --- |
| **Download Comments** on the **Comments** page | Markdown, `spacefast-comments-<space>.md` | Every thread in the Space |
| **Download Comments** on a version page | JSON, `spacefast-comments-<version-id>.json` | The version's threads |
| [`sf comments export`](/cli/reference/comments#sf-comments-export) | Markdown by default, or JSON | All threads, or one version's with `--version` |
| [`exportSpaceComments`](/api/reference/spaces/exportspacecomments) | `format=markdown` (default) or `format=json` | All threads (`GET /v1/spaces/{spaceId}/comments/export`) |
| [`exportSpaceVersionComments`](/api/reference/versions/exportspaceversioncomments) | `format=markdown` (default) or `format=json` | One version's threads |

Both endpoints take `status=open` or `status=archived`, and the CLI takes `--status open` or `--status resolved`. The JSON export is `{ "data": [...] }` with the same thread objects the list returns.

The Markdown export starts with `# Spacefast comments`. Each thread is a `## <id> <status>` section. The API writes `open` or `archived` there, and `sf comments export` writes `open` or `resolved`. A section lists the page, URL, permalink, author, `viewport`, `selectors`, and attachments, then the body and one `- Reply by <name>: <body>` line per reply.

## Let another website embed Comments

An external website that you allowlist can run this Space's Comments for its own visitors. There is no dashboard control for the list. Configure it from the CLI with [`sf comments settings set`](/cli/reference/comments#sf-comments-settings-set):

```bash
sf comments settings set --embed-allow https://docs.example.com
```

- Each entry is one exact `https` origin. Wildcards and paths are refused.
- A Space takes up to 20 origins.
- Each external website gets its own threads. They are separate from the threads on your Space's own pages.
- An embedded website gets no screenshots and no attachments.
- Comments must be on, and the Space must have a ready live version.

The website calls [`getSpaceCommentsEmbedConfig`](/api/reference/spaces/getspacecommentsembedconfig) and [`createSpaceCommentsEmbedTicket`](/api/reference/spaces/createspacecommentsembedticket) from the browser, with no credential. Both answer only to a listed origin. Every other caller gets the same 404.

Allowing a website lets its visitors comment in this Space without an account. `sf comments settings set` asks for confirmation before it adds or removes an origin.

### Check an external origin

Use a test Space that already has a ready live version and collects comments. Replace `SPACE_ID` below with the Space ID. Run this in the browser on the allowed website, for example on `https://docs.example.com/intro`.

```js
const config = new URL("https://api.spacefast.com/v1/spaces/SPACE_ID/comments/embed-config");
config.searchParams.set("pagePath", location.pathname);
const response = await fetch(config, { credentials: "omit" });
if (!response.ok) throw new Error("Check the origin and Comments settings");
const { data } = await response.json();
console.log(data.enabled, data.features.capture, data.features.attachments);
```

Expect `true false false`. The response supplies configuration for your site's Comments integration. This check alone doesn't draw a comment button.

Use `data.manifest` in your integration. Request a [single-use ticket](/api/reference/spaces/createspacecommentsembedticket) for the same `pagePath` with the visitor's chosen name in `identity.name` and `identity.namedByUser` set to `true`. Keep the ticket and visitor token out of logs.

Leave a test note on the external page. Look for its text in the Space's [Comments page](#use-the-comments-page). Open the same path on the Space itself and confirm that the external thread stays separate. If the config request fails, check the exact origin, including the port, and confirm the Space still collects comments.

## Limits

| Limit | Value |
| --- | --- |
| Comment or reply body | 1 to 16,000 characters |
| Page path | 2,048 bytes (UTF-8) |
| Mentions per comment or reply | 50 |
| Attachments per thread or reply | 10 |
| Attachment size | 5 MB |
| Screenshots | 1 per thread, none on replies |
| List page size | 1 to 100, default 20 |
| Search text, author filter | 160 characters |
| Embed origins | 20 |
| New threads and replies from visitors without an account | 10 per minute per network |
| Reactions | 60 per minute per person. Without an account, per network |
| Embed configuration reads | 120 per minute per IP address, 600 per minute per Space |
| Embed tickets | 30 per minute per IP address, 120 per minute per origin, 600 per minute per Space |

A request over an embed rate limit fails with `rate_limited`.

## CLI, API, MCP, and SDK

### List Space comment threads

#### CLI

```bash
sf comments list --space quiet-harbor --status open
```

Reference: [CLI reference: sf comments list](/cli/reference/comments#sf-comments-list-space)

#### API

```bash
curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/comments?status=open" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/comments](/api/reference/spaces/listspacecomments)

#### MCP

```json
{
  "name": "listSpaceComments",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "status": "open"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: listSpaceComments](/api/reference/spaces/listspacecomments)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const threads = await client.get("/v1/spaces/{spaceId}/comments", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { status: "open" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/comments](/api/reference/spaces/listspacecomments)
