---
title: Design System
description: Save a team's design rules once, then reuse and check them across projects
slug: design-system
sidebar:
  order: 5
  label: Design systems
---

> **Labs** Design System is available in Labs. Join the waitlist in Team settings → Labs to enable it for your team.

Save your team's colors, type, layout, voice, and brand files in one Design System. A connected agent can reuse those standards in a new project, check a build against them, or bring a named Space up to date. You choose which Spaces change. Saving the system alone does not edit or publish a Space.

For agent imports and updates, use a Spacefast plugin with the [Design System task skills](/agents/skills#design-system-task-skills).

## Start a Design System

Design System is a [Labs](/labs) feature.

1. Join **Design System** in [**Team settings → Labs**](https://my.spacefast.com/?to=/:team/settings/labs).
2. Open the team's [**Design System**](https://my.spacefast.com/?to=/:team/design-system) page. If you see **Set up team context**, follow the [shared context setup](/labs#shared-team-context-setup) first.
3. Choose how to start:
   - **Import what you already have.** Choose **Copy prompt** and give it to an agent connected to [Spacefast MCP](/agents). Give the agent your brand guide, Figma file, or repository too. With `import-design-system` installed, the agent saves supported values, registers source files, and keeps other guidance in supporting [Team Memories](/team-memories). Ask for a report of conflicts and anything it could not import.
   - **Start from a kit.** Choose **shadcn/ui**, **Tailwind CSS**, or **Spacefast default**. The kit saves editable colors, type, and layout values. Review them before applying them to a project.

You can also add the standards yourself in the dashboard. **Look & feel** holds named colors, typography for headings and body text, and layout dimensions. **Voice** holds a tone description and writing rules with optional examples.

## Add brand files

Use **Brand files** to upload logos, images, fonts, and source documents. After uploading, edit **How to use** to tell your agent where and when a file belongs. A filename alone cannot do that job.

Each upload must be no larger than 100 MB. Files stay in the team's private Media Library. Accepted SVG files are sanitized on upload, so check the saved artwork. An agent must download needed files and put visitor-facing assets in the project's source; private file URLs do not belong in a live page.

## Apply it to a project

On a saved Design System, choose **Apply with your agent → Copy prompt**. Give the prompt to your connected agent and name the project or Space you want it to work on. The prompt points the agent to the current team standards and these skills when available:

- `apply-design-system` builds a new project or makes a requested source edit using the saved standards.
- `verify-design-system` checks a matching source build or preview and fixes gaps when you ask for corrections.
- `update-design` brings a named existing Space or linked project into line with the current standards.

The agent reads the saved Design System and applicable [Team Memories](/team-memories), works from the complete project source, and checks the built result at desktop and mobile sizes. If a required file is unavailable or two rules conflict, it should report the specific gap.

Changes to team standards do not roll out to existing Spaces. Name each Space you want updated. Whether the agent publishes depends on your request and that Space's approval policy.

## Change or undo a saved rule

Edit the saved values in **Look & feel**, **Voice**, or **Brand files**. The **Changelog** shows the current revision and changes made in this session. **Revert** can undo only the latest saved change; older changes cannot be selected for undo.

If someone saves a newer revision while you are editing, reload the saved version and merge the latest changes into your draft before saving again.

## Use the API

All paths below start with `/v1/teams/{teamId}`. Use the current [OpenAPI specification](https://api.spacefast.com/openapi.json) for input fields and response schemas.

| Method and path | Operation | Task |
| --- | --- | --- |
| `GET /design-system` | [`getTeamDesignSystem`](/api/reference/teams/getteamdesignsystem) | Read saved values, stable entry IDs, and the numeric write revision |
| `POST /design-system/assets/upload` | [`uploadTeamDesignSystemAsset`](/api/reference/teams/uploadteamdesignsystemasset) | Upload file bytes as `contentBase64`; receive an `attachmentId` |
| `GET /design-system/assets/{attachmentId}` | [`getTeamDesignSystemAsset`](/api/reference/teams/getteamdesignsystemasset) | Download a private asset |
| `POST /design-system/changes` | [`updateTeamDesignSystem`](/api/reference/teams/updateteamdesignsystem) | Save selected changes with `expectedRevision` and `operationId` |
| `POST /design-system/undo` | [`undoTeamDesignSystemChange`](/api/reference/teams/undoteamdesignsystemchange) | Undo the latest action with its `actionId`, `expectedRevision`, and `operationId` |

An upload alone does not add an asset record or change the design revision. Reference the returned attachment ID in a changes request. Both the API and dashboard accept files up to 100 MB.

Use the numeric revision from `GET /design-system` for writes, not the context fingerprint from `GET /agent-context`. A stale write revision returns `409`. Reuse the same `operationId` and identical input after an uncertain response. Saving standards does not change Space files.

## CLI, API, MCP, and SDK

### Read a team design system

#### CLI

```bash
sf api GET /v1/teams/team_example/design-system
```

Reference: [CLI reference: sf api METHOD [PATH]](/cli/reference/api#sf-api-method-path)

#### API

```bash
curl -sS https://api.spacefast.com/v1/teams/team_example/design-system \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/teams/{teamId}/design-system](/api/reference/teams/getteamdesignsystem)

#### MCP

```json
{
  "name": "getTeamDesignSystem",
  "arguments": {
    "teamId": "team_example"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: getTeamDesignSystem](/api/reference/teams/getteamdesignsystem)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const designSystem = await client.get("/v1/teams/{teamId}/design-system", {
  path: { teamId: "team_example" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/teams/{teamId}/design-system](/api/reference/teams/getteamdesignsystem)
