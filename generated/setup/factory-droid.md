---
title: "Connect Factory Droid to Spacefast"
description: "Add Spacefast to Factory Droid so it can publish what you build."
seo:
  canonical: "https://spacefast.com/docs/setup/factory-droid/"
---

Add Spacefast to Factory Droid so it can publish what you build.

**Run in your terminal** ([Hosted MCP server](/connect/hosted-mcp/)). Adds the hosted Spacefast MCP server directly to Factory Droid.

```bash
droid mcp add spacefast 'https://mcp.spacefast.com' --type http
```

1. Start Droid and run `/mcp` to authenticate Spacefast.
2. Sign in and approve access. Run `droid mcp list` to check the connection.

## Other ways to connect

**Install the Spacefast plugin** ([Spacefast plugin](/connect/plugin/)). Adds Spacefast to Droid via the Spacefast plugin marketplace.

```bash
droid plugin marketplace add spacefast/plugins && droid plugin install spacefast@spacefast --scope user
```

1. Run `/mcp` inside Droid.
2. Sign in to Spacefast and approve access.
3. Run `droid mcp list` to check the connection.

**Install just the skill** ([Skill only](/connect/skill/)). Teaches your agent how to publish with Spacefast and adds nothing else. The lightest option.

```bash
npx -y skills add https://github.com/spacefast/plugins/tree/main/skills/spacefast -y
```

**Use the Spacefast CLI** ([Spacefast CLI](/connect/cli-setup/)). Sets up this agent and signs you in. You also get the `sf` command to publish from the terminal yourself.

```bash
npm install -g spacefast && sf setup agent --agent factory-droid
```

**Set it up without installing the CLI** ([Spacefast CLI](/connect/cli-setup/)). The same setup as the CLI, without keeping the CLI installed afterwards.

```bash
npx -y spacefast setup agent --agent factory-droid -y
```

**Push to deploy** ([Git push](/connect/git-push/)). Set SPACEFAST_GIT_REMOTE to the existing Space's returned git.remoteUrl. If it is null, use its configured source workflow. Store the key in a Git credential helper with username t. Keep credentials out of the remote URL. Check the deployment receipt before reporting success.

```bash
git remote add spacefast "$SPACEFAST_GIT_REMOTE" && git -c credential.username=t push spacefast HEAD:main
```

Prefer to hand this off? Copy setup prompt:

```text
Fetch https://spacefast.com/setup.md
```

Give the agent one prompt that lets it choose and complete the best setup lane.

[Compare every way to connect](/connect/compare/)

[Agent documentation](/agents/) · [Factory Droid documentation](https://docs.factory.com/harness/mcp)
