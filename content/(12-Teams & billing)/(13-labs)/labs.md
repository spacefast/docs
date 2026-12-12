---
title: Labs
description: Join early features for your team in Settings, check status, or turn them off
sidebar:
  order: 1
  label: Access and enrollment
---

> **Labs** Labs features are early access and opt-in per team in Team settings → Labs.

Labs lets team owners and admins opt a team into early features before they open to everyone. An active feature applies to the team. For a waitlist or application, check that the status shows **On** before using the feature.

## Available Labs features

Three team-context features share one private storage home on your team, which you initialize the first time you open any of them:

**[Team Memories](/team-memories)**

Save lasting facts, decisions, and preferences that every connected agent reads before it works.

**[Team Skills](/team-skills)**

Turn on preset practices such as SEO, accessibility, and spam protection for your team's agents.

**[Design System](/design-system)**

Store colors, typography, layout, voice, and brand files so every Space matches your brand.

Every feature currently available through [**Team settings → Labs**](https://my.spacefast.com/?to=/:team/settings/labs):

| Feature | Feature key | Stage | How to join | Notes |
| --- | --- | --- | --- | --- |
| [Team Memories](/team-memories) | `agents.memories` | Private Beta | Join the waitlist | Shared team facts read automatically by connected agents |
| [Team Skills](/team-skills) | `agents.skills` | Private Beta | Apply with a short note | Reusable team practices for connected agents |
| [Design System](/design-system) | `agents.design_system` | Private Beta | Join the waitlist | Brand colors, typography, voice, and assets |
| [Spacefast Stats](/stats) | `analytics.hud` | Private Beta | Join the waitlist | Live visitor insights (**Now** and **Trends**) and the on-Space Stats drawer |
| [SpacePress](/spacepress) | `spacepress` | Private Beta | Join the waitlist | TypeScript framework for apps on managed WordPress |
| Commerce | `sell` | Private Beta | Join the waitlist | Sell digital downloads and physical products through Stripe Connect (no standalone docs yet) |
| Desktop Apps | `desktop.apps` | Private Beta | Join the waitlist | Package Spaces as macOS, Windows, and Linux apps (requires SpacePress; no standalone docs yet) |
| Mobile Apps | `mobile.apps` | Private Beta | Join the waitlist | Package Spaces for iPhone and Android via Expo Go (requires SpacePress; no standalone docs yet) |

## How joining works

Open [**Team settings → Labs**](https://my.spacefast.com/?to=/:team/settings/labs) to see available features, how to join each one, and your team's current status.

| How to join | What happens |
| --- | --- |
| Turn on right away | Turns the feature on immediately for your team |
| Join the waitlist | Adds your team to the waitlist until Spacefast approves access |
| Apply with a short note | Submits a request with a required note (up to 1,000 characters) explaining what your team wants the feature for |

Each feature shows your team's current status on the same page:

- **On the waitlist** or **Applied**: waiting for Spacefast to review the request.
- **On**: approved and active for your team.
- **Paused**: temporarily paused by Spacefast or held by a plan requirement.
- **Not yet**: declined for now; you can submit a new request later.

You can turn off an active feature, leave a waitlist, or withdraw an application from the same page at any time.

### Who can join or leave

Any team member can list Labs features and check enrollment status. Only team **owners and admins in a dashboard browser session** can join, leave, or withdraw a pending request. API keys, CLI logins, and agent grants cannot change Labs enrollment.

## API operations

All paths below start with `/v1/teams/{teamId}`. See the [API reference](/api/reference) for full schemas.

| Method and path | Operation | What it does |
| --- | --- | --- |
| `GET /labs` | [`listTeamLabs`](/api/reference/teams/listteamlabs) | List every Labs feature and this team's enrollment status |
| `POST /labs/{featureKey}` | [`enrollTeamLabs`](/api/reference/teams/enrollteamlabs) | Join a feature or submit a request; send `{"note":"..."}` for features that require a note |
| `DELETE /labs/{featureKey}` | [`leaveTeamLabs`](/api/reference/teams/leaveteamlabs) | Leave an active feature or withdraw a pending request |

Use the `Feature key` values in the [Available Labs features](#available-labs-features) table above (or the `key` field returned by `GET /v1/teams/{teamId}/labs`) as `{featureKey}`.

## Shared team context setup

Team Memories, Team Skills, and Design System store their records in one private context home per team. The first time you open [**Memories**](https://my.spacefast.com/?to=/:team/memory), [**Skills**](https://my.spacefast.com/?to=/:team/skills), or [**Design System**](https://my.spacefast.com/?to=/:team/design-system) in the dashboard, select **Set up team context** if prompted. Over the API, call [`ensureTeamContext`](/api/reference/teams/ensureteamcontext) (`POST /v1/teams/{teamId}/context`) with an empty request body and a credential that holds `spaces:write`. Repeated calls reuse the same storage home.
