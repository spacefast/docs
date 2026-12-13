---
title: Hand a site over to a client
description: Transfer a project and check the new owner's access.
sidebar:
  order: 5
  label: Hand a Space to a client
---

A site can keep serving after a transfer while its next build fails. Plan the handoff around the client's first update.

**Plan the client’s first update.**

> Read the selected Space’s settings and prepare a handoff checklist for the receiving team. Flag anything that could interrupt access, domain service or the next build. List integrations to reconnect and variable names only. End with a footer edit the client can verify in a preview. Leave ownership and settings unchanged.

## Prepare the client team

Ask an owner or admin of the current team to handle the transfer. Confirm the receiving team with the client. A [Space transfer](/space-transfers) can complete immediately.

- **Site.** Record the live address and version number. Agree on a time to switch accounts and test integrations.
- **Source.** Give the client access to the editable project and its Git history. A published folder can lack the source files that produced it.
- **Access.** Compare the intended audience with the receiving team's settings. If the team enforces **Private spaces only**, the transfer revokes public grants. Resolve that conflict before moving a public site.
- **Domains.** List the customer-facing addresses. Identify who controls the DNS records and renewal. Check for [Spacefast DNS restrictions](/space-transfers#check-custom-domains) before you schedule the move.
- **Costs.** Check the client's plan, domain allowance, and [usage budget](/usage#usage-budgets). Billing for the Space follows the receiving team. [Boost](/pricing#per-space-boost) ends if the Space leaves the current parent team and its subteams.
- **Credentials.** List the names of secret variables and the services that supply them. Have the client prepare credentials under their own accounts. Keep secret values out of the handoff document.

## Transfer the Space

1. Open **Space settings → General** and select **Move Space…**.
2. Choose the client team or enter its dashboard URL or slug. Check the destination before you confirm with the Space slug.
3. For a pending request, an owner or admin of the client team has seven days to [inspect and accept the transfer](/space-transfers#list-inspect-accept-and-cancel-transfers). The sending team retains control until acceptance.

Ask the client to find the Space on their own dashboard. Compare its live address and version with the ones you recorded.

## Verify the next update together

Have the client complete each check that applies.

| Task | Check |
| --- | --- |
| [Reconnect Git](/git#connect-a-github-repository) and review source sharing | A preview branch build uses the expected commit. |
| Restore [secret variables](/environment-variables) and replace revoked Space API keys in automation | Test a server operation that uses the new secret. Keep secret values out of the logs. |
| Reconnect [integrations](/connectors) and bind the Space's roles | Check that a familiar record loads from the right account. Visitors who connected their own accounts need to reconnect. |
| Review [Share](/share), labels, and the primary contact | The right people can open the site. Check the public URL signed out if the site should be public. |

Finish with a small edit the client makes, such as changing the footer in a [preview](/channels). Confirm the edit appears there and the live page still shows the previous footer.
