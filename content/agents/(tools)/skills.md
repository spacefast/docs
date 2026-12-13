---
title: Skills
description: Give an assistant Spacefast and Design System skills.
sidebar:
  order: 2
  label: Install and use skills
---

The Spacefast plugins and [`sf skills install`](/cli/reference/skills#sf-skills-install) install the base `spacefast` skill for publishing, inspection, and management. The format and tool choices depend on the client. Adding only an [MCP server](/agents/mcp-server) connection doesn't install the skill; run [`sf setup agent`](/cli/reference/setup#sf-setup-agent) to configure both.

The plugins also include task skills for building a Space, editing a Space, sharing, custom domains, fixing a deployment, and saving and using a team's Design System. Browse the full generated [skill reference](/skills/) and [agent workflow recipes](/recipes/) shared with the Spacefast docs API and MCP server.

The `spacepress` skill covers module names, `sf check`, `sf publish`, and server-side access rules. Agents can read it from the team's [`getTeamAgentContext` response](/api/reference/teams/getteamagentcontext). If `skillsChanged` is false, reuse the cached skills.

For custom skills shared across your team, see [Team Skills](/team-skills).

## The base `spacefast` skill

Every install method ships a skill named `spacefast`: a `SKILL.md` and a `references.md`, rendered from one template into per-client variants.

| Method | What lands |
|---|---|
| Claude Code plugin | `skills/spacefast/` and the task skills |
| Codex plugin | The same skills in the Codex variant |
| Grok Build (formerly Cursor) plugin | The same skills, plus a `rules/spacefast.mdc` rule |
| `sf skills install` | `spacefast/SKILL.md` and `references.md` in the client's skills directory |

The plugins carry the MCP variant, which routes work to the typed tools. The copy bundled with the CLI carries the curl and HTTP API variant instead, for agents that have no MCP connection at all.

## Design System task skills

The Claude Code, Codex, and Cursor plugins in [release 0.5.8](https://github.com/spacefast/plugins/releases/tag/plugins-v0.5.8) include four skills for the [Design System](/design-system). If your installed plugin lacks these skills, update it before using the Design System prompts.

| Skill | Use it for |
|---|---|
| `import-design-system` | Save supplied standards, source files, and supporting guidance to the team |
| `apply-design-system` | Use saved standards in a new build or requested source edit |
| `verify-design-system` | Check a source build or preview against current standards; fix only when you ask for corrections |
| `update-design` | Bring a named existing Space or linked project onto current standards |

Importing standards does not change a project. Applying them to one project does not roll them out to the team's other Spaces.

## What triggers the base skill

The trigger line is the frontmatter `description`. Your client matches it against what you asked for.

**Claude Code**

The plugin's base skill triggers on publishing an existing artifact and on team Memories and Skills. Content and design changes go to the `edit-space` task skill.

```text
Publish an existing website, app, report, or other artifact to Spacefast and verify its live link. Also use to read or manage team Memories and inspect team Skills. For changes to an existing Space's content or design, use edit-space.
```

**Codex**

The Codex variant uses the same trigger and tool routing.

**Grok Build (formerly Cursor)**

The editor skills use the same triggers. The `rules/spacefast.mdc` rule carries a broader one.

```text
Build and publish websites, edit existing Spaces, manage sharing and domains, and apply saved team standards with Spacefast. Use the installed task skill for the requested workflow.
```

The rule sets `alwaysApply: false`, so it loads on a match instead of on every request.

**Other**

The HTTP variant that `sf skills install` adds triggers on publishing without installing anything: anonymous uploads, claiming, updates, buildable archives, and domain search.

---

A request that matches every variant:

**Publish this folder to Spacefast and give me the live URL.**

> Publish this folder to Spacefast and give me the live URL.

## What the base skill instructs

The skill's job is routing and conduct. The MCP variant follows these tool choices.

| Job | Tool |
|---|---|
| Publish local files or a new inline artifact | `publish` |
| View deployments, domains, analytics, source, or build logs | The matching Space App tool |
| Check an active publish | `operation_status` |
| Documentation, account context, other API reads, and mutations | The matching API operation tool |
| Continue an approval | `resume_execution` |

The rest sets behavior the tools alone do not enforce.

- Call the matching operation tool directly. Read its input schema before calling it.
- Reuse the `.spacefast/` link in the current directory. Do not list Spaces before an ordinary publish, and set `createNew` only when you asked for a separate Space.
- Publish once, then poll `operation_status` until it settles, then read the deployment, then report.
- Report the live URL and the immutable version URL, plus the access URL when the receipt includes one. Current clients create team-owned Spaces without automatic access URLs: the owning team signs in at the live URL, and [`sf share link create`](/cli/reference/share#sf-share-link-create) makes a link for people outside the team. For an anonymous publish, relay the receipt's claim link and message so the owner can keep the Space. Treat the link as a credential.
- Never print API keys, Space keys, upload tokens, or `.spacefast/state.json`.
- Open the URL before claiming success, since a bare live URL is private until access is granted.

`references.md` holds the deeper material: hosted versus On-Device differences, the update and claim flow, approvals and `resume_execution`, [`spacefast.config.ts`](/config-file) options, and signed uploads. The skill tells the agent to load it only when the question needs it.

## Automated tool-sync checks

A CI check re-renders every skill variant and compares the tool names it mentions against the live tool list, in both directions. A tool added without a skill update fails the build, and so does a skill that names a tool which no longer exists. The tool catalog comes from the API operations; read the current [MCP reference](/agents/mcp-server#available-tools).

## Install the base skill without MCP

If you want the skill without touching MCP config, the CLI installs the copy bundled with it.

```bash
sf skills install
```

| Flag | What it does |
|---|---|
| `--agent <id>` | Install for one agent. Repeat for more. `auto` uses detected agents plus `.agents/skills`. `all` installs everywhere |
| `--project` | Install into this project instead of the agent's global skills directory |
| `--list` | List the bundled skill files without installing |
| `--force` | Overwrite locally modified or unverified Spacefast skill files |

Two sibling commands, [`sf skills status`](/cli/reference/skills#sf-skills-status) and [`sf skills remove`](/cli/reference/skills#sf-skills-remove), round it out.

```bash
sf skills status
sf skills remove
```

`sf skills remove` confirms before it deletes, and with `--force` it removes only the files the install manifest owns. Your own files in the same directory survive.

There is also a standalone installer that does not need the `sf` CLI.

```bash
npx -y skills add spacefast/plugins --skill spacefast -g -y
```

## Install and update behavior

Installs refuse to overwrite unrecognized files. If the skill directory holds a file the manifest does not recognize, the CLI marks the state unverifiable and refuses to install or remove without `--force`. Only `.DS_Store`, `.localized`, `Thumbs.db`, and `desktop.ini` are exempt.

The bundled skill refreshes itself. Almost every `sf` command upgrades an installed skill in the background, but only when the installation still matches its manifest. A copy you edited is left alone.
