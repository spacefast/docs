import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function resolveRepoFile(relativePath) {
  const fromModule = fileURLToPath(new URL(`../${relativePath}`, import.meta.url));
  if (existsSync(fromModule)) return fromModule;
  const fromCwd = path.resolve(process.cwd(), relativePath);
  if (existsSync(fromCwd)) return fromCwd;
  return fromCwd;
}

const OPENAPI_PATH = resolveRepoFile("generated/openapi/api.json");
const CLI_PATH = resolveRepoFile("generated/cli/index.md");

const BUILTIN_MCP_TOOLS = new Map([
  ["publish", { label: "MCP publish tool", href: "/agents/mcp-server#publish" }],
  ["operation_status", { label: "MCP operation_status tool", href: "/agents/mcp-server#operation_status" }],
  ["resume_execution", { label: "MCP approvals and resume", href: "/agents/mcp-server#approvals" }],
  ["choose_space", { label: "MCP server tools", href: "/agents/mcp-server#available-tools" }],
  ["cli_login", { label: "MCP server tools", href: "/agents/mcp-server#available-tools" }],
  ["search_connector_tools", { label: "MCP connector access", href: "/agents/mcp-server#connector-access" }],
]);

let cachedOpenApiIndex = null;
let cachedCliIndex = null;

