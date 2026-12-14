---
title: Connect each visitor’s own account
description: Show a different calendar to each visitor with OAuth.
sidebar:
  order: 4
  label: Connect a calendar
---

Two instructors open the same schedule. Each should see events from their own calendar. Use a `visitor` role so each person authorizes their own connection. A [shared dashboard](/guides/private-dashboard) uses one account for everyone instead.

**Public beta.** Use a test Space on Go, Pro, or Enterprise. Give both testers access to the Space. Use separate Spacefast sign-ins and separate provider accounts.

**Let each instructor connect a calendar.**

> Add a read-only calendar to the schedule using a Spacefast visitor connector role. Let each instructor choose an account and handle a declined connection. Keep the role unbound. Run sf check, then show me how to verify in two browser profiles that each instructor sees only their own events. Stop before publishing.

## Choose a read-only tool

Ask a team owner or admin to [register a connector](/connectors#add-a-connector) that supports OAuth. Check its tools with `sf connectors list`, then `sf connectors inspect YOUR_CONNECTOR`. For a tool's input, run `sf connectors inspect YOUR_CONNECTOR --tool YOUR_TOOL`.

This example assumes a connector slug of `calendar-api` and a read-only `list_events` tool that needs no arguments and returns an `items` array with a `summary` for each event. Match both files below to your connector. Choose a tool that reads the signed-in account's own calendar.

```jsonc sf.jsonc
{
  "connectors": {
    "calendar": {
      "connector": "calendar-api",
      "as": "visitor",
      "tools": ["list_events"]
    }
  }
}
```

`calendar` names the role in the URL. If you already have `spacefast.config.ts`, put the role there. Leave the role unbound. Each visitor will choose an account.

## Show the connection prompt

Save this page at the project root. A visitor can decline the provider prompt and come back later. The page asks for a connection only when Spacefast returns a connection URL.

```html index.html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>My calendar</title>
<h1>My calendar</h1>
<p id="status" role="status">Loading events…</p>
<a id="connect" hidden>Connect my calendar</a>
<button id="retry" hidden>Check again</button>
<ul id="events"></ul>
<script type="module">
  const status = document.querySelector("#status");
  const connect = document.querySelector("#connect");
  const events = document.querySelector("#events");
  const retry = document.querySelector("#retry");

  async function load() {
    connect.hidden = retry.hidden = true;
    events.replaceChildren();
    status.textContent = "Loading events…";
    try {
      const response = await fetch("/__spacefast/connectors/calendar/list_events");
      const result = await response.json();
      if (result.state === "ok" && Array.isArray(result.data?.items)) {
        status.textContent = result.data.items.length ? "Your events" : "No events";
        for (const event of result.data.items) {
          const li = document.createElement("li");
          li.textContent = event.summary || "Untitled event";
          events.append(li);
        }
      } else if (["connect_required", "reconnect_required"].includes(result.state)
                 && result.connectUrl) {
        status.textContent = "Choose the account to show.";
        connect.href = result.connectUrl;
        connect.hidden = false;
      } else {
        status.textContent = result.message || result.code || "Check the tool response.";
        retry.hidden = result.state !== "running";
      }
    } catch {
      status.textContent = "Calendar unavailable.";
      retry.hidden = false;
    }
  }

  retry.addEventListener("click", load);
  await load();
</script>
</html>
```

## Check account isolation

1. Run `sf check` and publish a [preview](/channels) with `sf publish --target preview`. Visitor connections work in previews.
2. Open that version in the first browser profile. Choose **Connect my calendar**, sign in, and approve the provider's request. Look for an event unique to that account.
3. Open the same URL in another profile with a different Spacefast account. Before connecting, check that the first person's events are absent. Connect the second calendar. Reload both profiles and compare the results.
4. Run `sf connectors visitors list --space YOUR_TEST_SPACE` to review the connected accounts. A visitor connection should never fall back to a team account.

If Spacefast returns `connector_oauth_required`, the connector needs an OAuth method. For `connector_oauth_app_required`, ask the team admin to configure the provider's OAuth app. See [connection states](/connectors#states-and-errors) for tool and policy errors.
