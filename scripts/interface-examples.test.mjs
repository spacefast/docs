import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  INTERFACE_EXAMPLES,
  interfaceExamplesMarkdown,
  listInterfaceExampleIds,
  resolveInterfaceExample,
} from "./interface-examples.mjs";

const openapi = JSON.parse(
  readFileSync(new URL("../generated/openapi/api.json", import.meta.url), "utf8"),
);

const openapiOps = new Map();
for (const [routePath, methods] of Object.entries(openapi.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (operation && typeof operation === "object" && operation.operationId) {
      openapiOps.set(operation.operationId, {
        method: method.toUpperCase(),
        path: routePath,
        operation,
      });
    }
  }
}

test("every centralized interface example resolves against generated OpenAPI and CLI contracts", () => {
  const ids = listInterfaceExampleIds();
  assert.ok(ids.length >= 30, `Expected at least 30 catalog entries, got ${ids.length}`);

  for (const id of ids) {
    const raw = INTERFACE_EXAMPLES[id];
    const resolved = resolveInterfaceExample(id);
    const hasMcp = raw.mcp !== null;

    assert.equal(
      resolved.surfaces.length,
      hasMcp ? 4 : 3,
      `${id} must expose ${hasMcp ? "CLI, API, MCP, and JS SDK" : "CLI, API, and JS SDK"}`,
    );
    assert.deepEqual(
      resolved.surfaces.map((s) => s.label),
      hasMcp ? ["CLI", "API", "MCP", "JS SDK"] : ["CLI", "API", "JS SDK"],
    );

    const op = openapiOps.get(raw.operationId);
    assert.ok(op, `${id}: operationId ${raw.operationId} missing from generated/openapi/api.json`);

    const params = op.operation.parameters ?? [];
    const allowedTopLevel = new Set(params.map((p) => p.name));
    const allowedQuery = new Set(params.filter((p) => p.in === "query").map((p) => p.name));
    const hasJsonBody = Boolean(op.operation.requestBody?.content?.["application/json"]);

    // API curl snippet must hit the real OpenAPI path stem and only valid query params
    const apiSurface = resolved.surfaces.find((s) => s.key === "api");
    const pathPattern = new RegExp(
      op.path
        .replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")
        .replace(/\\\{[^}]+\\\}/gu, "[^/\"'?\\s]+"),
      "u",
    );
    assert.match(
      apiSurface.code,
      pathPattern,
      `${id}: API curl snippet does not match OpenAPI path ${op.path}`,
    );
    const curlQueryMatch = apiSurface.code.match(/\?([A-Za-z0-9_=&%-]+)/u);
    if (curlQueryMatch) {
      for (const pair of curlQueryMatch[1].split("&")) {
        const key = pair.split("=")[0];
        assert.ok(
          allowedQuery.has(key),
          `${id}: API curl query param "${key}" not declared in OpenAPI (${[...allowedQuery].join(", ")})`,
        );
      }
    }

    // SDK snippet must import @spacefast/sdk and either use publishDirect or call the exact OpenAPI path template
    const sdkSurface = resolved.surfaces.find((s) => s.key === "sdk");
    assert.match(sdkSurface.code, /@spacefast\/sdk/u, `${id}: SDK snippet must import @spacefast/sdk`);
    if (!sdkSurface.code.includes("@spacefast/sdk/publish")) {
      assert.ok(
        sdkSurface.code.includes(`"${op.path}"`),
        `${id}: SDK snippet must reference exact OpenAPI path template "${op.path}"`,
      );
      const sdkMethod = op.method.toLowerCase();
      assert.ok(
        sdkSurface.code.includes(`client.${sdkMethod}(`),
        `${id}: SDK snippet must call client.${sdkMethod}(...)`,
      );
      const sdkQueryMatch = sdkSurface.code.match(/query:\s*\{([^}]+)\}/u);
      if (sdkQueryMatch) {
        for (const match of sdkQueryMatch[1].matchAll(/([A-Za-z0-9_]+)\s*:/gu)) {
          assert.ok(
            allowedQuery.has(match[1]),
            `${id}: SDK query param "${match[1]}" not declared in OpenAPI (${[...allowedQuery].join(", ")})`,
          );
        }
      }
    }

    // MCP snippet (when present) must parse as valid JSON and nest requestBody fields under body
    const mcpSurface = resolved.surfaces.find((s) => s.key === "mcp");
    if (hasMcp) {
      const parsedMcp = JSON.parse(mcpSurface.code);
      assert.equal(parsedMcp.tool, resolved.mcpToolName, `${id}: MCP tool mismatch`);
      assert.equal(typeof parsedMcp.arguments, "object", `${id}: MCP arguments must be an object`);
      if (parsedMcp.tool === raw.operationId) {
        for (const key of Object.keys(parsedMcp.arguments)) {
          if (key === "body" && hasJsonBody) {
            assert.equal(
              typeof parsedMcp.arguments.body,
              "object",
              `${id}: MCP body must be a nested object`,
            );
            continue;
          }
          assert.ok(
            allowedTopLevel.has(key),
            `${id}: MCP top-level argument "${key}" is not a declared OpenAPI parameter; nest requestBody fields under "body"`,
          );
        }
        if (hasJsonBody && op.operation.requestBody?.required) {
          assert.ok(
            "body" in parsedMcp.arguments,
            `${id}: MCP arguments must nest required JSON requestBody under "body"`,
          );
        }
      }
    } else {
      assert.equal(mcpSurface, undefined);
      assert.equal(resolved.mcpToolName, null);
    }

    // Every surface must have at least one reference link
    for (const surface of resolved.surfaces) {
      assert.ok(surface.refs.length > 0, `${id}/${surface.key}: missing reference link`);
      for (const ref of surface.refs) {
        assert.ok(ref.href.startsWith("/"), `${id}/${surface.key}: ref must be root-relative: ${ref.href}`);
      }
    }

    // Markdown export must contain all exposed surfaces and zero raw JSX
    const md = interfaceExamplesMarkdown(id, "/docs");
    assert.doesNotMatch(md, /<InterfaceExamples/u);
    assert.match(md, /#### CLI/u);
    assert.match(md, /#### API/u);
    if (hasMcp) assert.match(md, /#### MCP/u);
    else assert.doesNotMatch(md, /#### MCP/u);
    assert.match(md, /#### JS SDK/u);
    assert.match(md, /\/docs\/cli\/reference\/[a-z0-9-]+#/u);
    assert.match(md, /\/docs\/api\/reference\//u);
    assert.match(md, /\/docs\/api\/sdk/u);
  }
});

test("unknown interface example id throws a clear error", () => {
  assert.throws(() => resolveInterfaceExample("does-not-exist"), /Unknown InterfaceExamples id/u);
});

function walkMdx(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkMdx(full));
    else if (entry.isFile() && entry.name.endsWith(".mdx")) results.push(full);
  }
  return results;
}

test("every <InterfaceExamples id=... /> in content/ references a valid catalog entry", () => {
  const contentDir = fileURLToPath(new URL("../content", import.meta.url));
  const usedIds = new Set();
  for (const file of walkMdx(contentDir)) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/<InterfaceExamples\s+id="([^"]+)"\s*\/>/gu)) {
      const id = match[1];
      usedIds.add(id);
      assert.doesNotThrow(
        () => resolveInterfaceExample(id),
        `${path.relative(contentDir, file)} uses unknown InterfaceExamples id "${id}"`,
      );
    }
  }
  assert.ok(usedIds.size >= 30, `Expected at least 30 used catalog entries across content/, got ${usedIds.size}`);
});
