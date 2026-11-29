---
title: "Connect Devin Cloud to Spacefast"
description: "Add Spacefast to Devin Cloud so your sessions can publish what you build."
seo:
  canonical: "https://spacefast.com/docs/setup/devin-cloud/"
---

Add Spacefast to Devin Cloud so your sessions can publish what you build.

**Add Spacefast as a custom MCP** ([Hosted MCP server](/connect/hosted-mcp/)). Set it up from Devin's Customize page for your account (or organization-wide as an admin).

```text
https://mcp.spacefast.com
```

1. Open Customize → MCPs, then choose + → New MCP (organization admins can use Add custom MCP to share it across the workspace).
2. Name it Spacefast and paste the address above.
3. Choose HTTP transport and OAuth authentication.
4. Save, then choose Connect and complete Spacefast OAuth sign-in.
5. Use Test tools before you start a session.

Organization-wide MCP servers require the Manage MCP Servers permission.

## Other ways to connect

**Install just the skill** ([Skill only](/connect/skill/)). Teaches your agent how to publish with Spacefast and adds nothing else. The lightest option.

```bash
npx -y skills add https://github.com/spacefast/plugins/tree/main/skills/spacefast -y
```

Prefer to hand this off? Copy setup prompt:

```text
Fetch https://spacefast.com/setup.md
```

Give the agent one prompt that lets it choose and complete the best setup lane.

[Compare every way to connect](/connect/compare/)

[Agent documentation](/agents/) · [Devin Cloud documentation](https://docs.devin.ai/work-with-devin/mcp)
