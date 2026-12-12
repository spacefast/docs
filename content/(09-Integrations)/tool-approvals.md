---
title: Tool policies and approvals
description: Check a connector rule without running the tool and find the result of a call waiting on a person.
sidebar:
  order: 3
  label: Tool approvals
---

> **Public beta** Connectors require a Go, Pro, or Enterprise plan.

A team might let a dashboard read deals freely but require a person to review a proposed update. Check the exact tool address first. Approval to [serve data to a Space](/connector-accounts) and approval to run a tool are separate decisions.

## Policy rules and approvals

Each policy rule pairs an address pattern with an action.

| Pattern | Matches |
| --- | --- |
| `*` | Every tool |
| `<connector>/*` | Every tool on every account of one connector |
| `<connector>/<tool>` | One tool on every account of one connector |
| `<connectionId>/*` | Every tool of one account |
| `<connectionId>/<tool>` | One tool on one account |

| Action | Dashboard label | When a call matches |
| --- | --- | --- |
| `approve` | **Runs freely** | Runs immediately |
| `require_approval` | **Ask first** | Parks until a person approves or denies it |
| `block` | **Blocked** | Refuses the call. Check the [error code](/connectors#states-and-errors) for the action and role. |

On a Space, a blocked read or a blocked write through a `visitor` role returns `connection_forbidden`. A blocked write through a `team` or `personal` role returns `connector_tool_blocked`.

Check the following rules when a tool behaves differently than expected.

- **Most specific pattern wins.** Spacefast evaluates rules by specificity, not creation order.
- **Team rules are a floor.** A **Personal** rule can tighten a **Team** rule, never loosen it.
- **Unmatched tools use the source's default.** A tool can also ask for approval itself.
- **Pattern and owner are fixed.** Delete the rule and add a new one to change either. Deleting a block hands its tools back to the next matching rule.

Manage rules under [**Policies**](https://my.spacefast.com/?to=/:team/connectors/policies). An API key can add **Team** rules only. Replace the sample connection ID and tool with an address from your connector. The first command checks the rule without calling the tool. Use the second only if you intend to change the policy.

```bash
sf connectors policies explain cxn_example/deals.update
sf connectors policies add cxn_example/deals.update --action require_approval
```

Use a wildcard like `'*'` when you intend a team-wide default rather than testing one tool. On Enterprise plans, team owners and admins can also set a team-wide connector allowlist or blocklist.

## Try one change with a reviewer

Choose a sandbox account and a disposable test record. Replace `cxn_example/deals.update` with the address you checked above. Match the JSON fields to your tool's input schema. Use the same team throughout.

1. Run `sf connectors policies explain cxn_example/deals.update`. Stop unless the result requires approval. A tool that runs freely can change the record immediately.
2. Submit the proposed change once. Give each new test a unique idempotency key.

```bash
sf connectors run --tool cxn_example/deals.update \
  --args '{"id":"TEST_DEAL","stage":"review"}' \
  --idempotency-key field-school-review-01
```

3. Check that the run is waiting and that the provider still shows the old value. Ask the reviewer to compare the record ID and stage with the intended change.
4. After the reviewer approves, run `sf connectors run inspect RUN_ID` with the original ID. Check the provider's history for one change. If the run is still processing, inspect it again. Resubmitting with a new key can create another change.

## Approve or deny a parked run

A parked run returns an `approvalUrl` and appears in two dashboard views:

- [**Approvals**](https://my.spacefast.com/approvals), under **Connector calls awaiting approval**.
- [**Runs**](https://my.spacefast.com/?to=/:team/connectors/runs), filtered to **Waiting on you**. Click **Review** to inspect the matched rule, arguments, and deadline before approving, or click **Deny** on the row.

**Approve** runs the call once. **Deny** fails it with `connector_approval_declined`. A parked run expires after 15 minutes.

Approvals require a signed-in person. A CLI login or API key trying to approve fails with `human_approval_required`. Read the settled outcome with `sf connectors run inspect <runId>`. Approving in the dashboard executes the call and settles the run, so `sf connectors run resume <runId>` applies only while the run still awaits a decision (a settled run returns `connector_run_not_resumable`). Pass `--deny-unattended` on `sf connectors run` to fail immediately with `connector_approval_required` instead of parking.

Run `sf connectors policies explain` again after changing a rule. If the result is still blocked, check more specific patterns and the team policy. See [agent approvals](/approvals) for decisions that apply outside connector calls.