function slugifyHeading(text) {
  return String(text)
    .toLowerCase()
    .replace(/[`*_~]/gu, "")
    .replace(/[^a-z0-9\s-]/gu, "")
    .trim()
    .replace(/\s+/gu, "-");
}

function slugifyTag(tag) {
  return String(tag)
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-|-$/gu, "");
}

function loadOpenApiIndex() {
  if (cachedOpenApiIndex) return cachedOpenApiIndex;
  const spec = JSON.parse(readFileSync(OPENAPI_PATH, "utf8"));
  const index = new Map();
  for (const [routePath, methods] of Object.entries(spec.paths ?? {})) {
    for (const [method, operation] of Object.entries(methods ?? {})) {
      if (!operation || typeof operation !== "object" || !operation.operationId) continue;
      const tag = operation.tags?.[0] ?? "General";
      const tagSlug = slugifyTag(tag);
      const opId = operation.operationId;
      index.set(opId, {
        operationId: opId,
        method: method.toUpperCase(),
        path: routePath,
        tag,
        tagSlug,
        summary: operation.summary ?? opId,
        href: `/api/reference/${tagSlug}/${opId.toLowerCase()}`,
      });
    }
  }
  cachedOpenApiIndex = index;
  return index;
}

function loadCliIndex() {
  if (cachedCliIndex) return cachedCliIndex;
  const markdown = readFileSync(CLI_PATH, "utf8");
  const headings = [];
  for (const match of markdown.matchAll(/^##\s+`?([^`\n]+)`?\s*$/gmu)) {
    const heading = match[1].trim();
    const anchor = slugifyHeading(heading);
    const topic = /^sf ([a-z0-9][a-z0-9-]*)\b/u.exec(heading)?.[1];
    headings.push({
      heading,
      anchor,
      href: topic ? `/cli/reference/${topic}#${anchor}` : `/cli/reference#${anchor}`,
    });
  }
  cachedCliIndex = headings;
  return headings;
}

function resolveCliRef(command) {
  const headings = loadCliIndex();
  const normalized = command.trim();
  const exact = headings.find((entry) => entry.heading === normalized);
  if (exact) return exact;
  const withArgs = headings.find(
    (entry) =>
      entry.heading.startsWith(`${normalized} `) &&
      /^[A-Z[<]/u.test(entry.heading.slice(normalized.length + 1)),
  );
  if (withArgs) return withArgs;
  throw new Error(
    `Interface example references unknown CLI command "${command}" (not found in generated/cli/index.md).`,
  );
}

function resolveOperationRef(operationId) {
  const index = loadOpenApiIndex();
  const op = index.get(operationId);
  if (!op) {
    throw new Error(
      `Interface example references unknown OpenAPI operationId "${operationId}" (not found in generated/openapi/api.json).`,
    );
  }
  return op;
}

/**
 * Centralized catalog of canonical CLI, REST API, MCP, and TypeScript SDK
 * examples across Spacefast docs.
 *
 * Every entry binds to real generated contracts:
 * - `operationId` resolves method, path, API reference route, MCP schema link,
 *   and SDK operation link from `generated/openapi/api.json`.
 * - `cli.command` resolves the exact built anchor in `generated/cli/index.md`.
 */
export const INTERFACE_EXAMPLES = {
  "create-space": {
    title: "Create a Space",
    operationId: "createSpace",
    cli: {
      command: "sf spaces create",
      code: `sf spaces create --name "Quiet Harbor" --slug quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"teamId":"team_example","slug":"quiet-harbor","title":"Quiet Harbor","access":"private"}'`,
    },
    mcp: {
      args: {
        body: {
          teamId: "team_example",
          slug: "quiet-harbor",
          title: "Quiet Harbor",
          access: "private",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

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
});`,
    },
  },

  publish: {
    title: "Publish files to a Space",
    operationId: "createPublish",
    cli: {
      command: "sf publish",
      code: `sf publish ./dist --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST "https://api.spacefast.com/v1/publish?async=1" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Idempotency-Key: 01J8ZQ7WYX3M4N5P6R7S8T9V0W" \\
  -F "spaceId=spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" \\
  -F "files=@index.html"`,
    },
    mcp: {
      tool: "publish",
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        requestId: "01J8ZQ7WYX3M4N5P6R7S8T9V0W",
        files: [{ path: "index.html", content: "<h1>Hello Spacefast</h1>" }],
        description: "Publish production build",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";
import { publishDirect } from "@spacefast/sdk/publish";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const receipt = await publishDirect(client, {
  spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
  files: [{ path: "index.html", content: "<h1>Hello Spacefast</h1>" }],
});`,
    },
  },

  "versions-list": {
    title: "List versions for a Space",
    operationId: "listSpaceVersions",
    cli: {
      command: "sf versions list",
      code: `sf versions list --space quiet-harbor --limit 20`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/versions?limit=20" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        limit: 20,
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const versions = await client.get("/v1/spaces/{spaceId}/versions", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { limit: 20 },
});`,
    },
  },

  "versions-promote": {
    title: "Promote or roll back a version",
    operationId: "promoteSpaceVersion",
    cli: {
      command: "sf promote",
      code: `sf promote ver_8c1d2e3f4a5b6c7d --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/versions/ver_8c1d2e3f4a5b6c7d/promote \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: 01J8ZQ7WYX3M4N5P6R7S8T9V0W" \\
  -d '{"channel":"live"}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        versionId: "ver_8c1d2e3f4a5b6c7d",
        body: {
          channel: "live",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const promoted = await client.post("/v1/spaces/{spaceId}/versions/{versionId}/promote", {
  path: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    versionId: "ver_8c1d2e3f4a5b6c7d",
  },
  body: { channel: "live" },
  idempotencyKey: crypto.randomUUID(),
});`,
    },
  },

  "channels-set": {
    title: "Set a channel promotion policy",
    operationId: "updateSpaceChannel",
    cli: {
      command: "sf channels set",
      code: `sf channels set live --promotion manual --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X PATCH https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/channels/live \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"promotion":"manual"}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        name: "live",
        body: {
          promotion: "manual",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

await client.patch("/v1/spaces/{spaceId}/channels/{name}", {
  path: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    name: "live",
  },
  body: { promotion: "manual" },
});`,
    },
  },

  "git-connect": {
    title: "Connect a Git repository to a Space",
    operationId: "createSpaceSourceConnection",
    cli: {
      command: "sf git connect",
      code: `sf git connect --space quiet-harbor --repository acme/quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/source/connection \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"repositoryFullName":"acme/quiet-harbor","productionBranch":"main","autoDeployProduction":true}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        body: {
          repositoryFullName: "acme/quiet-harbor",
          productionBranch: "main",
          autoDeployProduction: true,
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const connection = await client.post("/v1/spaces/{spaceId}/source/connection", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: {
    repositoryFullName: "acme/quiet-harbor",
    productionBranch: "main",
    autoDeployProduction: true,
  },
});`,
    },
  },

  "builds-list": {
    title: "List builds for a Space",
    operationId: "listSpaceBuilds",
    cli: {
      command: "sf builds list",
      code: `sf builds list --space quiet-harbor --limit 20`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/builds?limit=20" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        limit: 20,
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const builds = await client.get("/v1/spaces/{spaceId}/builds", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { limit: 20 },
});`,
    },
  },

  "env-set": {
    title: "Set an environment variable",
    operationId: "setSpaceVariable",
    cli: {
      command: "sf env set",
      code: `sf env set API_ORIGIN https://api.example.com --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X PUT https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/variables/API_ORIGIN \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"value":"https://api.example.com","secret":false}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        name: "API_ORIGIN",
        body: {
          value: "https://api.example.com",
          secret: false,
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

await client.put("/v1/spaces/{spaceId}/variables/{name}", {
  path: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    name: "API_ORIGIN",
  },
  body: {
    value: "https://api.example.com",
    secret: false,
  },
});`,
    },
  },

  "database-inspect": {
    title: "Inspect a Space database",
    operationId: "getSpaceDatabase",
    cli: {
      command: "sf db",
      code: `sf db --space quiet-harbor`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/db \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const db = await client.get("/v1/spaces/{spaceId}/db", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});`,
    },
  },

  "app-users-list": {
    title: "List app user accounts on a Space",
    operationId: "listSpaceUsers",
    cli: {
      command: "sf api",
      code: `sf api GET /v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/users`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/users?perPage=50" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: null,
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const users = await client.get("/v1/spaces/{spaceId}/users", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { perPage: 50 },
});`,
    },
  },

  "storage-list": {
    title: "List objects in Space storage",
    operationId: "listSpaceStorageObjects",
    cli: {
      command: "sf storage list",
      code: `sf storage list --space quiet-harbor`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/storage?limit=50" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        limit: 50,
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const objects = await client.get("/v1/spaces/{spaceId}/storage", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { limit: 50 },
});`,
    },
  },

  "connectors-list": {
    title: "List team connectors",
    operationId: "listConnectors",
    cli: {
      command: "sf connectors list",
      code: `sf connectors list --team team_example`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/connectors?team=team_example" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: null,
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const connectors = await client.get("/v1/connectors", {
  query: { team: "team_example" },
});`,
    },
  },

  "crons-run": {
    title: "Run a scheduled job on demand",
    operationId: "runSpaceCron",
    cli: {
      command: "sf crons run",
      code: `sf crons run /api/digest --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/crons/run \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"target":"/api/digest"}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        body: {
          target: "/api/digest",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const run = await client.post("/v1/spaces/{spaceId}/crons/run", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: { target: "/api/digest" },
});`,
    },
  },

  "wordpress-wp-cli": {
    title: "Run an allowlisted WP-CLI command",
    operationId: "runSpaceWpCliCommand",
    cli: {
      command: "sf app wp",
      code: `sf app wp --space quiet-harbor -- post list --format=json`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/wp-cli \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"args":["post","list","--format=json"]}'`,
    },
    mcp: null,
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const output = await client.post("/v1/spaces/{spaceId}/wp-cli", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: { args: ["post", "list", "--format=json"] },
});`,
    },
  },

  "apply-changes": {
    title: "Apply saved runtime changes",
    operationId: "applySpaceRuntimeChanges",
    cli: {
      command: "sf apply",
      code: `sf apply --space quiet-harbor --wait`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/apply \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const result = await client.post("/v1/spaces/{spaceId}/apply", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: {},
});`,
    },
  },

  "domains-add": {
    title: "Attach a custom domain to a Space",
    operationId: "addSpaceCustomDomain",
    cli: {
      command: "sf domains add",
      code: `sf domains add example.com --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/domains \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"example.com","primary":true}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        body: {
          name: "example.com",
          primary: true,
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const domain = await client.post("/v1/spaces/{spaceId}/domains", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: { name: "example.com", primary: true },
});`,
    },
  },

  "domains-register": {
    title: "Register a domain",
    operationId: "purchaseDomain",
    cli: {
      command: "sf domains registration purchase",
      code: `sf domains registration purchase example.dev`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/domains/purchases \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"teamId":"team_example","contactId":"cnt_example","domains":[{"name":"example.dev","period":1}]}'`,
    },
    mcp: {
      args: {
        body: {
          teamId: "team_example",
          contactId: "cnt_example",
          domains: [{ name: "example.dev", period: 1 }],
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const purchase = await client.post("/v1/domains/purchases", {
  body: {
    teamId: "team_example",
    contactId: "cnt_example",
    domains: [{ name: "example.dev", period: 1 }],
  },
});`,
    },
  },

  "domains-verify": {
    title: "Verify domain DNS records",
    operationId: "verifyDomain",
    cli: {
      command: "sf domains check",
      code: `sf domains check example.com`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/domains/dom_example/verify \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        domainId: "dom_example",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const status = await client.post("/v1/domains/{domainId}/verify", {
  path: { domainId: "dom_example" },
});`,
    },
  },

  "domains-dns-replace": {
    title: "Replace blocking DNS records on a Space domain",
    operationId: "replaceSpaceCustomDomainDnsRecords",
    cli: {
      command: "sf domains dns replace",
      code: `sf domains dns replace example.com --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/domains/dom_example/dns/replace \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        domainId: "dom_example",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

await client.post("/v1/spaces/{spaceId}/domains/{domainId}/dns/replace", {
  path: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    domainId: "dom_example",
  },
  body: {},
});`,
    },
  },

  "domains-transfer": {
    title: "Start a domain registration transfer",
    operationId: "createDomainRegistrationAction",
    cli: {
      command: "sf domains registration transfer-in",
      code: `sf domains registration transfer-in example.com`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/domains/dom_example/registration \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"action":"transfer_in","authCode":"EPP-AUTH-CODE","contactId":"cnt_example"}'`,
    },
    mcp: {
      args: {
        domainId: "dom_example",
        body: {
          action: "transfer_in",
          authCode: "EPP-AUTH-CODE",
          contactId: "cnt_example",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const transfer = await client.post("/v1/domains/{domainId}/registration", {
  path: { domainId: "dom_example" },
  body: {
    action: "transfer_in",
    authCode: "EPP-AUTH-CODE",
    contactId: "cnt_example",
  },
});`,
    },
  },

  "runtime-status": {
    title: "Inspect Space runtime status",
    operationId: "getSpaceRuntime",
    cli: {
      command: "sf runtime status",
      code: `sf runtime status --space quiet-harbor`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/runtime \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const runtime = await client.get("/v1/spaces/{spaceId}/runtime", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});`,
    },
  },

  "routing-summary": {
    title: "Inspect compiled routing rules for a version",
    operationId: "getSpaceVersionRoutingSummary",
    cli: {
      command: "sf routing inspect",
      code: `sf routing inspect --routing ./dist --url /docs/old`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/versions/ver_8c1d2e3f4a5b6c7d/routing-summary \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        versionId: "ver_8c1d2e3f4a5b6c7d",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const summary = await client.get("/v1/spaces/{spaceId}/versions/{versionId}/routing-summary", {
  path: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    versionId: "ver_8c1d2e3f4a5b6c7d",
  },
});`,
    },
  },

  "routing-compute": {
    title: "Compute effective Space routing",
    operationId: "computeSpaceRouting",
    cli: {
      command: "sf routing compute",
      code: `sf routing compute --space quiet-harbor`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/routing/compute \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const routing = await client.get("/v1/spaces/{spaceId}/routing/compute", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});`,
    },
  },

  "share-update": {
    title: "Update Space general access",
    operationId: "updateSpaceShare",
    cli: {
      command: "sf share grant",
      code: `sf share grant --to public --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X PATCH https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/share \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"expectedRevision":3,"general":{"level":"public"}}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        body: {
          expectedRevision: 3,
          general: { level: "public" },
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

await client.patch("/v1/spaces/{spaceId}/share", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: {
    expectedRevision: 3,
    general: { level: "public" },
  },
});`,
    },
  },

  "comments-list": {
    title: "List Space comment threads",
    operationId: "listSpaceComments",
    cli: {
      command: "sf comments list",
      code: `sf comments list --space quiet-harbor --status open`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/comments?status=open" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        status: "open",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const threads = await client.get("/v1/spaces/{spaceId}/comments", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { status: "open" },
});`,
    },
  },

  "logs-runtime": {
    title: "Read Space runtime logs",
    operationId: "listSpaceRuntimeLogs",
    cli: {
      command: "sf logs",
      code: `sf logs quiet-harbor runtime --limit 50`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/logs/runtime?limit=50" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        limit: 50,
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const logs = await client.get("/v1/spaces/{spaceId}/logs/runtime", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { limit: 50 },
});`,
    },
  },

  "analytics-read": {
    title: "Read Space analytics",
    operationId: "getSpaceAnalytics",
    cli: {
      command: "sf analytics",
      code: `sf analytics --space quiet-harbor --window 7d`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/analytics?window=7d" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        window: "7d",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const stats = await client.get("/v1/spaces/{spaceId}/analytics", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { window: "7d" },
});`,
    },
  },

  "activity-list": {
    title: "List Space activity events",
    operationId: "listSpaceActivity",
    cli: {
      command: "sf activity",
      code: `sf activity --space quiet-harbor`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/activity?limit=50" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        limit: 50,
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const events = await client.get("/v1/spaces/{spaceId}/activity", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { limit: 50 },
});`,
    },
  },

  "exports-create": {
    title: "Export team activity as CSV",
    operationId: "createTeamActivityExport",
    cli: {
      command: "sf api",
      code: `sf api POST /v1/teams/team_example/activity/exports --input '{"spaceId":"spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c"}'`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/teams/team_example/activity/exports \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"spaceId":"spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c"}'`,
    },
    mcp: {
      args: {
        teamId: "team_example",
        body: {
          spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const job = await client.post("/v1/teams/{teamId}/activity/exports", {
  path: { teamId: "team_example" },
  body: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});`,
    },
  },

  "space-transfer": {
    title: "Request a Space transfer",
    operationId: "createSpaceTransfer",
    cli: {
      command: "sf spaces transfer",
      code: `sf spaces transfer team_destination --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/space-transfers \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"spaceId":"spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c","to":{"principalType":"team","principalId":"team_destination"}}'`,
    },
    mcp: {
      args: {
        body: {
          spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
          to: { principalType: "team", principalId: "team_destination" },
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const transfer = await client.post("/v1/space-transfers", {
  body: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    to: { principalType: "team", principalId: "team_destination" },
  },
});`,
    },
  },

  "sso-oauth-app": {
    title: "Create a Sign in with Spacefast OAuth app",
    operationId: "createOAuthApp",
    cli: {
      command: "sf oauth-apps create",
      code: `sf oauth-apps create --name "Acme Portal" --redirect-uri https://app.example.com/callback`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/teams/team_example/oauth-apps \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Acme Portal","redirectUris":["https://app.example.com/callback"]}'`,
    },
    mcp: {
      args: {
        teamId: "team_example",
        body: {
          name: "Acme Portal",
          redirectUris: ["https://app.example.com/callback"],
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const app = await client.post("/v1/teams/{teamId}/oauth-apps", {
  path: { teamId: "team_example" },
  body: {
    name: "Acme Portal",
    redirectUris: ["https://app.example.com/callback"],
  },
});`,
    },
  },

  "security-rules": {
    title: "List Space traffic and firewall rules",
    operationId: "listSpaceTrafficRules",
    cli: {
      command: "sf rules list",
      code: `sf rules list --space quiet-harbor`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/rules \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const rules = await client.get("/v1/spaces/{spaceId}/rules", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});`,
    },
  },

  "feedback-send": {
    title: "Send product feedback",
    operationId: "createFeedback",
    cli: {
      command: "sf feedback",
      code: `sf feedback --category docs --message "Add an SDK example for tags"`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/feedback \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"category":"docs","message":"Add an SDK example for tags"}'`,
    },
    mcp: {
      args: {
        body: {
          category: "docs",
          message: "Add an SDK example for tags",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

await client.post("/v1/feedback", {
  body: {
    category: "docs",
    message: "Add an SDK example for tags",
  },
});`,
    },
  },

  "tags-apply": {
    title: "Apply declarative tag configuration",
    operationId: "applySpaceTagConfig",
    cli: {
      command: "sf tags apply",
      code: `sf tags apply ./tags.json --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/tags/apply \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"config":{"tags":[]},"title":"Add analytics tag","releaseEnvironment":"production"}'`,
    },
    mcp: {
      args: {
        spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
        body: {
          config: { tags: [] },
          title: "Add analytics tag",
          releaseEnvironment: "production",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

await client.post("/v1/spaces/{spaceId}/tags/apply", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: {
    config: { tags: [] },
    title: "Add analytics tag",
    releaseEnvironment: "production",
  },
});`,
    },
  },

  "api-keys-create": {
    title: "Create a scoped API key",
    operationId: "createApiKey",
    cli: {
      command: "sf api-keys create",
      code: `sf api-keys create --name "CI publish" --preset ci_deploy`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/api-keys \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"CI publish","scope":{"kind":"team","teamId":"team_example"},"permissions":["spaces:read","spaces:publish"]}'`,
    },
    mcp: {
      args: {
        body: {
          name: "CI publish",
          scope: { kind: "team", teamId: "team_example" },
          permissions: ["spaces:read", "spaces:publish"],
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const key = await client.post("/v1/api-keys", {
  body: {
    name: "CI publish",
    scope: { kind: "team", teamId: "team_example" },
    permissions: ["spaces:read", "spaces:publish"],
  },
});`,
    },
  },

  "teams-create": {
    title: "Create a team",
    operationId: "createTeam",
    cli: {
      command: "sf teams create",
      code: `sf teams create "Acme Engineering"`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/teams \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Acme Engineering","slug":"acme-eng"}'`,
    },
    mcp: {
      args: {
        body: {
          name: "Acme Engineering",
          slug: "acme-eng",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const team = await client.post("/v1/teams", {
  body: { name: "Acme Engineering", slug: "acme-eng" },
});`,
    },
  },

  "subteams-create": {
    title: "Create an Enterprise subteam",
    operationId: "createSubTeam",
    cli: {
      command: "sf teams subteams create NAME",
      code: `sf teams subteams create "Platform" --team team_example`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/teams/team_example/subteams \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Platform"}'`,
    },
    mcp: {
      args: {
        teamId: "team_example",
        body: {
          name: "Platform",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const subteam = await client.post("/v1/teams/{teamId}/subteams", {
  path: { teamId: "team_example" },
  body: { name: "Platform" },
});`,
    },
  },

  "billing-read": {
    title: "Read team billing details",
    operationId: "getTeamBilling",
    cli: {
      command: "sf billing card",
      code: `sf billing card --team team_example`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/teams/team_example/billing \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        teamId: "team_example",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const billing = await client.get("/v1/teams/{teamId}/billing", {
  path: { teamId: "team_example" },
});`,
    },
  },

  "usage-read": {
    title: "Read team usage and spend",
    operationId: "getUsage",
    cli: {
      command: "sf usage",
      code: `sf usage --team team_example`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/teams/team_example/usage \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        teamId: "team_example",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const usage = await client.get("/v1/teams/{teamId}/usage", {
  path: { teamId: "team_example" },
});`,
    },
  },

  "identity-connections-create": {
    title: "Create a team OIDC identity connection",
    operationId: "createTeamIdentityConnection",
    cli: {
      command: "sf share identity create",
      code: `sf share identity create --type oidc --name "Okta" --issuer https://acme.okta.com --client-id 0oa_example --client-secret "$OIDC_CLIENT_SECRET"`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/teams/team_example/identity-connections \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"type":"oidc","name":"Okta","issuer":"https://acme.okta.com","clientId":"0oa_example","clientSecret":"replace_me"}'`,
    },
    mcp: {
      args: {
        teamId: "team_example",
        body: {
          type: "oidc",
          name: "Okta",
          issuer: "https://acme.okta.com",
          clientId: "0oa_example",
          clientSecret: "replace_me",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const connection = await client.post("/v1/teams/{teamId}/identity-connections", {
  path: { teamId: "team_example" },
  body: {
    type: "oidc",
    name: "Okta",
    issuer: "https://acme.okta.com",
    clientId: "0oa_example",
    clientSecret: "replace_me",
  },
});`,
    },
  },

  "auto-enroll-create": {
    title: "Add a team auto-enroll domain",
    operationId: "createTeamAutoEnrollEntry",
    cli: {
      command: "sf api",
      code: `sf api POST /v1/teams/team_example/auto-enroll --input '{"kind":"domain","value":"example.com"}'`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/teams/team_example/auto-enroll \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"kind":"domain","value":"example.com"}'`,
    },
    mcp: {
      args: {
        teamId: "team_example",
        body: {
          kind: "domain",
          value: "example.com",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

await client.post("/v1/teams/{teamId}/auto-enroll", {
  path: { teamId: "team_example" },
  body: { kind: "domain", value: "example.com" },
});`,
    },
  },

  "space-claim": {
    title: "Claim an anonymous Space",
    operationId: "claimSpace",
    cli: {
      command: "sf spaces claim",
      code: `sf spaces claim --space quiet-harbor`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/claim \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"key":"sfc_example_space_key","teamId":"team_example"}'`,
    },
    mcp: null,
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const claimed = await client.post("/v1/claim", {
  body: {
    key: "sfc_example_space_key",
    teamId: "team_example",
  },
});`,
    },
  },

  "domain-research": {
    title: "Check domain availability",
    operationId: "getDomainAvailability",
    cli: {
      command: "sf api",
      code: `sf api GET "/v1/domains/research/availability?domain=quiet-harbor.dev"`,
    },
    api: {
      code: `curl -sS "https://api.spacefast.com/v1/domains/research/availability?domain=quiet-harbor.dev" \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        domain: "quiet-harbor.dev",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const availability = await client.get("/v1/domains/research/availability", {
  query: { domain: "quiet-harbor.dev" },
});`,
    },
  },

  "approvals-get": {
    title: "Inspect an agent approval request",
    operationId: "getApproval",
    cli: {
      command: "sf api",
      code: `sf api GET /v1/approvals/apr_example`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/approvals/apr_example \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: null,
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const approval = await client.get("/v1/approvals/{approvalId}", {
  path: { approvalId: "apr_example" },
});`,
    },
  },

  "design-system-read": {
    title: "Read a team design system",
    operationId: "getTeamDesignSystem",
    cli: {
      command: "sf api",
      code: `sf api GET /v1/teams/team_example/design-system`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/teams/team_example/design-system \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        teamId: "team_example",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const designSystem = await client.get("/v1/teams/{teamId}/design-system", {
  path: { teamId: "team_example" },
});`,
    },
  },

  "team-memories-create": {
    title: "Save a team memory",
    operationId: "createTeamMemory",
    cli: {
      command: "sf api",
      code: `sf api POST /v1/teams/team_example/memories --input '{"title":"Voice","body":"Keep copy direct.","category":"voice"}'`,
    },
    api: {
      code: `curl -sS -X POST https://api.spacefast.com/v1/teams/team_example/memories \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Voice","body":"Keep copy direct.","category":"voice"}'`,
    },
    mcp: {
      args: {
        teamId: "team_example",
        body: {
          title: "Voice",
          body: "Keep copy direct.",
          category: "voice",
        },
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const memory = await client.post("/v1/teams/{teamId}/memories", {
  path: { teamId: "team_example" },
  body: {
    title: "Voice",
    body: "Keep copy direct.",
    category: "voice",
  },
});`,
    },
  },

  "team-skills-list": {
    title: "List team skills",
    operationId: "listTeamSkills",
    cli: {
      command: "sf api",
      code: `sf api GET /v1/teams/team_example/skills`,
    },
    api: {
      code: `curl -sS https://api.spacefast.com/v1/teams/team_example/skills \\
  -H "Authorization: Bearer $SPACEFAST_API_KEY"`,
    },
    mcp: {
      args: {
        teamId: "team_example",
      },
    },
    sdk: {
      code: `import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const skills = await client.get("/v1/teams/{teamId}/skills", {
  path: { teamId: "team_example" },
});`,
    },
  },
};

export function listInterfaceExampleIds() {
  return Object.keys(INTERFACE_EXAMPLES);
}

export function resolveInterfaceExample(id) {
  const entry = INTERFACE_EXAMPLES[id];
  if (!entry) {
    throw new Error(
      `Unknown InterfaceExamples id "${id}". Add it to scripts/interface-examples.mjs.`,
    );
  }

  const op = resolveOperationRef(entry.operationId);
  const cliRef = resolveCliRef(entry.cli.command);
  const hasMcp = entry.mcp !== null;
  const mcpToolName = hasMcp ? (entry.mcp.tool ?? op.operationId) : null;
  const builtinMcp = mcpToolName ? BUILTIN_MCP_TOOLS.get(mcpToolName) : null;

  const mcpCode = hasMcp
    ? (entry.mcp.code ??
        JSON.stringify(
          {
            tool: mcpToolName,
            arguments: entry.mcp.args ?? {},
          },
          null,
          2,
        ))
    : null;

  const cliRefs = [{ label: `CLI reference: ${cliRef.heading}`, href: cliRef.href }];
  const apiRefs = [{ label: `API reference: ${op.method} ${op.path}`, href: op.href }];
  const mcpRefs = !hasMcp
    ? []
    : builtinMcp
      ? [
          { label: builtinMcp.label, href: builtinMcp.href },
          { label: `Underlying API: ${op.operationId}`, href: op.href },
        ]
      : [
          { label: "MCP server reference", href: "/agents/mcp-server#available-tools" },
          { label: `Tool schema: ${mcpToolName}`, href: op.href },
        ];
  const sdkRefs = [
    { label: "TypeScript SDK reference", href: "/api/sdk" },
    { label: `API operation: ${op.method} ${op.path}`, href: op.href },
  ];

  const allRefs = [
    { surface: "CLI", label: cliRef.heading, href: cliRef.href },
    { surface: "API", label: `${op.method} ${op.path}`, href: op.href },
    ...(hasMcp
      ? [
          {
            surface: "MCP",
            label: mcpToolName,
            href: builtinMcp ? builtinMcp.href : "/agents/mcp-server#available-tools",
          },
        ]
      : []),
    { surface: "JS SDK", label: "@spacefast/sdk", href: "/api/sdk" },
  ];

  return {
    id,
    title: entry.title,
    operation: op,
    cliRef,
    mcpToolName,
    allRefs,
    surfaces: [
      {
        key: "cli",
        label: "CLI",
        lang: "bash",
        code: entry.cli.code.trim(),
        refs: cliRefs,
      },
      {
        key: "api",
        label: "API",
        lang: "bash",
        code: entry.api.code.trim(),
        refs: apiRefs,
      },
      ...(hasMcp
        ? [
            {
              key: "mcp",
              label: "MCP",
              lang: "json",
              code: mcpCode.trim(),
              refs: mcpRefs,
            },
          ]
        : []),
      {
        key: "sdk",
        label: "JS SDK",
        lang: "ts",
        code: entry.sdk.code.trim(),
        refs: sdkRefs,
      },
    ],
  };
}

function prefixBase(href, base) {
  if (!base || href.startsWith("http://") || href.startsWith("https://")) return href;
  return `${base.replace(/\/$/u, "")}${href}`;
}

export function interfaceExamplesMarkdown(id, base = "") {
  const resolved = resolveInterfaceExample(id);
  const blocks = resolved.surfaces.map((surface) => {
    const links = surface.refs
      .map((ref) => `[${ref.label}](${prefixBase(ref.href, base)})`)
      .join(" · ");
    return `#### ${surface.label}\n\n\`\`\`${surface.lang}\n${surface.code}\n\`\`\`\n\nReference: ${links}`;
  });
  return blocks.join("\n\n");
}
