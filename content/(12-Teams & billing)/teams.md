---
title: Teams and members
description: Invite members, assign roles, and transfer ownership.
sidebar:
  order: 1
  label: Roles and invitations
---

A team owns its Spaces, domains, API keys, and billing. Your role in that team caps what you can do with them.

## Why work in a team

Personal and Go allow only the owner. Adding another member needs [Pro](/pricing). Members on Pro: Free up to 5, then $15/month each.

- **Publish together.** Members can create Spaces, publish new versions, and roll back. The Space stays with the team when a member leaves.
- **Keep access in one place.** Invite someone to the team to give them access to team-owned work at their role. Remove them to take that access away across the team's Spaces. Set the access each new Space starts with.
- **Separate routine work from administration.** Members can publish, while owners and admins manage invitations, domains, and billing. The [role table](#roles) shows the full boundary.

## What a team is

A team owns work in a self-serve account. Spaces, custom domains, API keys, billing, and members all hang off it. A Space you claim belongs to the team you select, even when you are its only member. [Partner API customers](/platforms/partner-api/customers) use external principals instead.

An Enterprise team can split into [subteams](/subteams), each with its own members and Spaces. A team can also hold [identity connections](/identity-connections), so people from your own sign-in system can open the Spaces you grant them.

A team can also opt into [Labs](/labs) features such as [Team Memories](/team-memories), [Team Skills](/team-skills), and [Design System](/design-system). Saving standards in a Design System does not change any Space until you apply them to its project.

A team has a name and a slug. The slug is the first segment of its dashboard URLs. You can change it in [**Team settings → General**](https://my.spacefast.com/?to=/:team/settings), where a live check tells you whether the new one is free.

| Slug rule | Value |
|---|---|
| Characters | Lowercase letters, digits, and hyphens |
| Length | 3 to 63 characters |
| Leading or trailing hyphen | Not allowed |
| Double hyphen (`--`) | Not allowed, it separates version hostnames |
| All digits | Not allowed |
| Reserved names | Platform, product, and trademark names are refused, as are dashboard route names |

## Roles

Your team role caps what you can do across the dashboard, CLI, API, and any agent acting on your behalf. Actions outside your role return `403` [`forbidden`](/errors/forbidden).

| Action | Owner | Admin | Member |
|---|---|---|---|
| Read the team, its Spaces and versions | Yes | Yes | Yes |
| Create Spaces, publish, rename a Space | Yes | Yes | Yes |
| Archive or restore a Space | Yes | Yes | Yes |
| Promote or roll back a version, download one | Yes | Yes | Yes |
| Start a build | Yes | Yes | Yes |
| Read domains | Yes | Yes | Yes |
| Read billing and usage | Yes | Yes | Yes |
| Delete a Space or a version, export, import | Yes | Yes | No |
| List the team's inactive Spaces | Yes | Yes | No |
| Attach a domain to a Space and verify it | Yes | Yes | Yes |
| Detach or buy domains, change DNS | Yes | Yes | No |
| Team variables and webhooks | Yes | Yes | No |
| [Move a Space to another team](/space-transfers) | Yes | Yes | Only an eligible creator |
| Change billing | Yes | Yes | No |
| Invite, remove, and re-role members | Yes | Yes | No |
| Create API keys and OAuth clients | Yes | Yes | No |
| Delete the team | Yes | Yes | No |
| Grant the owner role | Yes | No | No |
| Transfer team ownership | Yes | No | No |

A credential with the `teams:members.write` scope, such as Agent access, can invite people. Cancelling or resending an invitation and every other membership change need a signed-in person in the dashboard, even for an owner or admin. See [credential limits](/api-keys#what-an-agent-grant-cannot-do).

Admins can assign the `admin` and `member` roles, while only owners can grant the `owner` role or transfer team ownership.

## Invite someone

Your team needs [Pro](/pricing) to add another member. Personal and Go include one editor, the owner.

1. **Open Members**

    Open the team's [**Members**](https://my.spacefast.com/?to=/:team/members) page. The page has **Members** and **Pending** tabs.

2. **Send the invite**

    Press **Invite member**, type the address, pick **Owner**, **Admin**, or **Member**, and press **Send invite**. They get an email with a join link.

3. **They accept**

    The link opens an accept page. Someone without an account gets **Create account & join** with no code to type, because following the invite link already proved the inbox.

From a terminal, use [`sf teams`](/cli/reference/teams#sf-teams) and [`sf teams members`](/cli/reference/teams#sf-teams-members) to manage teams and seats. [`sf teams invitations list`](/cli/reference/teams#sf-teams-invitations-list) lists invitations. Send one from the dashboard, with [`sf teams members invite`](/cli/reference/teams#sf-teams-members-invite-emails), via [`POST /v1/team-invitations`](/api/reference/teams/createteaminvitation), or through an agent with Agent access. Resend, cancel, or accept one in the dashboard.

To skip invitations for coworkers, add your company's [allowed email domain](/auto-enroll) and share the team's join link. Print or rotate the join link with [`sf teams join-link`](/cli/reference/teams#sf-teams-join-link) (`--reset` replaces the link and invalidates the old one immediately, without affecting current members). Over HTTP, read or reset it with [`getTeamJoinLink`](/api/reference/teams/getteamjoinlink) and [`resetTeamJoinLink`](/api/reference/teams/resetteamjoinlink); visitors resolve a join link with [`getJoinLink`](/api/reference/teams/getjoinlink). The link itself grants no access — joining still requires a verified allowed email domain or a pending invitation.

Things that catch people out:

- **Invitations expire after 7 days.** Resending re-stamps a fresh 7 days.
- **Pending invitations count against your seat limit.** Members plus pending invites count against your plan's team member limit. At the cap, inviting returns `409` [`team_member_quota_exceeded`](/errors/team_member_quota_exceeded); remove a member or cancel an invitation first. See [billing](/billing).
- **Any account with that verified address can accept**, including someone who added it as a secondary address. If the signed-in account does not hold the address, the page offers to sign in with the invited email or add the address to the current account.
- **An agent cannot accept an invitation for you.** Accept it in the dashboard and the credentials you already approved pick the team up automatically.

## Change a role or remove someone

On [**Members**](https://my.spacefast.com/?to=/:team/members), each row has role and removal actions for owners and admins. Removing someone takes away their access to the team and every Space in it. Anything they published stays where it is, and you can invite them back later.

Before confirming, [check the departing member's connections and credentials](/guides/team-offboarding). If the team uses [Connectors](/connectors), the removal review lists the affected connections. Removal disconnects the member's personal connections and clears their Space bindings. Team connections they created stay active with their existing bindings. If you rebind a role on a public, link-shared, or password-protected Space, restore its public-serving allowance before using it again.

Two rules always apply:

- The last owner cannot be removed, and cannot be demoted. Add another owner first.
- An admin cannot create an owner.

To hand the team over:

1. Select **Transfer ownership** in **Team settings → Danger zone**.
2. Pick the new owner.
3. Type the team slug to confirm.

You become an admin in the same move.

## Default access for new Spaces

[**Team settings → Access**](https://my.spacefast.com/?to=/:team/settings/access) sets how new Spaces on this team start. It applies to Spaces created after the change, and never touches Spaces that already exist.

| Preset | What a new Space gets |
|---|---|
| `private` | Access for the owning team |
| `public` | Access for the owning team, plus view access for anyone on the web |
| `parent_team` | Access for the owning team, plus view and comment access for everyone in its parent team. Needs subteams, which are on Enterprise |

The default is `private`. From a terminal, [`sf teams defaults`](/cli/reference/teams#sf-teams-defaults-access) prints the current value and `sf teams defaults public` sets it. Over the API, use [`GET /v1/teams/{teamId}/access/defaults`](/api/reference/access/getteamaccessdefaults) and [`PUT /v1/teams/{teamId}/access/defaults`](/api/reference/access/setteamaccessdefaults). Per-Space access, share links, and passwords are covered in [Spacefast Share](/share).

## Organize Spaces with labels

Teams can define shared labels (name and color) and attach them to Spaces to group projects by product, client, or owner. Label names are unique per team (case-insensitive); omitting a color picks the next unused palette hue. Deleting a label removes it from every Space that wears it without touching the Spaces themselves.

Manage team labels with [`listTeamLabels`](/api/reference/teams/listteamlabels), [`createTeamLabel`](/api/reference/teams/createteamlabel), [`updateTeamLabel`](/api/reference/teams/updateteamlabel), and [`deleteTeamLabel`](/api/reference/teams/deleteteamlabel), and attach or remove them on a Space with [`addSpaceLabel`](/api/reference/spaces/addspacelabel) and [`removeSpaceLabel`](/api/reference/spaces/removespacelabel).

## Move a Space to another team

Owners and admins can move a Space. Members can use the dashboard to move a Space they created if nobody else has published to it and it has no custom domain, database, or paid resource. [Check who can move the Space](/space-transfers#who-can-move-a-space) before you start.

1. Open [**Space settings → General**](https://my.spacefast.com/?to=/:team/:space/settings) and select **Move Space…**.
2. Choose a team you belong to. To choose **Another Team**, enter its dashboard URL or slug under **Receiving team**.
3. Review the destination and consequences. Enter the Space slug to confirm.

The move can take effect immediately. If the request is pending, a receiving owner or admin has seven days to accept. See [transfer conditions and commands](/space-transfers#start-a-transfer).

The old team's Space API keys stop working when the move completes. Attached domains usually follow the Space. DNS and registration stay with the team that manages them. Review [domain restrictions](/space-transfers#check-custom-domains) and [prepare the client's next update](/guides/client-handoff) before the move.

## Leave or delete a team

**Team settings → Danger zone** holds both.

**Leave team** is blocked while you are the only member ("Add another owner before you can leave") or the only owner ("Transfer ownership before you can leave").

**Delete this team** asks you to type the team slug. A team that still has live Spaces refuses to be deleted, so delete or move them first. For 30 days after the delete, an owner or admin of the team can restore it. The dashboard has no restore button yet, so ask support. Only the person who deleted the team can list it, with [`GET /v1/teams`](/api/reference/teams/listteams) (`?deleted=true`). After 30 days it can't be restored, but Spacefast keeps its records.

## API reference

| Action | Endpoint |
|---|---|
| List or create teams | [`GET /v1/teams`](/api/reference/teams/listteams), [`POST /v1/teams`](/api/reference/teams/createteam) |
| Read, update, or delete a team | [`GET /v1/teams/{teamId}`](/api/reference/teams/getteam), [`PATCH /v1/teams/{teamId}`](/api/reference/teams/updateteam), [`DELETE /v1/teams/{teamId}`](/api/reference/teams/deleteteam) |
| List, re-role, or remove members | [`GET /v1/teams/{teamId}/members`](/api/reference/teams/listteammembers), [`PATCH /v1/teams/{teamId}/members/{memberId}`](/api/reference/teams/updateteammemberrole), [`DELETE /v1/teams/{teamId}/members/{memberId}`](/api/reference/teams/removeteammember) |
| Review connector offboarding | [`GET /v1/teams/{teamId}/members/{memberId}/offboarding`](/api/reference/teams/getteammemberoffboarding) |
| List or create invitations | [`GET /v1/team-invitations`](/api/reference/teams/listteaminvitations), [`POST /v1/team-invitations`](/api/reference/teams/createteaminvitation) |
| Read or reset the team join link | [`GET /v1/teams/{teamId}/join-link`](/api/reference/teams/getteamjoinlink), [`POST /v1/teams/{teamId}/join-link/reset`](/api/reference/teams/resetteamjoinlink), [`GET /v1/join-links/{token}`](/api/reference/teams/getjoinlink) |
| Manage team labels | [`GET /v1/teams/{teamId}/labels`](/api/reference/teams/listteamlabels), [`POST /v1/teams/{teamId}/labels`](/api/reference/teams/createteamlabel), [`PATCH /v1/teams/{teamId}/labels/{labelId}`](/api/reference/teams/updateteamlabel), [`DELETE /v1/teams/{teamId}/labels/{labelId}`](/api/reference/teams/deleteteamlabel) |
| Create, accept, or cancel Space transfers | [`POST /v1/space-transfers`](/api/reference/spaces/createspacetransfer), [`POST /v1/space-transfers/{transferId}/accept`](/api/reference/spaces/acceptspacetransfer), [`DELETE /v1/space-transfers/{transferId}`](/api/reference/spaces/cancelspacetransfer) |

## CLI, API, MCP, and SDK

### Create a team

#### CLI

```bash
sf teams create "Acme Engineering"
```

Reference: [CLI reference: sf teams create NAME](/cli/reference/teams#sf-teams-create-name)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/teams \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Engineering","slug":"acme-eng"}'
```

Reference: [API reference: POST /v1/teams](/api/reference/teams/createteam)

#### MCP

```json
{
  "tool": "createTeam",
  "arguments": {
    "body": {
      "name": "Acme Engineering",
      "slug": "acme-eng"
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: createTeam](/api/reference/teams/createteam)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const team = await client.post("/v1/teams", {
  body: { name: "Acme Engineering", slug: "acme-eng" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/teams](/api/reference/teams/createteam)
