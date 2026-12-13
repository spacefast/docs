---
title: Upgrade guide
description: Update clients and migrate existing projects.
---

Upgrade `sf`, then check scripts that parse its receipts or rely on default Space access. Regenerate API clients from the current OpenAPI documents and refresh the tool list in each MCP client.

## Upgrade checklist

1. Run `npm install -g spacefast` or `brew upgrade spacefast`, then run `sf --version`. The npm install requires Node.js 22.19 or newer. Standalone binaries include the runtime. See the [CLI installation instructions](/cli).
2. Run `npm install @spacefast/sdk@latest` in each SDK project. Type-check the project and test publish, pagination, and error handling. Read the [SDK reference](/api/sdk).
3. Refresh MCP tools and rerun agent setup if the client still sends cached names. Use [Spacefast setup](https://spacefast.com/setup.md) or run `sf setup agent`.
4. Run `sf check` from the project root before publishing. Validate any config changes and verify access on a preview or test Space.
5. Regenerate REST bindings against [Spacefast OpenAPI](https://api.spacefast.com/openapi.json) or [Partner OpenAPI](https://api.spacefast.com/openapi.partner.json). Check each route, operation ID, required field, success status, and permission your integration uses.

## Spacefast REST API

### Replace deprecated operations

Each row gives the current migration for a legacy operation. A row with two verbs applies independently to each verb.

| Before | After |
| --- | --- |
| `GET /v1/me/approval-policy` (`getEffectiveApprovalPolicy`) | `GET /v1/approvals/policy` |
| `GET /v1/me/approval-rules` (`listStandingApprovalRules`) | `GET /v1/approvals/rules` |
| `POST /v1/me/approval-rules` (`createStandingApprovalRule`) | `POST /v1/approvals/rules` |
| `DELETE /v1/me/approval-rules/{ruleId}` (`revokeStandingApprovalRule`) | `DELETE /v1/approvals/rules/{ruleId}` |
| `GET` or `PUT /v1/me/grants/{grantId}/approval-policy` (`getGrantApprovalPolicyLegacy`, `setGrantApprovalPolicyLegacy`) | Keep the verb and call `/v1/me/grants/{grantId}/approvals/policy`. |
| `GET` or `PUT /v1/spaces/{spaceId}/approval-policy` (`getSpaceApprovalPolicyLegacy`, `setSpaceApprovalPolicyLegacy`) | Keep the verb and call `/v1/spaces/{spaceId}/approvals/policy`. |
| `GET` or `PUT /v1/teams/{teamId}/approval-policy` (`getTeamApprovalPolicyLegacy`, `setTeamApprovalPolicyLegacy`) | Keep the verb and call `/v1/teams/{teamId}/approvals/policy`. |
| `PATCH /v1/me/dashboard-preferences` (`updateDashboardPreferences`) | Call `PATCH /v1/me/preferences`. Omit keys to keep them. Send `null` to clear a key. Read current preferences from `GET /v1/me`. |
| `GET /v1/spaces/{spaceId}/usage` (`getSpaceUsage`) | Call `GET /v1/teams/{teamId}/usage?spaceId={spaceId}` (`getUsage`) and update the response parser. The legacy route sunsets on February 15, 2027. |
| `GET /v1/spaces/{spaceId}/data-sources` (`listSpaceDataSources`) | Existing Spaces can still read saved sources. For new WordPress connections, set the `WORDPRESS_URL` Space variable. |

Check older scripts for these retired app user operations. The current public API omits them and lists no direct replacements. Plan how existing users will [sign in](/users) and regain access to their records when you [migrate an older app](/guides/zero-migration).

| Legacy operation | Operation ID |
| --- | --- |
| `GET /v1/spaces/{spaceId}/users` | `listSpaceUsers` |
| `GET /v1/spaces/{spaceId}/users/{userId}` | `getSpaceUser` |
| `PATCH /v1/spaces/{spaceId}/users/{userId}` | `setSpaceUserSuspended` |
| `POST /v1/spaces/{spaceId}/users/{userId}/deletion` | `completeSpaceUserDeletion` |
| `GET /v1/spaces/{spaceId}/users/{userId}/sessions` | `listSpaceUserSessions` |
| `POST /v1/spaces/{spaceId}/users/{userId}/sessions/revoke` | `revokeSpaceUserSessions` |
| `GET /v1/spaces/{spaceId}/users/settings` | `getSpaceUsersSettings` |
| `PATCH /v1/spaces/{spaceId}/users/settings` | `updateSpaceUsersSettings` |

Log `Deprecation` (a structured date written as `@<unix-seconds>`), `Sunset` (an HTTP date when scheduled), and the `Link` with `rel="deprecation"`. In automated checks, `sf api --include` prints these headers to stderr. See [versioning and deprecations](/api/versioning).

For team and Space approval policy writes (`PUT /v1/teams/{teamId}/approvals/policy`, `PUT /v1/spaces/{spaceId}/approvals/policy`), pass the `revision` from the corresponding `GET` response as `expectedRevision`; a stale write returns `409` (`approval_policy_changed`). Legacy Work Mode writes (`PUT /v1/spaces/{spaceId}/work-mode`) accept `If-Match` with a strong `ETag` and return `412`, but `getSpaceWorkMode` and `setSpaceWorkMode` are deprecated and no longer listed in MCP—prefer `getApprovalPolicy`, `PUT /v1/spaces/{spaceId}/approvals/policy`, and `POST /v1/approvals/rules`. For human decisions, prefer `PATCH /v1/approvals/{approvalId}` over the compatibility approve and deny endpoints. On `409` or `412`, read the current settings before applying your edit again. On `approval_policy_blocked`, simulate the action through `POST /v1/approvals/policy/simulate` to identify the rule or pause. See [Approvals](/approvals).

### Update request and response handling

| Before | After |
| --- | --- |
| Legacy `/push-new/` or `/v1/anonymous-claim/*` calls | Start with the current [anonymous publish and claim flow](/agents/anonymous-and-claim). Keep the Space key and use the claim routes from the current contract. |
| Deployment reads and promotion scripts | Use version reads, finalize or promote through the version endpoints, and poll any returned operation until it reaches a terminal status. See the [API reference](/api/reference). |
| `links.resume` on a publish receipt | Follow `links.refresh` for more upload instructions. The old alias carries the same URL. |
| Version file `raw`, `content`, `direct-url`, `inline`, or `url-preview` helpers | List files with `GET /v1/spaces/{spaceId}/versions/{versionId}/files`. Use the sibling `files/links` endpoint for current file links. |
| A JSON receipt from API key or individual grant revocation | Handle `204` with an empty body. API key and feedback creation now declare `201`. Version creation can return `200` or `201`. |
| Global `/v1/environment` calls | Use the Space or team `variables` endpoints with the corresponding owner ID. |
| Old access policies, protection flags, invites, or service tokens | Read `GET /v1/spaces/{spaceId}/share` and manage Grants through `/v1/spaces/{spaceId}/share/entries`. Use Share Links, People, password credentials, machine credentials, or an identity connection as appropriate. See [Share](/share). |
| `access: "team"` or `newSpaceGrantPreset: "team"` | Write `private` for access by the owning team. Treat `team` as a legacy API input spelling where the current schema accepts it. |
| Every Space create or publish receipt has `access` | Handle an omitted field. `POST /v1/spaces` supports `capabilities: ["optional_access"]` for clients that handle receipts without a link. A publish receipt can omit `access` when there is no Open link. |
| Source and comparison lists read cursors from `data.pagination` | Send `Accept: application/json; spacefast-list-page=1` and read top-level `pagination`. Keep the header on subsequent page requests. The SDK, current CLI, and MCP request this shape. |
| Rollback assumes the saved routing rules | Set `refreshRewrites: false` to restore the saved version exactly. Rollback refreshes rewrites by default. |
| `thumbnail.sourceUrl` or Space `region` | Read `thumbnail.url` or `dataLocation`. Use a credential that can read Space content when fetching a private thumbnail. |
| `dataSources` and `defaultDataSource` in config writes | Set `WORDPRESS_URL` as a Space variable. Existing configuration can still be read through the legacy route. |
| `spaceId` for GitHub installation and repository lists | Pass `teamId` to `listGithubInstallations` and `listGithubInstallationRepositories`. |
| Team usage `usage` and `spaceStorage` fields | Read `limits` and `spaces[].storageBytes`. The compatibility fields are scheduled for removal on February 15, 2027. |
| Usage budget `workPausePercent` | Remove it from requests. New builds and Worker requests stop at 100% of budget. |
| `move` in domain verification, or `ownership.expiresAt` and `ownership.moveAvailable` | Prove ownership using the claim's TXT record. If you manage both Spaces, remove the domain from the first Space before adding it to the second. |
| A member sign-in `connectionId` points at an identity connection | Supply `issuer`, `clientId`, and `clientSecret` to `PUT /v1/teams/{teamId}/member-sign-in`. Use `enabled: false` to retain setup. `DELETE` removes setup. |
| `askDocs` sends a conversation to `POST /v1/docs/ask` | Send `question` and optional `path` to `POST /v1/docs/answer`. The conversation endpoint is now `continueDocsConversation`. |
| `includeCheckout`, `checkoutUnavailable`, mandatory `checkout`, or top-level billing `stripeCustomerId` and `subscription` | Read `purchase.confirmUrl` for required confirmation. Omit `includeCheckout`, handle a missing `checkout`, and remove reads of the retired fields. |

The page header applies to `listSpaceSourceCommits`, `listSpaceSourceTags`, `listSpaceSourceBranches`, `listSpaceSourceNotesRefs`, `listSpaceSourceWorkspaces`, `searchSpaceSourceFiles`, and `compareSpaceDeploymentVersions`. Without the header, those operations preserve the earlier shape. Responses vary on `Accept`.

Use a credential for the operation's audience and required scopes. An API key, deploy token, Space key, and OAuth access token each have different authority. Purchase with a signed-in user where required. A team API key cannot save registrant contacts or buy domains. For OAuth, request one resource per exchange and use a matching DPoP proof for a DPoP-bound refresh token. See [API authentication](/api/authentication).

Handle unknown response fields and enum values. Read successful JSON from `data` where the operation defines that envelope. Handle empty responses by status. For cursor lists, send back `pagination.nextCursor` until `hasMore` is false. Use the endpoint's own paging parameters for offset lists. Persist an `Idempotency-Key` across retries of the same supported mutation. For failures, branch on the problem `code` and keep the `requestId`. See [pagination](/api/pagination), [idempotency](/api/idempotency), and [API errors](/api/errors).

## Partner API

| Before | After |
| --- | --- |
| Import the general API contract in a partner client | Generate against [Partner OpenAPI](https://api.spacefast.com/openapi.partner.json). Account, team, onboarding, and dashboard operations from older snapshots can be absent. Check the current [Partner API reference](/platforms/api/reference) before calling them. |
| `addExternalPrincipalSpaceDomain` | Use `addSpaceCustomDomain` for `POST /v1/spaces/{spaceId}/domains`. |
| Domain registration updates send `contactId: null` | Omit `contactId` to keep the contact. Use a valid contact ID when changing it. |
| Customer IDs differ by letter case between your database, API requests, and JWTs | Use one stable lowercase external principal ID across all three. |
| Customer JWT handles customer administration | Use a tenant API key for customer management. Send a JSON body for lifecycle calls, even when it is `{}`. |
| Daily Space usage receipt | Filter `GET /v1/usage` by `spaceId` or `principalId`. Read hourly records, deduplicate by `usageRecordId`, and apply signed quantities and corrections without losing integer precision. |

The Partner API also deprecates the old Space usage, data source, and Space approval policy operations. For usage, switch to `GET /v1/usage?spaceId={spaceId}` (`listUsage`). Use the same Space approval policy paths shown above. Use a Space variable for new WordPress connections and plan the migration of older app accounts separately. See [Partner authentication](/platforms/partner-api) and [customer management](/platforms/partner-api/customers).

## Spacefast CLI

| Before | After |
| --- | --- |
| `-o` for team selection | Use `-T` or `--team`. |
| `sf create` | Use `sf spaces create` to create a Space or `sf init` to scaffold a local project. |
| `sf deployments` | Use `sf versions list`, `sf versions inspect`, `sf versions promote`, or `sf rollback`. |
| Pass a secret as a positional argument to `sf env set` | Omit the value and pass `--value-from-stdin`. New variables default to write-only. |
| `sf migrate URL` for a public site | Use the explicit `sf migrate site URL` form or keep the shorthand. Use `sf migrate app` for local app source. |
| `sf zero`, `sf wp`, or `sf users` scripts | Check the current CLI command list. Use `sf check`, `sf dev`, `sf build`, and `sf db` for the supported project tasks. See [WordPress commands](/wordpress) for supported uses of `sf wp` and [app sign-in](/users) for accounts. |
| `sf access show`, `sf access grant`, and `sf access logout-all` | Use `sf share show`, `sf share grant`, and `sf access sessions revoke`. |
| `sf share add EMAIL` or `sf password set` | Use `sf share people invite EMAIL` or `sf share password create`. |
| One machine credential for viewing and publishing | Use `sf share token` for visitor access and `sf deploy-tokens` for automation that publishes. |
| `sf channels ls` or older promotion aliases | Use `sf channels list`, `sf channels history`, and `sf channels set`. |
| Old firewall policy commands | Review [Traffic Rules](/traffic-rules). Use `sf rules list`, `sf rules validate`, and `sf rules test` to check rules before use. |
| `sf comments archive` and `sf comments unarchive` | Use `sf comments resolve` and `sf comments reopen`. |
| `sf builds get`, `sf builds ls`, or `sf builds refresh-upload` | Use `sf builds inspect`, `sf builds list`, or `sf builds upload refresh`. |
| `sf spaces get`, `sf spaces rm`, or `sf spaces export` | Use `sf spaces inspect`, `sf spaces archive`, or `sf spaces download` for the respective tasks. |
| `sf api-keys rm`, `sf env rm`, or `sf domains dns rm` | Use `sf api-keys revoke`, `sf env remove`, or `sf domains dns remove`. |
| `sf rules ls` or `sf rules rm` | Use `sf rules list` or `sf rules remove`. |
| `sf db export --out` | Use `sf db export --output`. |
| `sf init --runtime zero` | Use `sf init --template app` for a new SpacePress app. Use `sf init --dry-run` to inspect the files first. |
| `sf tags versions` | Use `sf tags revisions`. Review the current arguments for each revision and release command. |
| `sf domains check --move` | Use `sf domains check DOMAIN` and follow the TXT verification instructions. |
| `sf login --handoff` from MCP | Use the one-use code from `cli_login` with `sf login --device-code`. Log in again if a saved CLI credential has no issuing API recorded. |
| Publish with `--access team` | Use `--access private` for the owning team. For a public Space, pass `--access public` explicitly. |
| Read an Open link from every new publish receipt | Create a Share Link when you need one. New team Spaces default to private. Check your team defaults before a publish that creates a Space. |
| Parse a secret from every JSON receipt | Read `data` on stdout and `error` on stderr. Pass `--show-secret` only on commands that advertise it and keep the output out of logs. API key creation prints the new secret in human output and masks it in JSON. |
| Treat unknown commands as a general failure in standalone builds | Expect exit `2` for invalid input. Check the [CLI exit codes](/cli) for other failures. |
| Read the live version from `x-spacefast-version` | Use `sf fetch PATH --verify VERSION`. The CLI checks version health and supports the old response header on older Spaces. |

Use `sf init` to create a project and `sf add` to add a recipe to a project. Read the current command contracts for [database and logs](/cli), [OAuth apps](/cli/reference/oauth-apps#sf-oauth-apps), [billing](/cli/reference/billing#sf-billing-card), and [purchases](/cli/reference/purchases#sf-purchases-inspect-id). Check installed commands with `sf map --paths` before changing automation.

## Project configuration and runtimes

### Move serving configuration to TypeScript

You can keep `sf.jsonc` or migrate it to `spacefast.config.ts`. For the strict JSONC `version: 1` shape, move the values to their TypeScript keys and remove the JSON schema marker.

| Before | After |
| --- | --- |
| `serve.index` | `index` |
| `serve.spaFallback` | `fallback` |
| `serve.cleanUrls` | `cleanUrls` |
| `serve.directoryListing` | `listing` |
| `metadata` | `meta` |

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  cleanUrls: true,
  fallback: false,
});
```

Remove `runtime.database` and `runtime.fetch` if present. Use [queries and mutations from Workers](/guides/worker-actions). Existing direct `env.DB` calls work on live versions only. Outbound access depends on whether the Space has been claimed.

Keep the rest of your settings and the existing `.spacefast/space.json` link. Run `sf check` before removing the old config. TypeScript config takes precedence if both files exist. For raw uploads, send JSON-compatible config. To ship evaluated TypeScript config with a prebuilt archive, run:

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt
```

Remote builds detect their own settings unless you set them explicitly. Set `fallback: false` or publish with `--spa false` to turn off SPA fallback detection. See [project configuration](/config-file) and [publishing](/publish).

<a id="move-a-zero-or-typedpress-app-to-spacepress"></a>

### Move an older app to managed SpacePress

| Before | After |
| --- | --- |
| Local `content.managed` source | Preview with `sf migrate app --from content.managed --dry-run`, then run `sf migrate app --from content.managed`. The command writes a SpacePress posts collection. |
| A published capsule | Follow the [migration guide](/guides/zero-migration) to back up data and import the rows you need. Test on a preview or new Space before moving your domain. |
| `zero.config.ts` | Follow the [source conversion steps](/guides/zero-migration#move-a-zeroconfigts-app-with-sf-migrate-app). Move data and users separately. |
| `typedpress.config.ts` and `tp/` | Use `spacepress.config.ts` and `sp/`. Move files out of `tp/` before running the app migration. |
| App definitions in two config files | Keep app definitions in either the standalone `spacepress.config.ts` or the `app` block of `spacefast.config.ts`. |
| Connector roles declared in a capsule | Declare roles under `connectors` in project config. Use the `personal` role kind in place of `owner`. |
| Old context document endpoints | Read `GET /wp/v2/pages?slug=context&context=edit` and save with `POST /wp/v2/pages/{id}`. |

Both app migration commands convert source files. Export and import content, rows, and users separately.

If the API returns [`zero_upgrade_required`](/errors/zero_upgrade_required), the existing version keeps serving. Migrate the app before publishing another version.

For Wrangler projects, check the asset directory and Worker entry point together. With `assets.directory` configured, publish packages those assets and compiles `main` from the Wrangler project root. For server-rendered Next.js, check paths covered by `redirects()` and `rewrites()` in `next.config`. Those requests now reach the Worker. Use the current [framework instructions](/guides/frameworks) for Astro, Vite, and other framework build output.

## SDK, MCP, and hostnames

| Before | After |
| --- | --- |
| Generated path-derived SDK operation names | Regenerate from OpenAPI and use its current `operationId` values. For example, use `listSpaceVersions` in place of `getV1SpacesBySpaceIdVersions`. |
| Direct `uploadSessionFiles` call without `apiUrl` | Pass the API base URL configured on your transport. Use the destinations issued by that upload session. If you call `assertUploadDestination` directly, pass `named` from `uploadSessionDestinations(session)`. |
| MCP code mode, `search`, `execute`, or `?codemode=` | Refresh the tool list and call tools by their current operation IDs. Use `spacefast://skills/api` for calling instructions. For docs search use `searchDocs` and for a saved approval use `resume_execution`. |
| MCP `--mode`, daemon, HTTP, or status commands | Use `sf mcp` for local stdio or `sf mcp proxy` for a stdio connection to hosted MCP. See [MCP setup](/agents/mcp-server). |
| Space claim operations exposed as MCP tools | Use the claim link from the publish receipt to claim in a browser. Use `sf continue` after approval to exchange the saved Space key. |
| Hosted MCP connector gateway | Use On-Device MCP for the connector gateway. Hosted MCP and `sf mcp proxy` use the hosted tool catalog. |
| Saved API key in the Claude Desktop extension | Run `sign_in` once to approve device login. On `mcp_client_upgrade_required`, update the CLI or extension and reconnect. |
| Assumed signed-out access to `publish` | Honor the hosted connection's `access` or `groups` preset. Complete sign-in when the preset requires it. |
| Cached domain conversation tools | Send one brief to `searchDomains`. MCP no longer offers `continueDomainConversation`, `classifyDomainMessage`, or `continueDocsConversation`. |
| Older routing normalization | Keep hostname case folding ASCII and account for a trailing DNS dot. `normalizeHostname` is available from `@spacefast/common/utils/hostname`. The routing entry point still re-exports it. |
| Cached agent installer or old plugin setup | Fetch [Spacefast setup](https://spacefast.com/setup.md) or run `sf setup agent` to refresh setup instructions. |
| Construct all new live URLs under `view.fast` | Read the live URL from the receipt. New Spaces default to `space.fast`. Existing `view.fast` URLs keep serving. |

Documentation redirects from `/api/operations/*` lead to reference pages. Update documentation links separately from executable API requests, which use the method and path in OpenAPI.
