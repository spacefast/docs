---
title: MCP tools
description: Check which tools your connection exposes.
sidebar:
  order: 1
  label: MCP tools and views
---

Use this directory to choose a tool. Before sending a request, call `tools/list` on your connection and check its `inputSchema` and required scopes. Follow `nextCursor` when the server returns another page. Your client, account, tool filters and permissions can change which tools appear.

**Hosted** includes `sf mcp proxy`. **On-Device** means `sf mcp` runs locally. [Choose a connection](/agents/mcp-server#choose-a-connection) or [compare the CLI, HTTP, MCP, and SDK examples](/reference#follow-one-operation-across-interfaces).

## Try a read

Send these parameters to `tools/call` to list up to five Spaces accessible through a team. Check the returned Space ID before using it in another call.

```json
{
  "name": "listSpaces",
  "arguments": {
    "via": "team",
    "limit": 5
  }
}
```

With On-Device MCP and a CLI login, [find the account and describe its operation](/connectors#inspect-a-connected-tool) with `search_connector_tools` before executing it. Hosted MCP and `sf mcp proxy` omit this tool. For a paused operation, [resume the saved execution](/agents/mcp-server#approvals).

## Find a tool

This directory is a snapshot of the default client in `@spacefast/mcp 0.17.0`. If the list differs, follow `tools/list` for your connection. Links open the HTTP operation for fields and responses. Pass MCP arguments by name. A dash means the schema has no unconditional top-level requirement. A tool can still require one of several inputs, such as files or an upload ID for `publish`.

### Access

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `getTeamAccessDefaults` | [Get the team's Space access settings](/api/reference/access/getteamaccessdefaults) | Both | `teamId` |
| `setTeamAccessDefaults` | [Set the team's Space access settings](/api/reference/access/setteamaccessdefaults) | Both | `teamId` |

### Account

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `createApiKey` | [Create an API key](/api/reference/account/createapikey) | Both | `body` |
| `getAccount` | [Get your account, teams, and referenced Spaces](/api/reference/account/getaccount) | Both | — |
| `getApiKey` | [Get an API key](/api/reference/account/getapikey) | Both | `apiKeyId` |
| `getMe` | [Get the authenticated identity](/api/reference/account/getme) | Both | — |
| `getMySettings` | [Get your account settings](/api/reference/account/getmysettings) | Both | — |
| `listApiKeys` | [List a team's API keys](/api/reference/account/listapikeys) | Both | — |
| `listAuthMethods` | [List sign-in methods](/api/reference/account/listauthmethods) | Both | — |
| `listMySettingsRevisions` | [List your account settings revision history](/api/reference/account/listmysettingsrevisions) | Both | — |
| `listMyTeamInvitations` | [List your team invitations](/api/reference/account/listmyteaminvitations) | Both | — |
| `listMyTeamMembershipRequests` | [List your membership requests](/api/reference/account/listmyteammembershiprequests) | Both | — |
| `listNotifications` | [List notifications](/api/reference/account/listnotifications) | Both | — |
| `revokeApiKey` | [Revoke an API key](/api/reference/account/revokeapikey) | Both | `apiKeyId` |
| `updateApiKey` | [Update an API key](/api/reference/account/updateapikey) | Both | `apiKeyId` |
| `updateMySettings` | [Update or restore your account settings](/api/reference/account/updatemysettings) | Both | — |
| `updateNotifications` | [Update notification inbox state](/api/reference/account/updatenotifications) | Both | `body` |

### Activity

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `createTeamActivityExport` | [Export a team's activity as CSV](/api/reference/activity/createteamactivityexport) | Both | `teamId` |
| `createWebhook` | [Create a webhook](/api/reference/activity/createwebhook) | Both | `body` |
| `deleteWebhook` | [Delete a webhook](/api/reference/activity/deletewebhook) | Both | `webhookId` |
| `getOperation` | [Get an operation](/api/reference/activity/getoperation) | Both | `operationId` |
| `getSpaceAnalytics` | [Get a Space's analytics](/api/reference/activity/getspaceanalytics) | Both | `spaceId` |
| `getSpaceDiagnostics` | [Get a Space's diagnostics](/api/reference/activity/getspacediagnostics) | Both | `spaceId` |
| `getTeamActivityExport` | [Get a team activity export](/api/reference/activity/getteamactivityexport) | Both | `teamId`, `exportId` |
| `getWebhook` | [Get a webhook](/api/reference/activity/getwebhook) | Both | `webhookId` |
| `getWebhookDelivery` | [Get a webhook delivery](/api/reference/activity/getwebhookdelivery) | Both | `webhookId`, `deliveryId` |
| `listActivity` | [List activity events](/api/reference/activity/listactivity) | Both | — |
| `listOperations` | [List operations](/api/reference/activity/listoperations) | Both | — |
| `listSpaceAccessLogs` | [Read a Space's access logs](/api/reference/activity/listspaceaccesslogs) | Both | `spaceId` |
| `listSpaceActivity` | [List a Space's activity](/api/reference/activity/listspaceactivity) | Both | `spaceId` |
| `listSpaceEdgeLogs` | [Read a Space's edge logs](/api/reference/activity/listspaceedgelogs) | Both | `spaceId` |
| `listSpaceLogs` | [List a Space's request logs](/api/reference/activity/listspacelogs) | Both | `spaceId` |
| `listSpaceRuntimeLogs` | [Read a Space's runtime logs](/api/reference/activity/listspaceruntimelogs) | Both | `spaceId` |
| `listTeamActivity` | [List a team's activity](/api/reference/activity/listteamactivity) | Both | `teamId` |
| `listWebhookDeliveries` | [List a webhook's deliveries](/api/reference/activity/listwebhookdeliveries) | Both | `webhookId` |
| `listWebhooks` | [List webhooks](/api/reference/activity/listwebhooks) | Both | — |
| `redeliverWebhookDelivery` | [Redeliver a webhook event](/api/reference/activity/redeliverwebhookdelivery) | Both | `webhookId`, `deliveryId` |
| `rotateWebhook` | [Rotate a webhook's secret](/api/reference/activity/rotatewebhook) | Both | `webhookId` |
| `updateWebhook` | [Update a webhook](/api/reference/activity/updatewebhook) | Both | `webhookId` |

### Agent

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `getApprovalPolicy` | [Get your effective approval policy](/api/reference/agent/getapprovalpolicy) | Both | — |
| `getContext` | [Read the context of your token](/api/reference/agent/getcontext) | Both | — |
| `requestApproval` | [Request a user decision for an agent action](/api/reference/agent/requestapproval) | Both | `body` |
| `resumeAction` | [Resume a flow blocked on a human step](/api/reference/agent/resumeaction) | Both | `body` |
| `simulateApprovalPolicy` | [Simulate an approval policy check](/api/reference/agent/simulateapprovalpolicy) | Both | — |

### Builds

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `cancelBuild` | [Cancel a build](/api/reference/builds/cancelbuild) | Both | `buildId` |
| `createSpaceBuild` | [Create a build from a source archive or repository](/api/reference/builds/createspacebuild) | Both | `spaceId`, `body` |
| `getBuild` | [Get a build by id](/api/reference/builds/getbuild) | Both | `buildId` |
| `getBuildReceipt` | [Get an archive publish build receipt](/api/reference/builds/getbuildreceipt) | Both | `buildId` |
| `listBuildEvents` | [Read a build's lifecycle events, newest first](/api/reference/builds/listbuildevents) | Both | `buildId` |
| `listBuildLogs` | [List a build's log lines, newest first](/api/reference/builds/listbuildlogs) | Both | `buildId` |
| `listSpaceBuilds` | [List a Space's builds, newest first](/api/reference/builds/listspacebuilds) | Both | `spaceId` |
| `refreshBuildSourceUpload` | [Refresh a build's source upload instruction](/api/reference/builds/refreshbuildsourceupload) | Both | `buildId` |
| `retryBuild` | [Retry a build with the original immutable input and settings](/api/reference/builds/retrybuild) | Both | `buildId` |

### Client tools

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `cli_login` | Sign in the Spacefast CLI | Both | — |
| `get-design-import-job-status` | Check a Claude Design import | Hosted | `job_id` |
| `import-claude-design-from-url` | Import a Claude Design | Hosted | `url` |
| `operation_status` | Check a pending Spacefast publish | Both | — |
| `publish` | Publish files to Spacefast | Both | — |
| `resume_execution` | Continue a paused Spacefast task | Both | `executionId` |
| `search_connector_tools` | Search and use tools connected in Spacefast | On-Device | `action` |
| `sign_in` | Sign in to Spacefast | On-Device | — |

### Connectors

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `approveConnectorServingRequest` | [Approve a site-serving request](/api/reference/connectors/approveconnectorservingrequest) | On-Device | `requestId` |
| `checkConnectionHealth` | [Probe a connection](/api/reference/connectors/checkconnectionhealth) | On-Device | `connectionId` |
| `createConnection` | [Connect a connector](/api/reference/connectors/createconnection) | On-Device | `body` |
| `createConnectorPolicy` | [Create a policy rule](/api/reference/connectors/createconnectorpolicy) | On-Device | `body` |
| `deleteConnector` | [Remove a connector](/api/reference/connectors/deleteconnector) | On-Device | `connectorRef` |
| `deleteConnectorPolicy` | [Delete a policy rule](/api/reference/connectors/deleteconnectorpolicy) | On-Device | `policyRuleId` |
| `denyConnectorServingRequest` | [Deny a site-serving request](/api/reference/connectors/denyconnectorservingrequest) | On-Device | `requestId` |
| `detectConnectorSource` | [Detect what is behind a URL](/api/reference/connectors/detectconnectorsource) | On-Device | `body` |
| `disconnectConnection` | [Disconnect a connection](/api/reference/connectors/disconnectconnection) | On-Device | `connectionId` |
| `getConnection` | [Read one connection](/api/reference/connectors/getconnection) | On-Device | `connectionId` |
| `getConnector` | [Read one connector](/api/reference/connectors/getconnector) | On-Device | `connectorRef` |
| `getConnectorCatalog` | [Browse the connector catalog](/api/reference/connectors/getconnectorcatalog) | On-Device | — |
| `getConnectorCredentialGuidance` | [Get credential guidance for a provider](/api/reference/connectors/getconnectorcredentialguidance) | On-Device | `domain` |
| `getConnectorRun` | [Read one run](/api/reference/connectors/getconnectorrun) | On-Device | `runId` |
| `getConnectorServingRequest` | [Read a site-serving request](/api/reference/connectors/getconnectorservingrequest) | On-Device | `requestId` |
| `listConnections` | [List connections](/api/reference/connectors/listconnections) | On-Device | — |
| `listConnectorPolicies` | [List policy rules](/api/reference/connectors/listconnectorpolicies) | On-Device | — |
| `listConnectorRuns` | [List runs](/api/reference/connectors/listconnectorruns) | On-Device | — |
| `listConnectors` | [List a team's connectors](/api/reference/connectors/listconnectors) | On-Device | — |
| `listConnectorServingRequests` | [List site-serving requests](/api/reference/connectors/listconnectorservingrequests) | On-Device | — |
| `reconnectConnection` | [Reconnect an account](/api/reference/connectors/reconnectconnection) | On-Device | `connectionId` |
| `refreshConnection` | [Re-sync a connection's tools](/api/reference/connectors/refreshconnection) | On-Device | `connectionId` |
| `registerConnector` | [Register a connector](/api/reference/connectors/registerconnector) | On-Device | `body` |
| `resolveConnectorPolicy` | [Explain what would happen](/api/reference/connectors/resolveconnectorpolicy) | On-Device | `address` |
| `updateConnection` | [Update a connection](/api/reference/connectors/updateconnection) | On-Device | `connectionId` |
| `updateConnector` | [Update a connector](/api/reference/connectors/updateconnector) | On-Device | `connectorRef` |
| `updateConnectorPolicy` | [Change a policy rule's action](/api/reference/connectors/updateconnectorpolicy) | On-Device | `policyRuleId`, `body` |

### Database

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `createSpaceDatabaseRows` | [Add rows to a Space's database table](/api/reference/database/createspacedatabaserows) | Both | `spaceId`, `table`, `body` |
| `deleteSpaceDatabaseRows` | [Delete rows from a Space's database table](/api/reference/database/deletespacedatabaserows) | Both | `spaceId`, `table`, `body` |
| `getSpaceDatabase` | [Inspect a legacy app’s declared schema](/api/reference/database/getspacedatabase) | Both | `spaceId` |
| `getSpaceDatabaseDump` | [Export rows from a legacy app](/api/reference/database/getspacedatabasedump) | Both | `spaceId` |
| `getSpaceDatabaseExport` | [List exportable tables and the export schema fence](/api/reference/database/getspacedatabaseexport) | Both | `spaceId` |
| `getSpaceDatabaseExportPage` | [Read a complete database export page](/api/reference/database/getspacedatabaseexportpage) | Both | `spaceId`, `table`, `schemaHash` |
| `listSpaceDatabaseRows` | [Read rows from a Space's database table](/api/reference/database/listspacedatabaserows) | Both | `spaceId`, `table` |
| `listSpaceDatabaseTables` | [List a Space's database tables](/api/reference/database/listspacedatabasetables) | Both | `spaceId` |
| `migrateSpaceDatabase` | [Apply a legacy app’s schema migrations](/api/reference/database/migratespacedatabase) | Both | `spaceId` |
| `updateSpaceDatabaseRows` | [Change rows in a Space's database table](/api/reference/database/updatespacedatabaserows) | Both | `spaceId`, `table`, `body` |

### Docs

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `askDocs` | [Ask the Spacefast documentation](/api/reference/docs/askdocs) | Both | `body` |
| `getDocsPage` | [Read one documentation page](/api/reference/docs/getdocspage) | Both | `slug` |
| `listDocs` | [List the documentation index](/api/reference/docs/listdocs) | Both | — |
| `searchDocs` | [Search the published documentation](/api/reference/docs/searchdocs) | Both | — |

### Domains

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `addSpaceCustomDomain` | [Attach a custom domain](/api/reference/domains/addspacecustomdomain) | Both | `spaceId`, `body` |
| `applyDomainDnsRecordBatch` | Apply Domain DNS Record Batch | Both | `domainId` |
| `attachDomainDnsProviderZone` | Attach Domain DNS Provider Zone | Both | `domainId`, `body` |
| `checkDomainAvailabilityBatch` | [Check availability for many domains](/api/reference/domains/checkdomainavailabilitybatch) | Both | — |
| `createDomain` | [Add a domain to inventory](/api/reference/domains/createdomain) | Both | `body` |
| `createDomainContact` | [Save a registrant contact](/api/reference/domains/createdomaincontact) | Both | `body` |
| `createDomainDnsRecord` | Create Domain DNS Record | Both | `domainId`, `body` |
| `createDomainRegistrationAction` | [Register, renew, or transfer a domain](/api/reference/domains/createdomainregistrationaction) | Both | `domainId`, `body` |
| `deleteDomain` | [Delete a domain management record](/api/reference/domains/deletedomain) | Both | `domainId` |
| `deleteDomainDnsRecord` | Delete Domain DNS Record | Both | `domainId`, `recordId` |
| `deleteSpaceCustomDomain` | [Remove a custom domain](/api/reference/domains/deletespacecustomdomain) | Both | `spaceId`, `domainId` |
| `exportDomainDnsZone` | Export Domain DNS Zone | Both | `domainId` |
| `getDomain` | [Get a domain inventory record](/api/reference/domains/getdomain) | Both | `domainId` |
| `getDomainAvailability` | [Check a domain's availability](/api/reference/domains/getdomainavailability) | Both | — |
| `getDomainDiagnostics` | [Get domain diagnostics](/api/reference/domains/getdomaindiagnostics) | Both | `domainId` |
| `getDomainDnsCapabilities` | Get Domain DNS Capabilities | Both | `domainId` |
| `getDomainDnsOperation` | Get Domain DNS Operation | Both | `domainId`, `operationId` |
| `getDomainDnsRelease` | Get Domain DNS Release | Both | `domainId`, `releaseId` |
| `getDomainNameservers` | Get Domain Nameservers | Both | `domainId` |
| `getDomainProduct` | Get Domain Product | Both | `tld` |
| `getDomainRegistration` | [Get a domain's registration](/api/reference/domains/getdomainregistration) | Both | `domainId` |
| `getDomainWhois` | [Look up WHOIS for a domain](/api/reference/domains/getdomainwhois) | Both | — |
| `getSpaceCustomDomain` | [Get a custom domain](/api/reference/domains/getspacecustomdomain) | Both | `spaceId`, `domainId` |
| `getSpaceCustomDomainConnectSetup` | [Prepare one-click DNS setup](/api/reference/domains/getspacecustomdomainconnectsetup) | Both | `spaceId`, `domainId` |
| `getSpaceCustomDomainDiagnostics` | [Get Space domain diagnostics](/api/reference/domains/getspacecustomdomaindiagnostics) | Both | `spaceId`, `domainId` |
| `listDomainConnectAuthorizations` | List Domain Connect Authorizations | Both | `domainId` |
| `listDomainConnectTemplates` | List Domain Connect Templates | Both | `domainId` |
| `listDomainContacts` | [List saved registrant contacts](/api/reference/domains/listdomaincontacts) | Both | — |
| `listDomainDnsHostZones` | List Domain DNS Host Zones | Both | `connectionId` |
| `listDomainDnsOperations` | List Domain DNS Operations | Both | `domainId` |
| `listDomainDnsRecords` | List Domain DNS Records | Both | `domainId` |
| `listDomainDnsReleases` | List Domain DNS Releases | Both | `domainId` |
| `listDomainIdeas` | [Generate domain name ideas](/api/reference/domains/listdomainideas) | Both | `q` |
| `listDomainProducts` | List Domain Products | Both | — |
| `listDomains` | [List domains](/api/reference/domains/listdomains) | Both | — |
| `listDomainSuggestions` | [Suggest domains for a query](/api/reference/domains/listdomainsuggestions) | Both | `q` |
| `listSpaceDomains` | [List a Space's domains](/api/reference/domains/listspacedomains) | Both | `spaceId` |
| `patchSpaceCustomDomain` | [Change how a domain behaves](/api/reference/domains/patchspacecustomdomain) | Both | `spaceId`, `domainId` |
| `preflightDomain` | [Preflight a domain before adding it](/api/reference/domains/preflightdomain) | Both | `name` |
| `purchaseDomain` | [Buy domains](/api/reference/domains/purchasedomain) | Both | `body` |
| `rankDomainCandidates` | [Rank domain candidates with Jev](/api/reference/domains/rankdomaincandidates) | Both | `body` |
| `refreshDomainDnsSnapshot` | Refresh Domain DNS Snapshot | Both | `domainId` |
| `removeDomainConnectTemplate` | Remove Domain Connect Template | Both | `domainId`, `appliedTemplateId` |
| `replaceSpaceCustomDomainDnsRecords` | [Replace blocking DNS records](/api/reference/domains/replacespacecustomdomaindnsrecords) | Both | `spaceId`, `domainId` |
| `retryDomainDnsRelease` | Retry Domain DNS Release | Both | `domainId`, `releaseId` |
| `retryDomainSsl` | [Retry SSL for a domain](/api/reference/domains/retrydomainssl) | Both | `domainId` |
| `retrySpaceCustomDomainSsl` | [Retry domain SSL](/api/reference/domains/retryspacecustomdomainssl) | Both | `spaceId`, `domainId` |
| `revokeDomainConnectAuthorization` | Revoke Domain Connect Authorization | Both | `domainId`, `authorizationId` |
| `rollbackDomainDnsRelease` | Rollback Domain DNS Release | Both | `domainId`, `releaseId` |
| `searchDomains` | [Search domain names with the operator in a conversation](/api/reference/domains/searchdomains) | Both | — |
| `show_domains` | Find domains | Both | — |
| `show_space_domains` | Space domains | Both | Hosted `space`, On-Device — |
| `updateDomain` | [Update a domain](/api/reference/domains/updatedomain) | Both | `domainId`, `body` |
| `updateDomainContact` | [Update a registrant contact](/api/reference/domains/updatedomaincontact) | Both | `contactId` |
| `updateDomainDnsMode` | Update Domain DNS Mode | Both | `domainId`, `body` |
| `updateDomainDnsRecord` | Update Domain DNS Record | Both | `domainId`, `recordId` |
| `updateDomainNameservers` | Update Domain Nameservers | Both | `domainId`, `body` |
| `updateDomainRegistration` | [Update registration settings](/api/reference/domains/updatedomainregistration) | Both | `domainId` |
| `verifyDomain` | [Verify a domain's DNS](/api/reference/domains/verifydomain) | Both | `domainId` |
| `verifySpaceCustomDomain` | [Check a custom domain](/api/reference/domains/verifyspacecustomdomain) | Both | `spaceId`, `domainId` |

### Git

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `analyzeSpaceSourceConnection` | [Analyze a source connection](/api/reference/git/analyzespacesourceconnection) | Both | `spaceId` |
| `closeSpaceSourceWorkspace` | [Close a source workspace](/api/reference/git/closespacesourceworkspace) | Both | `spaceId`, `workspaceId`, `body` |
| `commitSpaceSourceWorkspaceChanges` | [Save staged source as one commit](/api/reference/git/commitspacesourceworkspacechanges) | Both | `spaceId`, `workspaceId`, `body` |
| `createSpaceSourceBranch` | [Create a repository branch](/api/reference/git/createspacesourcebranch) | Both | `spaceId`, `body` |
| `createSpaceSourceCommit` | [Create a repository commit](/api/reference/git/createspacesourcecommit) | Both | `spaceId`, `body` |
| `createSpaceSourceCommitFromDiff` | [Create a repository commit from a diff](/api/reference/git/createspacesourcecommitfromdiff) | Both | `spaceId`, `body` |
| `createSpaceSourceConnection` | [Create a source connection](/api/reference/git/createspacesourceconnection) | Both | `spaceId`, `body` |
| `createSpaceSourceEphemeralBranch` | [Create an ephemeral repository branch](/api/reference/git/createspacesourceephemeralbranch) | Both | `spaceId`, `body` |
| `createSpaceSourceEphemeralRemote` | [Get an ephemeral repository remote](/api/reference/git/createspacesourceephemeralremote) | Both | `spaceId` |
| `createSpaceSourceImportRemote` | [Get a repository import remote](/api/reference/git/createspacesourceimportremote) | Both | `spaceId` |
| `createSpaceSourcePushRemote` | [Get a repository push remote](/api/reference/git/createspacesourcepushremote) | Both | `spaceId` |
| `createSpaceSourceTag` | [Create a source tag](/api/reference/git/createspacesourcetag) | Both | `spaceId`, `body` |
| `createSpaceSourceWorkspace` | [Create a durable source workspace](/api/reference/git/createspacesourceworkspace) | Both | `spaceId`, `body` |
| `deleteSpaceSourceBranch` | [Delete a repository branch](/api/reference/git/deletespacesourcebranch) | Both | `spaceId`, `body` |
| `deleteSpaceSourceConnection` | [Delete a source connection](/api/reference/git/deletespacesourceconnection) | Both | `spaceId` |
| `deleteSpaceSourceEphemeralBranch` | [Delete an ephemeral repository branch](/api/reference/git/deletespacesourceephemeralbranch) | Both | `spaceId`, `body` |
| `deleteSpaceSourceNote` | [Delete a commit note](/api/reference/git/deletespacesourcenote) | Both | `spaceId`, `body` |
| `deleteSpaceSourceTag` | [Delete a repository tag](/api/reference/git/deletespacesourcetag) | Both | `spaceId`, `body` |
| `downloadSpaceSourceArchive` | [Download a repository archive](/api/reference/git/downloadspacesourcearchive) | Both | `spaceId` |
| `editSpaceSourceWorkspaceFiles` | [Edit pending source files](/api/reference/git/editspacesourceworkspacefiles) | Both | `spaceId`, `workspaceId`, `body` |
| `getSpaceSourceAvailability` | [Read source availability](/api/reference/git/getspacesourceavailability) | Both | `spaceId` |
| `getSpaceSourceBlame` | [Get file blame](/api/reference/git/getspacesourceblame) | Both | `spaceId`, `path` |
| `getSpaceSourceCommit` | [Get a source commit](/api/reference/git/getspacesourcecommit) | Both | `spaceId`, `sha` |
| `getSpaceSourceCommitDiff` | [Compare source commits](/api/reference/git/getspacesourcecommitdiff) | Both | `spaceId`, `sha` |
| `getSpaceSourceConnection` | [Get a source connection](/api/reference/git/getspacesourceconnection) | Both | `spaceId` |
| `getSpaceSourceDiff` | [Compare source branches](/api/reference/git/getspacesourcediff) | Both | `spaceId`, `branch` |
| `getSpaceSourceFile` | [Read a source file](/api/reference/git/getspacesourcefile) | Both | `spaceId`, `path` |
| `getSpaceSourceNote` | [Get a commit note](/api/reference/git/getspacesourcenote) | Both | `spaceId`, `sha` |
| `getSpaceSourceWebhookDelivery` | [Get a repository webhook delivery](/api/reference/git/getspacesourcewebhookdelivery) | Both | `spaceId`, `deliveryId` |
| `getSpaceSourceWorkspaceConflicts` | [Read pinned source conflict sides](/api/reference/git/getspacesourceworkspaceconflicts) | Both | `spaceId`, `workspaceId` |
| `getSpaceSourceWorkspaceDiff` | [Read exact source workspace changes](/api/reference/git/getspacesourceworkspacediff) | Both | `spaceId`, `workspaceId` |
| `getSpaceSourceWorkspaceStatus` | [Read source workspace status](/api/reference/git/getspacesourceworkspacestatus) | Both | `spaceId`, `workspaceId` |
| `listSpaceSourceBranches` | [List repository branches](/api/reference/git/listspacesourcebranches) | Both | `spaceId` |
| `listSpaceSourceCommits` | [List source commits](/api/reference/git/listspacesourcecommits) | Both | `spaceId` |
| `listSpaceSourceFiles` | [List source files](/api/reference/git/listspacesourcefiles) | Both | `spaceId` |
| `listSpaceSourceNotesRefs` | [List notes refs](/api/reference/git/listspacesourcenotesrefs) | Both | `spaceId` |
| `listSpaceSourceTags` | [List repository tags](/api/reference/git/listspacesourcetags) | Both | `spaceId` |
| `listSpaceSourceWebhookDeliveries` | [List repository webhook deliveries](/api/reference/git/listspacesourcewebhookdeliveries) | Both | `spaceId` |
| `listSpaceSourceWorkspaces` | [List durable source workspaces](/api/reference/git/listspacesourceworkspaces) | Both | `spaceId` |
| `mergeSpaceSourceBranches` | [Merge repository branches](/api/reference/git/mergespacesourcebranches) | Both | `spaceId`, `body` |
| `prepareSpaceSourceWorkspaceUndo` | [Prepare the inverse of a source commit](/api/reference/git/preparespacesourceworkspaceundo) | Both | `spaceId`, `workspaceId`, `body` |
| `resolveSpaceSourceWorkspaceConflicts` | [Resolve selected source conflicts](/api/reference/git/resolvespacesourceworkspaceconflicts) | Both | `spaceId`, `workspaceId`, `body` |
| `restoreSpaceSourceWorkspaceFiles` | [Restore selected working files](/api/reference/git/restorespacesourceworkspacefiles) | Both | `spaceId`, `workspaceId`, `body` |
| `searchSpaceSourceFiles` | [Search source files](/api/reference/git/searchspacesourcefiles) | Both | `spaceId`, `pattern` |
| `setSpaceSourceAvailability` | [Set source availability](/api/reference/git/setspacesourceavailability) | Both | `spaceId`, `body` |
| `stageSpaceSourceWorkspaceChanges` | [Select source changes for a commit](/api/reference/git/stagespacesourceworkspacechanges) | Both | `spaceId`, `workspaceId`, `body` |
| `syncSpaceSource` | [Sync the Space's source](/api/reference/git/syncspacesource) | Both | `spaceId` |
| `syncSpaceSourceWorkspace` | [Sync a workspace with its project branch](/api/reference/git/syncspacesourceworkspace) | Both | `spaceId`, `workspaceId`, `body` |
| `unstageSpaceSourceWorkspaceChanges` | [Remove changes from source staging](/api/reference/git/unstagespacesourceworkspacechanges) | Both | `spaceId`, `workspaceId`, `body` |
| `updateSpaceSourceConnection` | [Update a source connection](/api/reference/git/updatespacesourceconnection) | Both | `spaceId` |
| `writeSpaceSourceNote` | [Write a commit note](/api/reference/git/writespacesourcenote) | Both | `spaceId`, `body` |

### Publishing

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `createPublish` | [Publish files or capture a website and get a live URL](/api/reference/publishing/createpublish) | Both | — |

### Runtime

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `getSpaceRuntime` | [Get a Space's runtime status](/api/reference/runtime/getspaceruntime) | Both | `spaceId` |
| `listSpaceRuntimeRealtimeEvents` | [Replay a Space's runtime realtime events](/api/reference/runtime/listspaceruntimerealtimeevents) | Both | `spaceId` |

### Space tools

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `choose_space` | Choose a Space | Both | — |
| `compare_space_deployment_versions` | Compare deployments | Both | `space`, `baseDeploymentVersionId`, `deploymentVersionId` |
| `compare_space_source_versions` | Compare source versions | Both | `space`, `sourceCommitSha` |
| `getSpaceAnalyticsProfile` | Get Space Analytics Profile | Both | `spaceId` |
| `getSpaceCommentsLink` | Get Space Comments Link | Both | `space` |
| `getSpaceStats` | Get Space Stats | Both | `spaceId` |
| `getSpaceStatsReport` | Get Space Stats Report | Both | `spaceId` |
| `listMyShowAndTellSubmissions` | List My Show And Tell Submissions | Both | — |
| `listShowAndTellSubmissions` | List Show And Tell Submissions | Both | — |
| `moderateShowAndTellEntry` | Moderate Show And Tell Entry | Both | `body` |
| `readSpaceComments` | Read Space Comments | Both | `space` |
| `show_space_analytics` | Space analytics | Both | Hosted `space`, On-Device — |
| `show_space_apps` | Space native apps | Both | Hosted `space`, On-Device — |
| `show_space_build_logs` | Space build logs | Both | `space`, `buildId` |
| `show_space_comments` | Space comments | Both | Hosted `space`, On-Device — |
| `show_space_database` | Space database | Both | Hosted `space`, On-Device — |
| `show_space_deployments` | Space deployments | Both | Hosted `space`, On-Device — |
| `show_space_preview` | Space preview | Both | Hosted `space`, On-Device — |
| `show_space_share` | Space sharing | Both | Hosted `space`, On-Device — |
| `show_space_source_changes` | Space source changes | Both | `space`, `workspaceId` |
| `show_space_source_files` | Space source files | Both | `space` |
| `show_space_source_history` | Space source history | Both | `space` |
| `show_space_stats` | Space stats | Both | Hosted `space`, On-Device — |
| `submitShowAndTellEntry` | Submit Show And Tell Entry | Both | `idempotency-key`, `body` |
| `updateSpaceTelemetry` | Update Space Telemetry | Both | `spaceId` |
| `withdrawShowAndTellEntry` | Withdraw Show And Tell Entry | Both | `id` |

### Spaces

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `acceptSpaceTransfer` | [Accept a Space transfer](/api/reference/spaces/acceptspacetransfer) | Both | `transferId` |
| `acknowledgeSpaceContentSync` | [Acknowledge a prepared source write](/api/reference/spaces/acknowledgespacecontentsync) | Both | `spaceId`, `body` |
| `addSpaceLabel` | [Put a label on a Space](/api/reference/spaces/addspacelabel) | Both | `spaceId`, `labelId` |
| `appendUploadChunk` | [Append an upload chunk](/api/reference/spaces/appenduploadchunk) | Both | `uploadId`, `fileId`, `body` |
| `applySpaceRuntimeChanges` | [Apply Space runtime changes](/api/reference/spaces/applyspaceruntimechanges) | Both | `spaceId` |
| `approveSpaceShareRequest` | [Approve an access request](/api/reference/spaces/approvespacesharerequest) | Both | `spaceId`, `requestId` |
| `archiveSpace` | [Archive a Space](/api/reference/spaces/archivespace) | Both | `spaceId` |
| `bindSpaceConnector` | [Bind a connector role](/api/reference/spaces/bindspaceconnector) | On-Device | `spaceRef`, `role`, `body` |
| `blockSpaceCommenter` | [Block a commenter](/api/reference/spaces/blockspacecommenter) | Both | `spaceId`, `authorId` |
| `cancelSpaceTransfer` | [Cancel a Space transfer](/api/reference/spaces/cancelspacetransfer) | Both | `transferId` |
| `cancelUpload` | [Cancel an upload](/api/reference/spaces/cancelupload) | Both | `uploadId` |
| `checkSpaceShare` | [Explain who gets in](/api/reference/spaces/checkspaceshare) | Both | `spaceId`, `body` |
| `completeUpload` | [Complete an upload](/api/reference/spaces/completeupload) | Both | `uploadId` |
| `computeSpaceRouting` | [Compute a Space's effective routing](/api/reference/spaces/computespacerouting) | Both | `spaceId` |
| `convertSpaceContentSource` | [Convert a code-authored document to editable blocks](/api/reference/spaces/convertspacecontentsource) | Both | `spaceId`, `body` |
| `createAbuseReport` | [Report abusive content](/api/reference/spaces/createabusereport) | Both | `body` |
| `createFeedback` | [Send feedback to Spacefast](/api/reference/spaces/createfeedback) | Both | `body` |
| `createPublicSpaceRequest` | [Request public access for a Space](/api/reference/spaces/createpublicspacerequest) | Both | `spaceId` |
| `createPushRemote` | [Mint a Git remote for a Space that does not exist yet](/api/reference/spaces/createpushremote) | Both | — |
| `createSpace` | [Create a Space](/api/reference/spaces/createspace) | Both | — |
| `createSpaceCommentReply` | [Reply to a comment](/api/reference/spaces/createspacecommentreply) | Both | `spaceId`, `threadId`, `body` |
| `createSpaceContentAdminLink` | [Create a content dashboard sign-in link](/api/reference/spaces/createspacecontentadminlink) | Both | `spaceId` |
| `createSpaceDesktopApp` | [Create a Space's desktop app](/api/reference/spaces/createspacedesktopapp) | Both | `spaceId` |
| `createSpaceDesktopDownloads` | [Get download links for a Space's desktop app](/api/reference/spaces/createspacedesktopdownloads) | Both | `spaceId` |
| `createSpaceMobileApp` | [Create a Space's mobile app](/api/reference/spaces/createspacemobileapp) | Both | `spaceId` |
| `createSpaceMobileBundle` | [Bundle a Space's mobile app](/api/reference/spaces/createspacemobilebundle) | Both | `spaceId` |
| `createSpaceOpenLink` | [Open a private Space](/api/reference/spaces/createspaceopenlink) | Both | `spaceId` |
| `createSpaceRestApiToken` | [Create a short-lived token for a Space's REST API](/api/reference/spaces/createspacerestapitoken) | Both | `spaceId`, `body` |
| `createSpaceShareEntry` | [Add someone to a Space](/api/reference/spaces/createspaceshareentry) | Both | `spaceId`, `body` |
| `createSpaceShareRequest` | [Ask to open a Space](/api/reference/spaces/createspacesharerequest) | Both | `spaceId` |
| `createSpaceStorageObject` | [Upload a stored object](/api/reference/spaces/createspacestorageobject) | Both | `spaceId`, `bodyBase64` |
| `createSpaceTransfer` | [Request a Space transfer](/api/reference/spaces/createspacetransfer) | Both | `body` |
| `createTeamMembershipRequest` | [Request subteam membership](/api/reference/spaces/createteammembershiprequest) | Both | `body` |
| `createUpload` | [Create a resumable upload](/api/reference/spaces/createupload) | Both | `body` |
| `deleteSpace` | [Delete a Space](/api/reference/spaces/deletespace) | Both | `spaceId` |
| `deleteSpaceComment` | [Delete a comment thread](/api/reference/spaces/deletespacecomment) | Both | `spaceId`, `threadId` |
| `deleteSpaceCommentReply` | [Delete a reply](/api/reference/spaces/deletespacecommentreply) | Both | `spaceId`, `threadId`, `replyId` |
| `deleteSpaceStorageObject` | [Delete a stored object](/api/reference/spaces/deletespacestorageobject) | Both | `spaceId`, `objectId` |
| `denySpaceShareRequest` | [Deny an access request](/api/reference/spaces/denyspacesharerequest) | Both | `spaceId`, `requestId` |
| `endSpaceShareSessions` | [Sign everyone out of a Space](/api/reference/spaces/endspacesharesessions) | Both | `spaceId` |
| `exportSpaceComments` | [Export Space comments](/api/reference/spaces/exportspacecomments) | Both | `spaceId` |
| `getFeedback` | [Get feedback you sent](/api/reference/spaces/getfeedback) | Both | `feedbackId` |
| `getMySpaceAccess` | [Get your own access to a Space](/api/reference/spaces/getmyspaceaccess) | Both | `spaceId` |
| `getPricing` | [Read public plans and usage pricing](/api/reference/spaces/getpricing) | Both | — |
| `getSlugAvailability` | [Check slug availability](/api/reference/spaces/getslugavailability) | Both | `kind` |
| `getSpace` | [Get a Space](/api/reference/spaces/getspace) | Both | `spaceId` |
| `getSpaceAdditions` | [Read what Spacefast adds to a Space's pages](/api/reference/spaces/getspaceadditions) | Both | `spaceId` |
| `getSpaceApplyState` | [Get a Space's runtime apply state](/api/reference/spaces/getspaceapplystate) | Both | `spaceId` |
| `getSpaceApprovalPolicy` | [Get a Space's agent approval policy](/api/reference/spaces/getspaceapprovalpolicy) | Both | `spaceId` |
| `getSpaceClient` | [Generate a Space's typed client](/api/reference/spaces/getspaceclient) | Both | `spaceRef` |
| `getSpaceComment` | [Get a comment](/api/reference/spaces/getspacecomment) | Both | `spaceId`, `threadId` |
| `getSpaceContentMedia` | [Read a WordPress attachment](/api/reference/spaces/getspacecontentmedia) | Both | `spaceId`, `attachmentId` |
| `getSpaceContentSourceConflict` | [Compare source and WordPress content](/api/reference/spaces/getspacecontentsourceconflict) | Both | `spaceId`, `bindingId` |
| `getSpaceContentSyncStatus` | [Read content synchronization and publication receipts](/api/reference/spaces/getspacecontentsyncstatus) | Both | `spaceId` |
| `getSpaceContext` | [Read the context for work on one Space](/api/reference/spaces/getspacecontext) | Both | `spaceId` |
| `getSpaceEmail` | [Read custom-domain email setup status](/api/reference/spaces/getspaceemail) | Both | `spaceId` |
| `getSpaceKnowledgeBinding` | [Read what a Space picks from its team's knowledge](/api/reference/spaces/getspaceknowledgebinding) | Both | `spaceId` |
| `getSpacePlanPolicy` | [Get the plan policy for a Space](/api/reference/spaces/getspaceplanpolicy) | Both | `spaceId` |
| `getSpacePublicIdentity` | [Get a Space's public identity](/api/reference/spaces/getspacepublicidentity) | Both | `spaceId` |
| `getSpaceShare` | [Get who can open a Space](/api/reference/spaces/getspaceshare) | Both | `spaceId` |
| `getSpaceShareEntry` | [Get one Share entry](/api/reference/spaces/getspaceshareentry) | Both | `spaceId`, `entryId` |
| `getSpaceSubjects` | [Read whether a Space has its own subjects](/api/reference/spaces/getspacesubjects) | Both | `spaceId` |
| `getSpaceTransfer` | [Get a Space transfer](/api/reference/spaces/getspacetransfer) | Both | `transferId` |
| `getSpaceVisualPreview` | [Read a deployed version for visual review](/api/reference/spaces/getspacevisualpreview) | Both | `spaceId` |
| `getSpaceZeroContentModel` | [Read a Space's live content model](/api/reference/spaces/getspacezerocontentmodel) | Both | `spaceId` |
| `getTeamMembershipRequest` | [Read a membership request](/api/reference/spaces/getteammembershiprequest) | Both | `requestId` |
| `getTrafficRuleCatalog` | [Get the traffic rule catalog](/api/reference/spaces/gettrafficrulecatalog) | Both | — |
| `getUpload` | [Read upload progress](/api/reference/spaces/getupload) | Both | `uploadId` |
| `importUploadFile` | [Import a downloadable file](/api/reference/spaces/importuploadfile) | Both | `uploadId`, `fileId` |
| `listAgents` | [Read the AI agent catalog](/api/reference/spaces/listagents) | Both | — |
| `listFeedback` | [List the feedback you sent](/api/reference/spaces/listfeedback) | Both | — |
| `listManagedDomains` | [List managed Space hostnames](/api/reference/spaces/listmanageddomains) | Both | — |
| `listShowAndTellEntries` | [Explore Show & Tell](/api/reference/spaces/listshowandtellentries) | Both | — |
| `listSpaceApprovalRules` | [List Space approval rules](/api/reference/spaces/listspaceapprovalrules) | Both | `spaceId` |
| `listSpaceChannelHistory` | [List a channel's promotion history](/api/reference/spaces/listspacechannelhistory) | Both | `spaceId`, `name` |
| `listSpaceChannels` | [List channels for a Space](/api/reference/spaces/listspacechannels) | Both | `spaceId` |
| `listSpaceCommentFacets` | [Count and group Space comments](/api/reference/spaces/listspacecommentfacets) | Both | `spaceId` |
| `listSpaceCommentMentionable` | [Search people you can mention](/api/reference/spaces/listspacecommentmentionable) | Both | `spaceId` |
| `listSpaceComments` | [List Space comments](/api/reference/spaces/listspacecomments) | Both | `spaceId` |
| `listSpaceConnectorBindings` | [List a Space's connector roles](/api/reference/spaces/listspaceconnectorbindings) | Both | `spaceRef` |
| `listSpaceContextMemories` | [List every memory a Space's context selects](/api/reference/spaces/listspacecontextmemories) | Both | `spaceId` |
| `listSpaceCrons` | [List a Space's scheduled jobs](/api/reference/spaces/listspacecrons) | Both | `spaceId` |
| `listSpaceFiles` | [List a Space's live files](/api/reference/spaces/listspacefiles) | Both | `spaceId` |
| `listSpacePublicSpaceRequests` | [List a Space's pending request to make it public](/api/reference/spaces/listspacepublicspacerequests) | Both | `spaceId` |
| `listSpaces` | [List Spaces](/api/reference/spaces/listspaces) | Both | — |
| `listSpaceShareEntries` | [List who else can open a Space](/api/reference/spaces/listspaceshareentries) | Both | `spaceId` |
| `listSpaceShareRequests` | [List who asked to open a Space](/api/reference/spaces/listspacesharerequests) | Both | `spaceId` |
| `listSpaceStorageObjects` | [List a Space's stored objects](/api/reference/spaces/listspacestorageobjects) | Both | `spaceId` |
| `listSpaceTrafficRules` | [List a Space's traffic rules](/api/reference/spaces/listspacetrafficrules) | Both | `spaceId` |
| `listSpaceTransfers` | [List Space transfers](/api/reference/spaces/listspacetransfers) | Both | — |
| `listSpaceZeroAbilities` | [List a Space's Abilities](/api/reference/spaces/listspacezeroabilities) | Both | `spaceId` |
| `listVisitorConnectionUsers` | [List visitor connection counts](/api/reference/spaces/listvisitorconnectionusers) | On-Device | `spaceRef` |
| `markSpaceCommentRead` | [Mark a comment read](/api/reference/spaces/markspacecommentread) | Both | `spaceId`, `threadId` |
| `moveSpaceSubjects` | [Move a Space to its own subjects](/api/reference/spaces/movespacesubjects) | Both | `spaceId` |
| `pauseSpaceTrafficRules` | [Pause a Space's traffic rules](/api/reference/spaces/pausespacetrafficrules) | Both | `spaceId` |
| `readSpaceStorageObject` | [Download a stored object](/api/reference/spaces/readspacestorageobject) | Both | `spaceId`, `objectId` |
| `reconcileSpaceContentSync` | [Reconcile a source file with its WordPress document](/api/reference/spaces/reconcilespacecontentsync) | Both | `spaceId`, `body` |
| `removeSpaceLabel` | [Take a label off a Space](/api/reference/spaces/removespacelabel) | Both | `spaceId`, `labelId` |
| `removeSpaceShareEntry` | [Remove a Share entry](/api/reference/spaces/removespaceshareentry) | Both | `spaceId`, `entryId` |
| `requestSpaceConnectorServing` | [Ask for site serving for a connector role](/api/reference/spaces/requestspaceconnectorserving) | Both | `spaceRef`, `role` |
| `resendSpaceShareInvitation` | [Send a person's invitation again](/api/reference/spaces/resendspaceshareinvitation) | Both | `spaceId`, `entryId` |
| `resolveResource` | [Resolve any reference](/api/reference/spaces/resolveresource) | Both | `ref` |
| `resolveSpace` | [Resolve a Space reference](/api/reference/spaces/resolvespace) | Both | `ref` |
| `resolveSpaceContentSourceConflict` | [Resolve a content synchronization conflict](/api/reference/spaces/resolvespacecontentsourceconflict) | Both | `spaceId`, `body` |
| `resolveSpaceSubject` | [Resolve a Space subject to its team id](/api/reference/spaces/resolvespacesubject) | Both | `spaceId`, `subject` |
| `resolveTeamMembershipRequest` | [Answer a membership request](/api/reference/spaces/resolveteammembershiprequest) | Both | `requestId`, `body` |
| `restoreSpace` | [Restore an archived Space](/api/reference/spaces/restorespace) | Both | `spaceId` |
| `resumeSpaceTrafficRules` | [Resume a Space's traffic rules](/api/reference/spaces/resumespacetrafficrules) | Both | `spaceId` |
| `revokeVisitorConnection` | [Revoke a visitor connection](/api/reference/spaces/revokevisitorconnection) | On-Device | `spaceRef`, `role`, `userRef` |
| `rotateSpaceShareSecret` | [Replace a password or token](/api/reference/spaces/rotatespacesharesecret) | Both | `spaceId`, `entryId` |
| `runSpaceCron` | [Run a scheduled job now](/api/reference/spaces/runspacecron) | Both | `spaceId`, `body` |
| `searchKnowledge` | [Search team knowledge](/api/reference/spaces/searchknowledge) | Both | `q` |
| `setSpaceAddition` | [Set a Space's own value for a page addition](/api/reference/spaces/setspaceaddition) | Both | `spaceId`, `slot`, `body` |
| `setSpaceConnectorPublicServing` | [Let a team role serve a Space anyone can open](/api/reference/spaces/setspaceconnectorpublicserving) | On-Device | `spaceRef`, `role`, `body` |
| `setupSpaceEmail` | [Reconcile the Space's primary-domain email setup](/api/reference/spaces/setupspaceemail) | Both | `spaceId` |
| `unbindSpaceConnector` | [Unbind a connector role](/api/reference/spaces/unbindspaceconnector) | On-Device | `spaceRef`, `role` |
| `unblockSpaceCommenter` | [Unblock a commenter](/api/reference/spaces/unblockspacecommenter) | Both | `spaceId`, `authorId` |
| `updateFeedback` | [Update feedback you sent](/api/reference/spaces/updatefeedback) | Both | `feedbackId` |
| `updateSpace` | [Update a Space](/api/reference/spaces/updatespace) | Both | `spaceId` |
| `updateSpaceChannel` | [Set a channel's promotion policy](/api/reference/spaces/updatespacechannel) | Both | `spaceId`, `name`, `body` |
| `updateSpaceComment` | [Update a comment](/api/reference/spaces/updatespacecomment) | Both | `spaceId`, `threadId` |
| `updateSpaceCommentReaction` | [Update a comment reaction](/api/reference/spaces/updatespacecommentreaction) | Both | `spaceId`, `threadId`, `body` |
| `updateSpaceCommentReply` | [Edit a reply](/api/reference/spaces/updatespacecommentreply) | Both | `spaceId`, `threadId`, `replyId`, `body` |
| `updateSpaceKnowledgeBinding` | [Choose what a Space reads from its team's knowledge](/api/reference/spaces/updatespaceknowledgebinding) | Both | `spaceId`, `body` |
| `updateSpacePublicIdentity` | [Override a Space's public identity](/api/reference/spaces/updatespacepublicidentity) | Both | `spaceId` |
| `updateSpaceShare` | [Change general access, indexing and Comments](/api/reference/spaces/updatespaceshare) | Both | `spaceId` |
| `updateSpaceShareEntry` | [Change a Share entry](/api/reference/spaces/updatespaceshareentry) | Both | `spaceId`, `entryId` |
| `uploadSpaceBuildSourceArchive` | [Upload a build's source archive bytes](/api/reference/spaces/uploadspacebuildsourcearchive) | Both | `spaceId`, `uploadId`, `bodyBase64` |
| `validateSpaceTrafficRules` | [Check traffic rules before publishing them](/api/reference/spaces/validatespacetrafficrules) | Both | `spaceId` |

### Tags

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `abandonSpaceTagRevision` | [Abandon a mutable tag revision](/api/reference/tags/abandonspacetagrevision) | Both | `spaceId`, `revisionId` |
| `abandonTeamTagRevision` | [Abandon a team tag revision](/api/reference/tags/abandonteamtagrevision) | Both | `teamId`, `revisionId` |
| `applySpaceTagConfig` | [Apply declarative tag configuration](/api/reference/tags/applyspacetagconfig) | Both | `spaceId`, `body` |
| `applyTeamTagConfig` | [Apply declarative team tag configuration](/api/reference/tags/applyteamtagconfig) | Both | `teamId`, `body` |
| `approveSpaceTagRevision` | [Approve a tag revision](/api/reference/tags/approvespacetagrevision) | Both | `spaceId`, `revisionId` |
| `approveTeamTagRevision` | [Approve a team tag revision](/api/reference/tags/approveteamtagrevision) | Both | `teamId`, `revisionId` |
| `createSpaceTagDebugSession` | [Create a tag debug session for a released environment](/api/reference/tags/createspacetagdebugsession) | Both | `spaceId` |
| `createSpaceTagPreviewSession` | [Create a tag preview session](/api/reference/tags/createspacetagpreviewsession) | Both | `spaceId`, `revisionId` |
| `createSpaceTagRevision` | [Create a draft tag revision](/api/reference/tags/createspacetagrevision) | Both | `spaceId` |
| `createTeamTagPreviewSession` | [Create a team tag preview session](/api/reference/tags/createteamtagpreviewsession) | Both | `teamId`, `revisionId` |
| `createTeamTagRevision` | [Create a draft team tag revision](/api/reference/tags/createteamtagrevision) | Both | `teamId` |
| `diffSpaceTagRevision` | [Diff a tag revision](/api/reference/tags/diffspacetagrevision) | Both | `spaceId`, `revisionId` |
| `diffTeamTagRevision` | [Diff a team tag revision](/api/reference/tags/diffteamtagrevision) | Both | `teamId`, `revisionId` |
| `getSpaceEffectiveTag` | [Read one effective tag by stable id](/api/reference/tags/getspaceeffectivetag) | Both | `spaceId`, `tagId` |
| `getSpaceEffectiveTags` | [Explain a Space's effective tag graph](/api/reference/tags/getspaceeffectivetags) | Both | `spaceId` |
| `getSpaceTagConsentPolicy` | [Explain a Space's tag consent policy](/api/reference/tags/getspacetagconsentpolicy) | Both | `spaceId` |
| `getSpaceTagInheritance` | [Read team tag inheritance for a Space](/api/reference/tags/getspacetaginheritance) | Both | `spaceId` |
| `getSpaceTagPreviewSession` | [Read a tag preview session](/api/reference/tags/getspacetagpreviewsession) | Both | `spaceId`, `revisionId`, `sessionId` |
| `getSpaceTagRelease` | [Read a tag release pointer](/api/reference/tags/getspacetagrelease) | Both | `spaceId`, `environment` |
| `getSpaceTagRevision` | [Read a tag revision](/api/reference/tags/getspacetagrevision) | Both | `spaceId`, `revisionId` |
| `getSpaceTagRevisionGraph` | [Read a tag revision graph](/api/reference/tags/getspacetagrevisiongraph) | Both | `spaceId`, `revisionId` |
| `getSpaceTags` | [Get a Space's released tag graph](/api/reference/tags/getspacetags) | Both | `spaceId` |
| `getTeamTagPreviewSession` | [Read a team tag preview session](/api/reference/tags/getteamtagpreviewsession) | Both | `teamId`, `revisionId`, `sessionId` |
| `getTeamTagRelease` | [Read a team tag release](/api/reference/tags/getteamtagrelease) | Both | `teamId`, `environment` |
| `getTeamTagRevision` | [Read a team tag revision](/api/reference/tags/getteamtagrevision) | Both | `teamId`, `revisionId` |
| `getTeamTagRevisionGraph` | [Read a team tag graph](/api/reference/tags/getteamtagrevisiongraph) | Both | `teamId`, `revisionId` |
| `listSpaceTagActivity` | [List tag activity](/api/reference/tags/listspacetagactivity) | Both | `spaceId` |
| `listSpaceTagPreviewSessions` | [List a tag revision's preview sessions](/api/reference/tags/listspacetagpreviewsessions) | Both | `spaceId`, `revisionId` |
| `listSpaceTagReleases` | [List tag release pointers](/api/reference/tags/listspacetagreleases) | Both | `spaceId` |
| `listSpaceTagRevisions` | [List tag revisions](/api/reference/tags/listspacetagrevisions) | Both | `spaceId` |
| `listSpaceTagTemplates` | [List tag templates available to a Space](/api/reference/tags/listspacetagtemplates) | Both | `spaceId` |
| `listTagTemplates` | [List supported tag templates and trigger presets](/api/reference/tags/listtagtemplates) | Both | — |
| `listTeamTagActivity` | [List team tag activity](/api/reference/tags/listteamtagactivity) | Both | `teamId` |
| `listTeamTagPreviewSessions` | [List a team tag revision's preview sessions](/api/reference/tags/listteamtagpreviewsessions) | Both | `teamId`, `revisionId` |
| `listTeamTagReleases` | [List team tag releases](/api/reference/tags/listteamtagreleases) | Both | `teamId` |
| `listTeamTagRevisions` | [List team tag revisions](/api/reference/tags/listteamtagrevisions) | Both | `teamId` |
| `listTeamTagTemplates` | [List tag templates available to a team](/api/reference/tags/listteamtagtemplates) | Both | `teamId` |
| `patchSpaceTagRevisionGraph` | [Patch a mutable tag graph](/api/reference/tags/patchspacetagrevisiongraph) | Both | `spaceId`, `revisionId`, `body` |
| `patchTeamTagRevisionGraph` | [Patch a mutable team tag graph](/api/reference/tags/patchteamtagrevisiongraph) | Both | `teamId`, `revisionId`, `body` |
| `releaseSpaceTagRevision` | [Release an approved tag revision](/api/reference/tags/releasespacetagrevision) | Both | `spaceId`, `environment`, `body` |
| `releaseTeamTagRevision` | [Release an approved team tag revision](/api/reference/tags/releaseteamtagrevision) | Both | `teamId`, `environment`, `body` |
| `replaceSpaceTagRevisionGraph` | [Replace a mutable tag graph](/api/reference/tags/replacespacetagrevisiongraph) | Both | `spaceId`, `revisionId`, `body` |
| `replaceTeamTagRevisionGraph` | [Replace a mutable team tag graph](/api/reference/tags/replaceteamtagrevisiongraph) | Both | `teamId`, `revisionId`, `body` |
| `revokeSpaceTagPreviewSession` | [Revoke a tag preview session](/api/reference/tags/revokespacetagpreviewsession) | Both | `spaceId`, `revisionId`, `sessionId` |
| `revokeTeamTagPreviewSession` | [Revoke a team tag preview session](/api/reference/tags/revoketeamtagpreviewsession) | Both | `teamId`, `revisionId`, `sessionId` |
| `rollbackSpaceTagRelease` | [Roll back a tag release pointer](/api/reference/tags/rollbackspacetagrelease) | Both | `spaceId`, `environment`, `body` |
| `rollbackTeamTagRelease` | [Roll back a team tag release pointer](/api/reference/tags/rollbackteamtagrelease) | Both | `teamId`, `environment`, `body` |
| `submitSpaceTagRevision` | [Submit a tag revision](/api/reference/tags/submitspacetagrevision) | Both | `spaceId`, `revisionId` |
| `submitTeamTagRevision` | [Submit a team tag revision](/api/reference/tags/submitteamtagrevision) | Both | `teamId`, `revisionId` |
| `updateSpaceTagInheritance` | [Update team tag inheritance for a Space](/api/reference/tags/updatespacetaginheritance) | Both | `spaceId` |
| `updateSpaceTagRevision` | [Update mutable tag revision metadata](/api/reference/tags/updatespacetagrevision) | Both | `spaceId`, `revisionId` |
| `updateTeamTagRevision` | [Update mutable team tag revision metadata](/api/reference/tags/updateteamtagrevision) | Both | `teamId`, `revisionId` |
| `validateSpaceTagRevision` | [Validate a tag revision](/api/reference/tags/validatespacetagrevision) | Both | `spaceId`, `revisionId` |
| `validateTeamTagRevision` | [Validate a team tag revision](/api/reference/tags/validateteamtagrevision) | Both | `teamId`, `revisionId` |

### Teams

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `acceptTeamInvitation` | [Accept a team invitation](/api/reference/teams/acceptteaminvitation) | Both | `invitationId` |
| `addSpaceRequesterToSubteam` | [Add an access requester to the subteam](/api/reference/teams/addspacerequestertosubteam) | Both | `teamId`, `requestId` |
| `addSubTeamMember` | [Add a subteam member](/api/reference/teams/addsubteammember) | Both | `teamId`, `subTeamId`, `body` |
| `approvePublicSpaceRequest` | [Approve public access for one Space](/api/reference/teams/approvepublicspacerequest) | Both | `teamId`, `requestId` |
| `approveTeamAddition` | [Approve a team page-addition change waiting for a second person](/api/reference/teams/approveteamaddition) | Both | `teamId`, `slot`, `body` |
| `cancelTeamPurchase` | [Cancel a purchase](/api/reference/teams/cancelteampurchase) | Both | `teamId`, `purchaseId` |
| `clearUsageBudget` | [Clear a usage budget](/api/reference/teams/clearusagebudget) | Both | `teamId`, `budgetId` |
| `confirmTeamPurchase` | [Confirm a purchase](/api/reference/teams/confirmteampurchase) | Both | `teamId`, `purchaseId`, `body` |
| `createOAuthApp` | [Create an OAuth app](/api/reference/teams/createoauthapp) | Both | `teamId`, `body` |
| `createSubTeam` | [Create a subteam](/api/reference/teams/createsubteam) | Both | `teamId`, `body` |
| `createTeam` | [Create a team](/api/reference/teams/createteam) | Both | `body` |
| `createTeamAutoEnrollEntry` | [Add a team auto-enroll domain](/api/reference/teams/createteamautoenrollentry) | Both | `teamId`, `body` |
| `createTeamInvitation` | [Invite someone to a team](/api/reference/teams/createteaminvitation) | Both | `body` |
| `createTeamLabel` | [Create a team label](/api/reference/teams/createteamlabel) | Both | `teamId`, `body` |
| `createTeamMemory` | [Save a team memory](/api/reference/teams/createteammemory) | Both | `teamId`, `body` |
| `createTeamOAuthClient` | [Create a team OAuth client](/api/reference/teams/createteamoauthclient) | Both | `teamId`, `body` |
| `declineTeamInvitation` | [Decline a team invitation](/api/reference/teams/declineteaminvitation) | Both | `invitationId` |
| `deleteOAuthApp` | [Delete an OAuth app](/api/reference/teams/deleteoauthapp) | Both | `teamId`, `clientId` |
| `deleteSubTeam` | [Delete a subteam](/api/reference/teams/deletesubteam) | Both | `teamId`, `subTeamId` |
| `deleteTeam` | [Delete a team](/api/reference/teams/deleteteam) | Both | `teamId` |
| `deleteTeamAutoEnrollEntry` | [Remove a team auto-enroll domain](/api/reference/teams/deleteteamautoenrollentry) | Both | `teamId`, `entryId` |
| `deleteTeamLabel` | [Delete a team label](/api/reference/teams/deleteteamlabel) | Both | `teamId`, `labelId` |
| `deleteTeamMemory` | [Delete a team memory](/api/reference/teams/deleteteammemory) | Both | `teamId`, `memoryId` |
| `deleteTeamOAuthClient` | [Delete a team OAuth client](/api/reference/teams/deleteteamoauthclient) | Both | `teamId`, `clientId` |
| `denyPublicSpaceRequest` | [Deny a request for public access](/api/reference/teams/denypublicspacerequest) | Both | `teamId`, `requestId` |
| `enrollTeamLabs` | [Join a Labs feature](/api/reference/teams/enrollteamlabs) | Both | `teamId`, `featureKey` |
| `ensureTeamContext` | [Set up a team's private context storage](/api/reference/teams/ensureteamcontext) | Both | `teamId` |
| `getEnterpriseEffectivePolicy` | [Get unified effective team and organization policies](/api/reference/teams/getenterpriseeffectivepolicy) | Both | `teamId` |
| `getJoinLink` | [Get a team join link](/api/reference/teams/getjoinlink) | Both | `token` |
| `getNamedTeamDesignSystem` | [Read one named design system](/api/reference/teams/getnamedteamdesignsystem) | Both | `teamId`, `systemId` |
| `getOAuthApp` | [Get an OAuth app](/api/reference/teams/getoauthapp) | Both | `teamId`, `clientId` |
| `getPlanCode` | [Get a plan code](/api/reference/teams/getplancode) | Both | `code` |
| `getTeam` | [Get a team](/api/reference/teams/getteam) | Both | `teamId` |
| `getTeamAdditions` | [Read a team's page-addition defaults and locks](/api/reference/teams/getteamadditions) | Both | `teamId` |
| `getTeamAgentContext` | [Read team memory, skills, and design standards before work](/api/reference/teams/getteamagentcontext) | Both | `teamId` |
| `getTeamApprovalPolicy` | [Get the team's agent approval policy](/api/reference/teams/getteamapprovalpolicy) | Both | `teamId` |
| `getTeamBilling` | [Get team billing](/api/reference/teams/getteambilling) | Both | `teamId` |
| `getTeamDesignSystem` | [Read a team's saved design-system values](/api/reference/teams/getteamdesignsystem) | Both | `teamId` |
| `getTeamDesignSystemAsset` | [Download a team's design-system asset](/api/reference/teams/getteamdesignsystemasset) | Both | `teamId`, `attachmentId` |
| `getTeamDesignSystemMarkdown` | [Export a design system as DESIGN.md](/api/reference/teams/getteamdesignsystemmarkdown) | Both | `teamId`, `systemId` |
| `getTeamEntitlements` | [Get team entitlements](/api/reference/teams/getteamentitlements) | Both | `teamId` |
| `getTeamExternalAccessSpace` | [Read a Space's external access](/api/reference/teams/getteamexternalaccessspace) | Both | `teamId`, `spaceId` |
| `getTeamExternalAccessSummary` | [Read team external-access totals](/api/reference/teams/getteamexternalaccesssummary) | Both | `teamId` |
| `getTeamInvitation` | [Get a team invitation](/api/reference/teams/getteaminvitation) | Both | `invitationId` |
| `getTeamJoinLink` | [Get the team join link](/api/reference/teams/getteamjoinlink) | Both | `teamId` |
| `getTeamMemberOffboarding` | [Review member offboarding](/api/reference/teams/getteammemberoffboarding) | Both | `teamId`, `memberId` |
| `getTeamMemberSignIn` | [Get member sign-in](/api/reference/teams/getteammembersignin) | Both | `teamId` |
| `getTeamOAuthClient` | [Get a team OAuth client](/api/reference/teams/getteamoauthclient) | Both | `teamId`, `clientId` |
| `getTeamPlanPolicy` | [Get the team's plan policy](/api/reference/teams/getteamplanpolicy) | Both | `teamId` |
| `getTeamPurchase` | [Get a purchase](/api/reference/teams/getteampurchase) | Both | `teamId`, `purchaseId` |
| `getTeamSettings` | [Get team settings](/api/reference/teams/getteamsettings) | Both | `teamId` |
| `getTeamSubteamUsage` | [Read weekly publishing activity per subteam](/api/reference/teams/getteamsubteamusage) | Both | `teamId` |
| `getUsage` | [Get usage](/api/reference/teams/getusage) | Both | `teamId` |
| `leaveTeamLabs` | [Leave a Labs feature](/api/reference/teams/leaveteamlabs) | Both | `teamId`, `featureKey` |
| `listOAuthApps` | [List OAuth apps](/api/reference/teams/listoauthapps) | Both | `teamId` |
| `listPublicSpaceRequests` | [List pending requests to make Spaces public](/api/reference/teams/listpublicspacerequests) | Both | `teamId` |
| `listSpaceCreationDestinations` | [List Space creation destinations](/api/reference/teams/listspacecreationdestinations) | Both | — |
| `listSubTeamMembers` | [List subteam members](/api/reference/teams/listsubteammembers) | Both | `teamId`, `subTeamId` |
| `listSubTeams` | [List subteams](/api/reference/teams/listsubteams) | Both | `teamId` |
| `listTeamApprovalRules` | [List team approval rules](/api/reference/teams/listteamapprovalrules) | Both | `teamId` |
| `listTeamAutoEnrollEntries` | [List team auto-enroll domains](/api/reference/teams/listteamautoenrollentries) | Both | `teamId` |
| `listTeamCredits` | [List team credits](/api/reference/teams/listteamcredits) | Both | `teamId` |
| `listTeamDesignSystems` | [List a team's saved design systems](/api/reference/teams/listteamdesignsystems) | Both | `teamId` |
| `listTeamExternalAccess` | [List external access](/api/reference/teams/listteamexternalaccess) | Both | `teamId` |
| `listTeamExternalAccessPeople` | [List people with access](/api/reference/teams/listteamexternalaccesspeople) | Both | `teamId` |
| `listTeamExternalAccessTeamConnectors` | [List a team's configured connectors](/api/reference/teams/listteamexternalaccessteamconnectors) | Both | `teamId`, `owningTeamId` |
| `listTeamExternalAccessTeams` | [List team access defaults](/api/reference/teams/listteamexternalaccessteams) | Both | `teamId` |
| `listTeamIdentityConnections` | [List identity connections](/api/reference/teams/listteamidentityconnections) | Both | `teamId` |
| `listTeamInactiveSpaces` | [List a team's inactive Spaces](/api/reference/teams/listteaminactivespaces) | Both | `teamId` |
| `listTeamInvitations` | [List team invitations](/api/reference/teams/listteaminvitations) | Both | `teamId` |
| `listTeamLabels` | [List a team's labels](/api/reference/teams/listteamlabels) | Both | `teamId` |
| `listTeamLabs` | [List a team's Labs features](/api/reference/teams/listteamlabs) | Both | `teamId` |
| `listTeamMembers` | [List team members](/api/reference/teams/listteammembers) | Both | `teamId` |
| `listTeamMembershipRequests` | [List membership requests](/api/reference/teams/listteammembershiprequests) | Both | `teamId` |
| `listTeamMemberSignInBlocked` | [List members Require SSO would block](/api/reference/teams/listteammembersigninblocked) | Both | `teamId` |
| `listTeamMemories` | [List a team's memories](/api/reference/teams/listteammemories) | Both | `teamId` |
| `listTeamOAuthClients` | [List team OAuth clients](/api/reference/teams/listteamoauthclients) | Both | `teamId` |
| `listTeams` | [List teams](/api/reference/teams/listteams) | Both | — |
| `listTeamSkills` | [List team skills](/api/reference/teams/listteamskills) | Both | `teamId` |
| `listTeamSpaceAccessRequests` | [List the team's Space requests](/api/reference/teams/listteamspaceaccessrequests) | Both | `teamId` |
| `listTeamSpaces` | [List a team's Spaces](/api/reference/teams/listteamspaces) | Both | `teamId` |
| `listUsageBudgets` | [List usage budgets](/api/reference/teams/listusagebudgets) | Both | `teamId` |
| `lockDownTeamExternalAccess` | [Lock down Spaces](/api/reference/teams/lockdownteamexternalaccess) | Both | `teamId`, `body` |
| `redeemTeamCredit` | [Redeem a team credit](/api/reference/teams/redeemteamcredit) | Both | `teamId`, `creditId`, `body` |
| `removeSubTeamMember` | [Remove a subteam member](/api/reference/teams/removesubteammember) | Both | `teamId`, `subTeamId`, `userId` |
| `removeTeamMember` | [Remove a team member](/api/reference/teams/removeteammember) | Both | `teamId`, `memberId` |
| `resendTeamInvitation` | [Resend a team invitation](/api/reference/teams/resendteaminvitation) | Both | `invitationId` |
| `resetTeamJoinLink` | [Reset the team join link](/api/reference/teams/resetteamjoinlink) | Both | `teamId` |
| `revokeTeamIdentityConnection` | [Revoke an identity connection](/api/reference/teams/revoketeamidentityconnection) | Both | `teamId`, `connectionId` |
| `revokeTeamInvitation` | [Revoke a team invitation](/api/reference/teams/revoketeaminvitation) | Both | `invitationId` |
| `rotateOAuthAppSecret` | [Rotate an OAuth app's secret](/api/reference/teams/rotateoauthappsecret) | Both | `teamId`, `clientId` |
| `rotateTeamOAuthClientSecret` | [Rotate a team OAuth client's secret](/api/reference/teams/rotateteamoauthclientsecret) | Both | `teamId`, `clientId` |
| `setTeamAddition` | [Set a team's default or lock for a page addition](/api/reference/teams/setteamaddition) | Both | `teamId`, `slot`, `body` |
| `setUsageBudget` | [Set a usage budget](/api/reference/teams/setusagebudget) | Both | `teamId`, `body` |
| `undoNamedTeamDesignSystemChange` | [Undo the last change to a named design system](/api/reference/teams/undonamedteamdesignsystemchange) | Both | `teamId`, `systemId`, `body` |
| `undoTeamDesignSystemChange` | [Undo the last design-system change](/api/reference/teams/undoteamdesignsystemchange) | Both | `teamId`, `body` |
| `updateNamedTeamDesignSystem` | [Save changes to a named design system](/api/reference/teams/updatenamedteamdesignsystem) | Both | `teamId`, `systemId`, `body` |
| `updateOAuthApp` | [Update an OAuth app](/api/reference/teams/updateoauthapp) | Both | `teamId`, `clientId` |
| `updateSubTeam` | [Update a subteam](/api/reference/teams/updatesubteam) | Both | `teamId`, `subTeamId` |
| `updateTeam` | [Update a team](/api/reference/teams/updateteam) | Both | `teamId` |
| `updateTeamDesignSystem` | [Save a team's design-system changes](/api/reference/teams/updateteamdesignsystem) | Both | `teamId`, `body` |
| `updateTeamIdentityConnection` | [Update an identity connection](/api/reference/teams/updateteamidentityconnection) | Both | `teamId`, `connectionId` |
| `updateTeamLabel` | [Update a team label](/api/reference/teams/updateteamlabel) | Both | `teamId`, `labelId` |
| `updateTeamMemberRole` | [Change a team member's role](/api/reference/teams/updateteammemberrole) | Both | `teamId`, `memberId`, `body` |
| `updateTeamMemory` | [Update or archive a team memory](/api/reference/teams/updateteammemory) | Both | `teamId`, `memoryId` |
| `updateTeamOAuthClient` | [Update a team OAuth client](/api/reference/teams/updateteamoauthclient) | Both | `teamId`, `clientId` |
| `updateTeamSettings` | [Update team settings](/api/reference/teams/updateteamsettings) | Both | `teamId` |
| `updateTeamSkill` | [Turn a team skill on or off](/api/reference/teams/updateteamskill) | Both | `teamId`, `skillKey`, `body` |
| `uploadTeamDesignSystemAsset` | [Upload a design-system asset to WordPress media](/api/reference/teams/uploadteamdesignsystemasset) | Both | `teamId`, `body` |

### Variables

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `deleteSpaceVariable` | [Delete a Space variable](/api/reference/variables/deletespacevariable) | Both | `spaceId`, `name` |
| `deleteTeamVariable` | [Delete a team variable](/api/reference/variables/deleteteamvariable) | Both | `teamId`, `name` |
| `listSpaceVariables` | [List a Space's variables](/api/reference/variables/listspacevariables) | Both | `spaceId` |
| `listTeamVariables` | [List team variables](/api/reference/variables/listteamvariables) | Both | `teamId` |
| `renameSpaceVariable` | [Rename a Space variable](/api/reference/variables/renamespacevariable) | Both | `spaceId`, `name`, `body` |
| `renameTeamVariable` | [Rename a team variable](/api/reference/variables/renameteamvariable) | Both | `teamId`, `name`, `body` |
| `replaceSpaceVariables` | [Replace a Space's variables](/api/reference/variables/replacespacevariables) | Both | `spaceId`, `body` |
| `setSpaceVariable` | [Set a Space variable](/api/reference/variables/setspacevariable) | Both | `spaceId`, `name`, `body` |
| `setTeamVariable` | [Set a team variable](/api/reference/variables/setteamvariable) | Both | `teamId`, `name`, `body` |

### Versions

| Tool | Task | Available on | Required arguments |
| --- | --- | --- | --- |
| `compareSpaceDeploymentVersions` | [Compare deployment files](/api/reference/versions/comparespacedeploymentversions) | Both | `spaceId`, `baseVersionId`, `versionId` |
| `createSpaceVersion` | [Start a new version upload](/api/reference/versions/createspaceversion) | Both | `spaceId`, `body` |
| `createSpaceVersionComment` | [Create a version comment](/api/reference/versions/createspaceversioncomment) | Both | `spaceId`, `versionId`, `body` |
| `createSpaceVersionPreviewSession` | [Open a version in a preview session](/api/reference/versions/createspaceversionpreviewsession) | Both | `spaceId`, `versionId` |
| `deleteSpaceVersion` | [Delete a version](/api/reference/versions/deletespaceversion) | Both | `spaceId`, `versionId` |
| `exportSpaceVersionComments` | [Export version comments](/api/reference/versions/exportspaceversioncomments) | Both | `spaceId`, `versionId` |
| `finalizeSpaceVersion` | [Finalize a version](/api/reference/versions/finalizespaceversion) | Both | `spaceId`, `versionId` |
| `getSpaceVersion` | [Get a version](/api/reference/versions/getspaceversion) | Both | `spaceId`, `versionId` |
| `getSpaceVersionConventionArtifactContent` | [Read a convention artifact's content](/api/reference/versions/getspaceversionconventionartifactcontent) | Both | `spaceId`, `versionId` |
| `getSpaceVersionRoutingSummary` | [Get a version's routing summary](/api/reference/versions/getspaceversionroutingsummary) | Both | `spaceId`, `versionId` |
| `getSpaceVersionSource` | [Recover a version's editable source](/api/reference/versions/getspaceversionsource) | Both | `spaceId`, `versionId` |
| `getSpaceVersionVisualScreenshot` | [Read an initial page screenshot](/api/reference/versions/getspaceversionvisualscreenshot) | Both | `spaceId`, `versionId` |
| `listSpaceVersionComments` | [List version comments](/api/reference/versions/listspaceversioncomments) | Both | `spaceId`, `versionId` |
| `listSpaceVersionConventionArtifacts` | [List a version's convention artifacts](/api/reference/versions/listspaceversionconventionartifacts) | Both | `spaceId`, `versionId` |
| `listSpaceVersionFileLinks` | [Mint read links for a version's files](/api/reference/versions/listspaceversionfilelinks) | Both | `spaceId`, `versionId`, `path` |
| `listSpaceVersionFiles` | [List a version's files](/api/reference/versions/listspaceversionfiles) | Both | `spaceId`, `versionId` |
| `listSpaceVersionLogs` | [Read a version's publish log](/api/reference/versions/listspaceversionlogs) | Both | `spaceId`, `versionId` |
| `listSpaceVersions` | [List a Space's versions](/api/reference/versions/listspaceversions) | Both | `spaceId` |
| `promoteSpaceVersion` | [Promote a version](/api/reference/versions/promotespaceversion) | Both | `spaceId`, `versionId` |
| `refreshSpaceVersionUpload` | [Refresh a draft version's upload instructions](/api/reference/versions/refreshspaceversionupload) | Both | `spaceId`, `versionId` |
