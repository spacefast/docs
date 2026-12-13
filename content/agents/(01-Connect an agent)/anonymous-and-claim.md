---
title: Publish without an account
description: Publish without signing in and keep your Space.
sidebar:
  order: 6
  label: Publish and claim a Space
---

Keep the space key or claim link from an anonymous publish. Losing the publishing folder is recoverable if you saved either; losing every copy of the key leaves you unable to claim the Space before it expires.

Connect your AI tool to your Spacefast account first (see [Agents](/agents)) to save published Spaces straight to your team with no claim step or expiry timer.

For a complete example, [publish a deck and share the viewer link](/guides/private-deck).

## Publish with no login

Run this from your project root with a built site in `dist/`. Using `--prebuilt` keeps the claim state in the project root when you rebuild `dist/`.

```bash
sf publish ./dist --prebuilt
```

If you are not signed in, [`sf publish`](/cli/reference/publish#sf-publish-dir) publishes anyway (or call [`createPublish`](/api/reference/publishing/createpublish) over HTTP with no credential). The server creates a Space owned only by a secret it returns and prints a live URL you can open immediately.

What comes back is a `claim` block with four fields:

| Field | What it is |
| --- | --- |
| `key` | The space key, `sfc_` plus 22 characters. The only credential for this Space |
| `url` | The live URL with the Space key in `/__/<key>` form. Opening it exchanges the key for a private view session |
| `claimUrl` | The dashboard claim page, with the key in the URL fragment |
| `expiresAt` | When the Space stops serving unless someone claims it |

```text
sfc_xxxxxxxxxxxxxxxxxxxxxx
https://swift-otter-4821.space.fast/__/sfc_xxxxxxxxxxxxxxxxxxxxxx
https://my.spacefast.com/claim#sfc_xxxxxxxxxxxxxxxxxxxxxx
```

Spacefast returns the key once at creation, and once more if you rotate it. The CLI caches it in `.spacefast/state.json` in the directory you published from, which is why `sf publish` from that same folder keeps updating the same Space. Nothing else in Spacefast can tell you the key later.

CLI and MCP receipts include the preview URL, claim link, and message for you to relay. CI masks these links. The separate Space key is never printed on its own.

The key is in the claim link's URL fragment. Browsers don't send fragments to servers, so the key reaches the claim page without appearing in server logs.

From the browser, [drop.fast](https://drop.fast) does the same thing while signed out, labeled **Anonymous drop · No account needed**. Claiming the resulting Space removes the anonymous publishing deadline, lets you find it again and publish updates, and keeps its existing sharing settings unchanged. A Space published while signed in to your account skips claiming.

Before claiming, you can publish updates, manage scoped viewer links, and promote or roll back to a version ID from an earlier receipt. Listing version history, downloading files, and exporting app data return [`space_unclaimed`](/errors/space_unclaimed) until someone claims the Space. Run [`sf spaces claim`](/cli/reference/spaces#sf-spaces-claim) in the publishing directory, sign in, then retry.

## Expiry and recovery window

An unclaimed Space serves for **{{anonymous-ttlSeconds}}** after creation or the latest publish that changes files, capped at {{anonymous-publishAbsoluteCapSeconds}} from creation, then stops. A publish that changes nothing creates no version and leaves the deadline where it was.

It is recoverable after that. The key stays valid for another **{{anonymous-recoveryWindowSeconds}}**, during which you can still claim the Space and bring it back. After that window the Space is gone.

Opening the claim page when less than an hour remains moves the deadline to one hour from that load, up to {{anonymous-claimPageTotalExtensionSeconds}} of extension in total. Repeated publishes cannot push the deadline past {{anonymous-publishAbsoluteCapSeconds}} from creation.

To get a warning before the clock runs out, leave an address. Set `email` on the publish body, or call [`createSpaceClaimReminder`](/api/reference/spaces/createspaceclaimreminder). The reminder goes out about 3 hours before expiry. Spacefast stores the address only until the Space is claimed or expires, then deletes it without writing it to logs.

## Anonymous publish limits

Anonymous publishing has stricter limits than the Personal plan:

| Cap | Value |
| --- | --- |
| Largest single file | 50 MiB |
| Total bytes per version | 100 MiB |
| Files per version | 1,000 |
| Inline publish body | 100 MiB |
| Publishes per IP per hour | 20 |
| Unclaimed Spaces open at once | 10 per client fingerprint |

Exceeding the inline file-count or size ceiling returns [`publish_inline_limit_exceeded`](/errors/publish_inline_limit_exceeded), and exceeding the hourly anonymous publish budget returns [`anonymous_publish_rate_limited`](/errors/anonymous_publish_rate_limited). Hitting the open-Space cap returns `429` [`anonymous_space_limit_reached`](/errors/anonymous_space_limit_reached), counting only Spaces that still exist. Retrying a failed publish within 60 seconds reuses the Space from the first attempt instead of creating a second one.

One more difference: an unclaimed Space accepts every file type, but only *serves* text, images, fonts, JSON, web manifests, JavaScript, PDF, gzip, XML, RSS, and Atom. Other file types, such as archives or executables, upload normally but return `403` until you claim the Space. Full numbers are on [Limits](/limits).

## Claim an anonymous Space

1. **Open the claim link**

    Open the `claimUrl` from your receipt, or run `sf spaces claim` in the directory you published from. The claim page shows the Space and its current serving deadline.

    Before you claim anything you can manage **Private Links** on the claim page, so you can share the Space while you decide. Existing sharing settings stay unchanged after you claim.

2. **Sign in**

    Signed out, choose **Sign In & Claim**. Signed in, choose **Claim This Space**. When the publishing agent is eligible to keep publishing updates, a **Let your agent keep updating it** checkbox appears. Untick it to end that agent's access when you claim.

    The CLI equivalent starts a browser login for you if you are not signed in.

3. **Pick a team**

    Spacefast never picks a team for you, even if you belong to only one. On the claim page, you choose the team when you choose **Claim This Space**. A [`claimSpace`](/api/reference/publishing/claimspace) request without a `teamId` comes back as `team_required` with the choices attached and changes nothing. Repeat the request with your answer, or pass `--team` to the CLI:

    ```bash
    sf spaces claim --space spc_9f2c1ab34d5e4f6789ab01cd23ef4567 --team acme
    ```

4. **Choose who can open it**

    After the claim finishes, the page says **&lt;space&gt; is yours.** and offers **Who Can Open It** with **Private Space** and **Public Space**. You can also create viewer links in [Spacefast Share](/share).

## What changes when you claim

| Thing | Before | After |
| --- | --- | --- |
| Owner | The space key | The team you picked |
| Hostname | The Space's managed hostname | Unchanged |
| Version URLs | Live | Unchanged |
| Expiry | {{anonymous-ttlSeconds}} after the latest publish that changes files | Gone. The Space has no anonymous expiry deadline |
| Served content types | Restricted allowlist | Everything |
| Space key | The only credential | Demoted, see below |
| Explicit people and links | Active | Survive unchanged |

The claim page lists those people and links under **Already Shared With** ("They will keep their access."). Claiming changes ownership, not who already has access.

Two things can block a claim (via [`sf spaces claim`](/cli/reference/spaces#sf-spaces-claim) or [`claimSpace`](/api/reference/publishing/claimspace)). Claiming moves the Space into the team, so it counts against that team's Space limit like any other create; a team at its limit returns [`quota_exceeded`](/errors/quota_exceeded). Spacefast also re-checks the slug against the receiving team's namespace; a collision returns [`slug_unavailable`](/errors/slug_unavailable) and prompts you to pick a new one.

## Keeping your agent publishing

An agent that published the Space for you loses its credential the moment you claim, which would leave it unable to ship the next change. Instead of destroying the space key, claiming demotes it into a one-time voucher.

On the claim page, leave **Let your agent keep updating it** ticked when eligible (or untick it to cut off access and connect the agent from [Agent setup](/setup) later). On the CLI, pass `sf spaces claim --keep-publishing`. Either way the choice is yours, and the server decides whether the Space is eligible.

If you keep access, the agent's next request trades the demoted key for an API key scoped to the Space using [`exchangeSpaceClaim`](/api/reference/publishing/exchangespaceclaim). Spacefast shows that key once. If you turn access off, the old key stops working and you must reconnect the agent through [Agents](/agents).

For what a credential like this can and cannot do, see [what agents are allowed to do](/agents/permissions).

## Rotate the Space key

If the key leaked, replace it with [`sf spaces key rotate`](/cli/reference/spaces#sf-spaces-key-rotate) or [`rotateSpaceKey`](/api/reference/publishing/rotatespacekey):

```bash
sf spaces key rotate --space spc_9f2c1ab34d5e4f6789ab01cd23ef4567
```

You get a fresh `claim` receipt. The old key, its `url`, its claim link, and every view session opened through it stop working immediately. Explicit recipient links you created keep working because those are separate credentials.

## Check Space and claim status

Check live status and the claim deadline with [`sf status`](/cli/reference/status#sf-status):

```bash
sf status --include-claim-url
```

Over HTTP, [`getSpaceClaimStatus`](/api/reference/publishing/getspaceclaimstatus) with the space key as bearer returns the publish status, live URL, current version, and claim state and deadline.

## CLI, API, and SDK

### Claim an anonymous Space

Only the person claiming the Space should open the claim link. MCP returns that link after an anonymous publish. Use the dashboard, CLI, or API to claim it. Keep the Space key out of chat and shared project files.

#### CLI

```bash
sf spaces claim --space quiet-harbor
```

Reference: [CLI reference: sf spaces claim](/cli/reference/spaces#sf-spaces-claim)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/claim \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"key":"sfc_example_space_key","teamId":"team_example"}'
```

Reference: [API reference: POST /v1/claim](/api/reference/publishing/claimspace)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const claimed = await client.post("/v1/claim", {
  body: {
    key: "sfc_example_space_key",
    teamId: "team_example",
  },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/claim](/api/reference/publishing/claimspace)
