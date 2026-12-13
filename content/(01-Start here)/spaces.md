---
title: How a Space works
description: Keep one project across edits, releases and handoffs.
sidebar:
  order: 3
---

A **Space** is the project you share and update. It keeps your addresses, access rules, versions and services together. You can publish a workshop schedule, add an editor and start taking bookings without moving the site.

A **version** is one published result. The main address points to the version currently marked **Live**. If you [switch agents](/guides/switch-agents), give the next one the Space and version to work on. [Check which source is available](/source) before editing a published folder.

For the example Space, the main address is [example.space.fast](https://example.space.fast/). A reviewer can open a fixed version URL while the main address continues serving the previous release. A branch URL follows updates on that branch. [See how addresses work](/urls).

## What changes together?

Suppose the school changes the booking form while students keep making reservations. Here is what happens when you promote a preview.

| Part of the Space | During review | After promotion |
| --- | --- | --- |
| Source | The edited form is in the reviewed commit. | The same commit supplies the release. |
| Version | The main address serves `v1`. A reviewer tests `v2`. | The main address serves `v2`. |
| Records | Live bookings stay in MySQL. Test bookings go to the preview database. | The new form uses live bookings. Test bookings stay separate. |

[Check the version and audience](/guides/preview-data) before testing a write. A fixed version URL can serve live data after promotion.

## Check the effect of a change

| Change | What to check |
| --- | --- |
| Edit a source file | Check the diff. A commit can trigger an automatic build if Git publishing is enabled. |
| Publish a preview | Review the new version at its own address. The main address stays where it was. |
| Publish a workshop | Check the public schedule. An editor can change a record independently of a code release. |
| Change who can see a page | Check the exact hostname, path and version as the intended visitor. |
| Promote a version | Check the main address and the app against live data. Preview bookings stay in the preview. |
| Roll back a version | Check the files and routes being served. Live records retain their current values. |

## Who is involved?

**Team members** manage Spaces. **Reviewers** can view or comment within the scope of a share. **App users** sign in to what you built. A student can hold an account without joining the team that runs the school.

An **agent** operates with the access granted to its connection. Giving an agent a URL helps it identify the project. The URL alone grants no editing permission.

## Keep the project when your tools change

For a project with saved source, an authorized agent can inspect pending edits and prepare a change in a [source workspace](/source). Eligible direct uploads can also supply source. A compiled bundle alone may lack the original code.

[Switch agents](/guides/switch-agents) to keep working on the same project. [Remix](/remix) to start an independent project. [Transfer ownership](/space-transfers) when the project itself should move to a client.

[See what you can build](/what-can-you-build) or [choose which parts need server code](/build).

## What a Space is

Each Space has a slug, a managed hostname, an owner, and a pointer to the version visitors see. A publish creates a new immutable version or reports no changes, and the Space controls which version is live.

IDs are `spc_` plus 32 hex characters:

```text
spc_9f2c1ab34d5e4f6789ab01cd23ef4567
```

Anywhere the CLI takes `--space`, you can pass that ID, the slug, the live URL, or a custom domain pointed at it.

## Slug rules

The slug is the name in the dashboard URL and the label in every hostname the Space answers on.

| Rule | Value |
| --- | --- |
| Characters | `a-z`, `0-9`, and `-` |
| Length | 3 to 55 characters |
| Leading or trailing `-` | Rejected |
| `--` anywhere | Rejected |
| All digits | Rejected |

Spacefast trims whitespace, strips diacritics, and lowercases your input. It reshapes nothing else, so `My Space` is rejected and `my-space` passes. A failing slug returns [`slug_invalid`](/errors/slug_invalid) with a sentence naming the rule you hit.

`--` is out because it separates a version or branch label from the Space label in hostnames. See [URLs and hostnames](/urls).

### Reserved slugs

Spacefast reserves slugs used by internet infrastructure (such as `www`, `mail`, and `cdn`), Spacefast platform and dashboard routes (such as `api`, `app`, `dashboard`, and `settings`), and protected brand or trademark names. Requesting a reserved name returns `422` [`slug_reserved`](/errors/slug_reserved) along with a `details.suggestion` you can use as-is.

A rename keeps the old slug reserved for that Space, and only that Space can reclaim it. Another Space requesting it receives [`slug_unavailable`](/errors/slug_unavailable): `422` on create, `409` on rename.

Check availability before creating or renaming a Space with [`getSlugAvailability`](/api/reference/spaces/getslugavailability).

## The default hostname

New Spaces use `https://<label>.space.fast/`. Existing Spaces on `view.fast` keep their domain, including after a publish or slug rename. Adding a custom domain never retires the managed hostname. Version and branch hostnames, the live URL rule, and what a rename does to each are on [URLs and hostnames](/urls).

## Who owns a Space

The owner depends on how the Space was created:

- **A team.** The normal case. Team members reach the Space by their role. Slugs are unique per team rather than globally, so two teams can both own `docs`.
- **A space key.** A Space published without an account is owned by its `sfc_` key until someone claims it. See [Publish without an account](/agents/anonymous-and-claim).
- **An external principal.** A customer in a [Partner API integration](/platforms/partner-api/customers) can own Spaces without a self-serve team.

To move one Space, open [**Space settings → General**](https://my.spacefast.com/?to=/:team/:space/settings) and select **Move Space…**. [Check the transfer conditions](/space-transfers) first. Some moves happen immediately. To give someone control of the whole team, [transfer team ownership](/teams#change-a-role-or-remove-someone).

<a id="access-when-you-create-one"></a>

## Sharing when you create one

A new team-owned Space starts at one of three presets. A Space published without an account has no owning team. Its space key and claim link open it until the claim window ends; see [Publish without an account](/agents/anonymous-and-claim).

| Preset | Who can open the live Space |
| --- | --- |
| `private` | The owning team, plus anyone you add |
| `public` | The owning team, plus anyone on the web |
| `parent_team` | The owning team, plus everyone in its parent team. Needs subteams, which are on Enterprise |

The API still accepts `team` and treats it as `private`.

Set it on the request that creates the Space, with `sf publish --access public` or the `access` field on `createPublish` and [`createSpace`](/api/reference/spaces/createspace). Sending `access` together with a `spaceId` is a validation error, because the field only applies at creation. Omit it and the Space takes the owning team's default for new Spaces.

Everything after that, including people, share links, passwords, and access requests, is on [Spacefast Share](/share).

## Find your Spaces

**CLI**

```bash
sf spaces ls
sf spaces ls --team acme --limit 100
sf spaces inspect --space docs
```

`sf spaces inspect` prints the live runtime state and the current version. `sf status` tells you which Space the current directory is linked to.

**Dashboard**

The [team page](https://my.spacefast.com/?to=/:team) lists every Space you can reach, and **Add space** starts a new one. Open a Space to land on [**Overview**](https://my.spacefast.com/?to=/:team/:space), which carries the live address, the last publish, and a **Roll back to** shortcut.

**API**

```bash
curl https://api.spacefast.com/v1/spaces \
  -H "Authorization: Bearer sfa_xxxxxxxxxxxxxxxxxxxxxxxx"
```

[`listSpaces`](/api/reference/spaces/listspaces) is cursor paginated. [`resolveSpace`](/api/reference/spaces/resolvespace) turns an ID, hostname, URL, or slug into one Space.

---

## Rename a Space

A rename moves the slug and the managed hostname together.

```bash
sf spaces update --space docs --slug developers
```

In the dashboard:

1. Open [**Space settings → General**](https://my.spacefast.com/?to=/:team/:space/settings).
2. Save or discard any other General settings changes.
3. Under **Managed address**, edit **Slug**.
4. Save the slug with the action in that section, not the General settings Save bar.

Over HTTP, `PATCH /v1/spaces/{spaceId}` takes `slug` and refuses it alongside any other field, so send it by itself.

What changes:

- The default hostname moves to the new slug.
- The old hostname keeps a temporary `307` that preserves path and query.
- The old slug stays reserved for this Space.
- Version URLs do not move. They were computed once and stored.

One thing blocks a rename. While `name` is set in your project configuration (`spacefast.config.ts` or `sf.jsonc`), the API refuses to rename the Space, because the next publish would set the old name again. Remove the key or rename it in the file. See [Config file](/config-file).

## Labels, runtime apply, and approval policy

- **Labels**: Group Spaces under your team's shared labels with [`addSpaceLabel`](/api/reference/spaces/addspacelabel) (`PUT /v1/spaces/{spaceId}/labels/{labelId}`) and [`removeSpaceLabel`](/api/reference/spaces/removespacelabel). Create and edit labels at the team level; see [Teams and members](/teams#organize-spaces-with-labels).
- **Apply saved changes**: Push saved Space settings onto the live runtime without running a full publish using [`sf apply`](/cli/reference/apply#sf-apply) (or [`applySpaceRuntimeChanges`](/api/reference/spaces/applyspaceruntimechanges)). Check whether changes are `pending`, `applying`, `live`, or `failed` with [`getSpaceApplyState`](/api/reference/spaces/getspaceapplystate).
- **Approval policy**: Source edits, builds, and deployments follow the Space's unified approval policy (`code_and_deploy`). Read the effective policy with [`getApprovalPolicy`](/api/reference/agent/getapprovalpolicy) or manage Space rules in [Approvals and Emergency Pause](/approvals).

## Show & Tell

Submit a public live Space to the moderated Show & Tell directory with [`submitShowAndTellEntry`](/api/reference/spaces/submitshowandtellentry) (`POST /v1/show-and-tell/submissions`). Submission requires a public live Space and never changes your sharing settings. Browse approved entries with [`listShowAndTellEntries`](/api/reference/spaces/listshowandtellentries), check your review status with [`listMyShowAndTellSubmissions`](/api/reference/spaces/listmyshowandtellsubmissions), and remove a listing at any time with [`withdrawShowAndTellEntry`](/api/reference/spaces/withdrawshowandtellentry) without deleting or privatizing the Space.

## Archive or restore a Space

To stop serving a Space without deleting its versions, source, database, storage, or domains, archive it with `sf spaces archive` and bring it back later with `sf spaces restore`. Archived Spaces do not count toward your team's live Space limit. For full archiving steps and finding inactive Spaces, see [Backups, archives, and exports](/exports).

## Delete a Space

Deleting is a takedown, and it takes effect at once.

```bash
sf spaces rm --space docs
```

In the dashboard it is [**Space settings → General → Delete this space → Delete space**](https://my.spacefast.com/?to=/:team/:space/settings). Over HTTP it is [`deleteSpace`](/api/reference/spaces/deletespace).

| What | What happens |
| --- | --- |
| The live URL | Stops serving immediately |
| Custom domains assigned here | Stop routing and become unassigned |
| The slug and every hostname it held | Stay retired, so nobody picks up your old address |
| Content and versions | Retained behind the takedown, not erased on the spot |
| Undo | Not available to you once a team-owned Space is deleted |

> [!WARNING]
> **There is no undo for a team-owned Space**
>
> Deleting a Space you own is final from your side. Transfer it instead if someone else should keep it.

The one reversible case is a Space you deleted with its space key. [`restoreSpace`](/api/reference/spaces/restorespace) accepts that same key while the key is still valid and brings the Space back. Any other credential, or any other reason the Space went dark, answers `space_not_restorable`.

## Published without an account

A Space created by an anonymous publish expires {{anonymous-ttlSeconds}} after the latest publish that changes files and uses a single `sfc_` key. Claiming it moves it into a team and keeps its hostname. That whole path is on [Publish without an account](/agents/anonymous-and-claim).

## CLI, API, MCP, and SDK

### Create a Space

#### CLI

```bash
sf spaces create --name "Quiet Harbor" --slug quiet-harbor
```

Reference: [CLI reference: sf spaces create](/cli/reference/spaces#sf-spaces-create)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"teamId":"team_example","slug":"quiet-harbor","title":"Quiet Harbor","access":"private"}'
```

Reference: [API reference: POST /v1/spaces](/api/reference/spaces/createspace)

#### MCP

```json
{
  "name": "createSpace",
  "arguments": {
    "body": {
      "teamId": "team_example",
      "slug": "quiet-harbor",
      "title": "Quiet Harbor",
      "access": "private"
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: createSpace](/api/reference/spaces/createspace)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const created = await client.post("/v1/spaces", {
  body: {
    teamId: "team_example",
    slug: "quiet-harbor",
    title: "Quiet Harbor",
    access: "private",
  },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces](/api/reference/spaces/createspace)

## Next steps

Use [`sf spaces`](/cli/reference/spaces#sf-spaces) in the CLI reference to find and manage Spaces from your terminal.
