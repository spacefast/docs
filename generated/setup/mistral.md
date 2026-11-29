---
title: "Connect Mistral Le Chat to Spacefast"
description: "Connect Spacefast to Mistral Le Chat or Mistral Vibe using hosted MCP with OAuth."
seo:
  canonical: "https://spacefast.com/docs/setup/mistral/"
---

Connect Spacefast to Mistral Le Chat or Mistral Vibe using hosted MCP with OAuth.

**Add Spacefast in Mistral** ([Hosted MCP server](/connect/hosted-mcp/)). Add Spacefast as a custom remote MCP connector in Mistral Studio or Le Chat using OAuth.

```text
https://mcp.spacefast.com
```

1. Open Connectors in Mistral Studio or Le Chat and choose Add Connector.
2. Name it Spacefast, paste the MCP server URL above, and complete browser OAuth sign-in.

## Other ways to connect

**Run in your terminal** ([Hosted MCP server](/connect/hosted-mcp/)). Using Mistral Vibe CLI? Add the hosted Spacefast MCP server and sign in:

```bash
vibe mcp add spacefast --url 'https://mcp.spacefast.com'
```

1. Complete browser OAuth sign-in when Vibe opens it (or run `/mcp login spacefast` inside a Vibe session).

Prefer to hand this off? Copy setup prompt:

```text
Fetch https://spacefast.com/setup.md
```

Give the agent one prompt that lets it choose and complete the best setup lane.

[Compare every way to connect](/connect/compare/)

[Agent documentation](/agents/) · [Mistral Le Chat documentation](https://docs.mistral.ai/studio/connectors)
