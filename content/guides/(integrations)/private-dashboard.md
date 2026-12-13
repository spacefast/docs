---
title: Build a private CRM dashboard
description: Show a deal count through a read-only CRM connection.
sidebar:
  order: 3
  label: Build a dashboard
---

Show your sales team how many deals a CRM query returned. Add a [Connector](/connectors) to a static page. Spacefast keeps the CRM credential on the server and limits which tools the page can call. You can keep the rest of the site as plain HTML.

> **Public beta.** Connectors require Go, Pro, or Enterprise. Use a team owner or admin account and a test CRM connection. Everyone who can open the Space can read the tool's full response, even if the page displays only a count.

**Build a deal counter with a test connection.**

> Inspect the read-only tools on our test CRM connection. Find one that lists deals in the sales pipeline. Stop if the team shouldn’t see every field it returns. Pin the pipeline in the Spacefast connector role and show the count for one page. Test empty and failed reads with sample data. Run sf check and show me the local changes. Wait for approval to publish.

## Choose a read-only tool

1. In **Connectors**, [connect a team account](/connectors#connect-an-account) with access only to data your viewers can read.
2. Run `sf connectors connections list` in the signed-in [CLI](/cli). Copy the connection ID.
3. Replace `CONNECTION_ID` in `sf connectors connections inspect CONNECTION_ID`. Find a read-only operation that lists deals. Check its arguments, output fields, and team policy.

The example assumes a connector named `hubspot`, a tool named `list_deals`, a pipeline value of `sales`, and an array called `results`. Use the names and values from your connection. If the tool can return sensitive fields, restrict the account or choose a narrower operation before you proceed.

## Pin the pipeline

Create a new folder for the dashboard. Add `sf.jsonc` with one role, `crm`. The role exposes only the selected tool. Spacefast enforces the pipeline argument on the server and can reuse a successful read for 60 seconds.

```jsonc sf.jsonc
{
  "connectors": {
    "crm": {
      "connector": "hubspot",
      "as": "team",
      "tools": ["list_deals"],
      "args": { "list_deals": { "pipeline": "sales" } },
      "cache": "60s"
    }
  }
}
```

If your project already uses `spacefast.config.ts`, add the `connectors` block there. The TypeScript file takes precedence.

## Display the count

Save this as `index.html`. If your tool has a different name, change the last part of the request path too. Use the array your tool returns in place of `result.data.results`.

```html index.html
<!doctype html>
<html lang="en">
<title>Sales dashboard</title>
<h1>Sales dashboard</h1>
<p id="count" role="status">Loading deals…</p>
<button id="retry" hidden>Check again</button>
<script type="module">
  const output = document.querySelector("#count");
  const retry = document.querySelector("#retry");

  async function loadDeals() {
    retry.hidden = true;
    output.textContent = "Loading deals…";
    try {
      const response = await fetch("/__spacefast/connectors/crm/list_deals");
      const result = await response.json();
      if (result.state === "running") {
        output.textContent = "Still loading. Check again in a moment.";
        retry.hidden = false;
      } else if (result.state !== "ok") {
        output.textContent = result.message || result.code || "Check the connection.";
      } else if (Array.isArray(result.data?.results)) {
        output.textContent = "Deals on this page: " + result.data.results.length;
      } else {
        output.textContent = "Check the tool's output format.";
      }
    } catch {
      output.textContent = "Could not load deals.";
    }
  }

  retry.addEventListener("click", loadDeals);
  await loadDeals();
</script>
</html>
```

If the read is still running, wait a moment and select **Check again**. The number counts deals in one page of results. To report the total across all pages, use a total supplied by your CRM or follow its pagination.

## Publish and check who has access

Sign in with the team that owns the connection. In the new folder, run the following commands. The publish creates a private team Space and a live version. For an existing Space, confirm that it is private before publishing. Pass `--space YOUR_SPACE` instead of `--access private`. The access flag only sets initial access when creating a Space.

```bash
sf check
sf publish --access private
sf connectors bindings
```

1. Check **Share**. Keep the Space private with no passwords or share links. Confirm that team members with access may see the CRM response.
2. Check that `crm` uses the intended connection. A live publish can bind the only eligible account automatically. If the role is unbound, run `sf connectors bind crm CONNECTION_ID` with your connection ID.
3. If the state is `needs_serving_grant`, review the connection's [site serving settings](/connectors#bind-an-account-and-site-serving). A team owner or admin can allow site serving for that connection. Keep public serving off.
4. Open the dashboard as a team member. Compare the count with the same page of results for the same pipeline in your CRM. Allow for the cache interval.
5. In a signed-out window, check that neither the page nor the connector URL returns CRM data.

A preview can read an existing binding but won't bind a new team account automatically. If the page says `connection_forbidden`, check the role, the serving grant, and sharing before changing any permissions.
