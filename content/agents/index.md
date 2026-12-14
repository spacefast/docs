---
title: Work with an agent
description: Connect an assistant and verify its work.
sidebar:
  groups:
    connect: Connect an agent
    context: Give agents context
    tools: Find tools and examples
---

Give your agent a goal and a way to check it. For example, “Let students book a workshop and show me that each student can see only their own bookings.” [Connect the tool you use](/setup) to give it access to the right Space.

## What helps an agent build better?

A [skill](/agents/skills) tells your agent how to approach a task. A [starter](/guides/starters) gives it code it can edit. The libraries in your project let it work with managed services. The [CLI](/cli) and connected tools let it inspect what exists and check what changed. Which tools it can use depends on the connection and permissions.

For example, the website skill asks the agent to find out whether data should be available on other devices when the request leaves that open. “Will I see my list on my phone?” is a question you can answer. The agent can use that answer to decide how to save it.

## Connect your AI

Use a chat app that can fetch URLs and make HTTP requests. You can connect without a terminal.

**Paste into your AI to connect Spacefast.**

> {{agent-setup-prompt}}

Check the team in the reply. If the connection covers only one Space, ask the agent to read that Space. Opening the setup guide alone doesn’t confirm access. With a linked account it can use your team’s Spaces. An assistant with HTTP access can also [publish files without an account](/agents/anonymous-and-claim).

**[Claude](/setup/claude-app)**

Add the Spacefast connector once. It syncs across web, mobile, and Claude Desktop.

**[ChatGPT](/setup/chatgpt)**

Connect the official Spacefast plugin and mention `@Spacefast` in chat.

For other clients, follow the [setup instructions](/setup) for your chat app or coding tool.

When you want to publish, ask for that separately in the same conversation. Publishing through your connected account saves the Space directly to your team with no claim step. New Spaces start private unless your team changed its default. Ask the agent for a viewer link, or open the Space in [your dashboard](https://my.spacefast.com) and choose **Access → Create share link → Can view**, then test it while signed out. To make edits, ask the agent to update that Space. You can also [continue with a different agent](/guides/switch-agents).

You can also publish without connecting an AI. Drag a folder or `.zip` onto [drop.fast](https://drop.fast) with no install or account (see [Publishing](/publish)), or push a Git repository to `push.fast` (see [Publish from Git](/git)).

## Give your agent a task

**In an existing project, ask your agent for a plan.**

> I want visitors to ask about a workshop. Find out whether we already have a contact form. If we need one, show me how you’d use the Spacefast starter, who could read the messages and what you’d need from me to send email. Leave the project unchanged for now.

Look for the current form or a check that the path is available. If your agent can run local commands, it can use `sf add form --dry-run` to inspect the proposed files. [Follow the contact guide](/guides/contact-form) to make the change.

If your team uses [saved guidance](/agents/context), your agent can pick up design choices and working practices. You can also give it a page to match or a specific review comment. An instruction to use the team’s style gives the agent guidance. [Permissions](/agents/permissions) determine which changes it can make.

**Once you approve a change, ask for a result you can inspect.**

> Update the existing Field School Space. Keep the home page in HTML. Add a link to the workshop schedule, publish a preview, and give me its version URL. Leave the live version alone.

[Review the preview](/guides/screenshot-feedback) before you approve a release. For a first project, [publish a deck](/guides/private-deck). For an existing codebase, [choose how to build](/build) and check [agent permissions](/agents/permissions).

- [Agent workflows](/recipes) describe tasks. For a static site that needs an editor, [make a page editable](/guides/editable-page) or [add a blog with SpacePress](/guides/recipes/spacepress-blog).
- [Skills](/skills) give your agent instructions it can reuse.
- [Team Memories](/team-memories), [Team Skills](/team-skills), and [Design System](/design-system) share context across projects. These require [Labs access](/labs).

## Give an agent a team brief

[Apply saved brand and writing rules to a schedule](/guides/team-agent). Check that a fresh session reads the right team's standards before it changes the site.

## Submit public work to Show & Tell

Only submit work the owner approved for public discovery. Check the live URL in a signed-out window. If it asks for access, stop. A private review link doesn't qualify. Use the [Show & Tell workflow](/recipes/show-and-tell) with a connected agent.

**Ask your agent to prepare a submission for review.**

> Check that my Field School Space is public on its live URL. Show me the title and description for a Show & Tell submission before submitting. Leave the Space and its access settings unchanged.

After you approve the listing, ask the agent to read your submission status and feedback before trying again. [Withdrawing a listing](/spaces#show--tell) leaves the website online.

## Coding agents, plugins, and MCP

For coding agents that work with local folders and repositories, install the **Spacefast plugin** first. It sets up MCP, Spacefast skills, and advisory hooks in one step. Compare every connection method on [Ways to connect](/connect).

**Spacefast plugin**

Recommended. Installs MCP config, Spacefast skills, and hooks through your client's marketplace or `npx -y plugins add spacefast/plugins`.

**Setup wizard**

Run `npx spacefast setup` to sign in and configure detected agents. The wizard asks whether to publish.

**Direct MCP**

Point any MCP client at `https://mcp.spacefast.com` (hosted OAuth) or `npx -y spacefast mcp` (local stdio).

### Spacefast plugin (recommended)

For local projects, follow the [Claude Code setup guide](/setup/claude-code) and choose the On-Device plugin. Start a new session after installing it so Claude Code can load the tools and skills.

Or use the universal installer for `claude-code`, `codex`, `cursor`, `vscode`, `github-copilot`, `grok`, and `kimi`:

```bash
npx -y plugins add spacefast/plugins -t cursor -y
```

Nothing assumes the `sf` CLI is already installed. In Claude, adding the Spacefast connector and plugin to your account syncs across web, mobile, and Claude Desktop, so you don't need a separate desktop bundle. On a Claude Team or Enterprise plan, an owner must enable the connector first, and `sf setup agent` does not edit `claude_desktop_config.json`.

### Terminal setup (`npx spacefast setup`)

Run the setup wizard to sign in and choose your tools. Skip publishing if you only want to connect.

```bash
npx -y spacefast setup
```

To configure agent tooling alone with an installed CLI, run [`sf setup agent`](/cli/reference/setup#sf-setup-agent). By default it connects editors over `sf mcp proxy` using your CLI login, which helps when an editor lacks native MCP OAuth. See [`sf setup`](/cli/reference/setup#sf-setup) for every flag.

### Direct MCP

Choose the connection that fits your task.

| I need to | Connect with |
| --- | --- |
| Work in a web chat or a client with OAuth | [Hosted MCP](/agents/mcp-server#hosted) at `https://mcp.spacefast.com` |
| Use the hosted tools from an editor with my CLI login | [`sf mcp proxy`](/cli/reference/mcp#sf-mcp-proxy) |
| Use a linked project or [team connectors](/agents/mcp-server#connector-access) | [On-Device MCP](/agents/mcp-server#on-device) with `sf mcp` or `npx -y spacefast mcp` |

Hosted tools take inline files or a completed `uploadId`. To publish a local folder by `path` over On-Device MCP, install the standalone or Homebrew `sf` CLI on macOS or Linux. With `npx`, the npm package on Node.js, or Windows, send inline files or a completed upload. [Compare setup commands](/agents/mcp-server#configure-an-editor).

## Find the right action

Use `sf search "add form"` to find the form starter, `sf map --json` for arguments and options, and `sf docs rollback` to search your installed documentation. Some MCP clients can display [interactive views](/agents/mcp-tools) for comments, previews, source comparisons and Stats.

## What an agent can do

Agents call API operations directly through MCP, within the permissions you approve. Some actions, including team membership changes and billing changes, need you in the dashboard.

Use `publish` for files, `operation_status` for an active publish, and Space Apps for visual inspection. Call operation tools such as `searchDocs`, `getDocsPage`, and `listSpaces` directly. Continue a saved approval with `resume_execution`.

[Browse MCP tools](/agents/mcp-tools) or [try a read-only call](/agents/mcp-server#call-a-tool). Read the operation schema before calling it, and check a write with a read before reporting success.

**Find a Space without changing it.**

> List up to five Spaces I can access through a team. Show the team, slug and ID of each one. Wait for me to choose a Space before you continue.

[Compare that request across the CLI, API, MCP, and SDK](/reference#follow-one-operation-across-interfaces).

If your team has a saved [Design System](/design-system), your agent can read its standards and files while working on a project. Ask it to apply the system to a new build or bring an existing project into line with the current rules.

**Publish this folder to Spacefast and give me the live URL.**

> Publish this folder to Spacefast and give me the live URL.

**Show me the deployments for this Space and whether the last build passed.**

> Show me the deployments for this Space and whether the last build passed.

**Point docs.example.com at this Space and tell me which DNS records to add.**

> Point docs.example.com at this Space and tell me which DNS records to add.

## Pick your client

Every supported AI client has its own step-by-step setup guide under [Set up your agent](/setup), and protocol comparisons live under [Ways to connect](/connect). Pick your client in the sidebar or start with the most common setups:

**[Claude Code](/setup/claude-code)**

Plugin with hosted MCP, Spacefast skills, and advisory hooks.

**[Codex](/setup/codex)**

Plugin or `config.toml` setup for Codex on your computer or in the cloud.

**[Grok Build (formerly Cursor)](/setup/cursor)**

Choose the editor plugin or setup link. Grok Bot is a separate chat client.

**[Claude Desktop](/setup/claude-desktop)**

Syncs connectors and plugins from your Claude account. No desktop bundle needed.

**[Any MCP client](/setup/any-mcp)**

Hosted URL, local stdio command, and generic client config.

**[All supported agents](/setup)**

Setup pages for Antigravity, Raycast, VS Code, Zed, OpenCode, and more.

## Go deeper

**[MCP server](/agents/mcp-server)**

Hosted HTTP vs local stdio runtimes, OAuth scopes, tools, and approvals.

**[Poppy](/agents/poppy)**

Personal Agent Protocol 1.0 discovery, session headers, browser handoff, and tasks.

**[Skills](/agents/skills)**

What the shipped Spacefast skills tell your agent, and how to install them alone.

**[Permissions](/agents/permissions)**

What an agent can never do without you, and how approvals and revocation work.

**[Publish without an account](/agents/anonymous-and-claim)**

Anonymous publishes, claim links, expiry timers, and keeping agent access after claim.

**[Domain research](/agents/domain-research)**

Send the project brief to Spacefast search, then check availability and prices live. Research needs no account.
