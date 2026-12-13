---
title: Review client access and export an audit log
description: Check access and verify an audit export.
sidebar:
  order: 5
  label: Audit team access
---

A client asks who can see their proposal and who published changes last week. Answer the access question with [Security Review](/security) and the history question with [Activity](/activity). A person can have access without appearing in last week's log.

Start as an Enterprise parent team owner or admin. Confirm that you can read the relevant subteams and Spaces. Use a private location outside the project for reports.

**Separate current access from last week’s activity.**

> Review the selected proposal Space without changing it. Summarize who can open the proposal by grant type and path. Separately, report publishing events for the last complete Monday through Sunday in UTC. Flag gaps in access or history. Keep names, email addresses, passwords and private links out of the report.

## Review current access

1. Open **Security Review** on the parent team. Check the client subteam and the owner of each Space. The [summary](/api/reference/teams/getteamexternalaccesssummary) tells you if permissions hide any entries.
2. Open the proposal Space. Record public paths, active links, passwords, and grants that cover previews. Review [Share](/share) for exact targets and scopes. A public path can admit someone who never appears in **People**.
3. In **People**, filter by **Outside company domains**. Check guest invitations, pending memberships, and external identities against the client roster. The filter uses the domains under **Join link**. Review company accounts too.
4. Check each team connection that supplies data to the Space. Verify the [audience that can read through it](/connector-accounts).
5. Give each Space owner the affected path, grant type, intended audience, and an action to review. Leave passwords and links out of the report. Record any areas you couldn't inspect.

Keep this pass read-only. [Lock Down](/security#lock-down-spaces) revokes links and passwords permanently. If someone has left, [check their connections](/guides/team-offboarding) first.

## Check sign-in before changing access

For employees, [review blocked members](/member-sign-in#check-for-blocked-members) and verify each required email domain before enforcing company sign-in.

For a client portal with an [existing identity connection](/sso), grant a test subject access to `/docs/**`. Use two browser profiles with no team membership or other grants. Sign in at the provider with the allowed subject and open `/docs/agenda`. Confirm a private sibling path stays closed. Try the same agenda with an unlisted test subject. That visit should fail even after the provider signs the visitor in.

## Count publishing work

Set `TEAM_ID` to the parent team ID and supply a [Spacefast API key](/api-keys) that can read the team. This [weekly report](/api/reference/teams/getteamsubteamusage) returns the two most recent complete Monday through Sunday periods in UTC.

```bash
curl --fail-with-body -sS \
  "https://api.spacefast.com/v1/teams/$TEAM_ID/subteam-usage?weeks=2" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Match `data.teams[].weeks[]` by `weekStart`. Count versions against the Space's current owning team.

| Field | What to report |
| --- | --- |
| `versions` | Versions that became ready, excluding settings republishes |
| `publishers` | Distinct people who published. Agent and key publishes count for their approver. Builds without a person can increase versions without increasing publishers. |
| `updatedSpaces` | Spaces with a new version |
| `collaborativeSpaces` | Updated Spaces with at least two publishers |

If one designer published in both subteams, adding their publisher counts would count that designer twice. Use `data.total` for the combined count. For individual events, use the audit log.

## Verify the CSV

1. In **Team settings → Activity**, select the Space and the same UTC week. For promotions, filter by `version.promoted`. To review all activity, clear the event filter.
2. Check the [visible history window](/activity#retention). If it starts inside the requested week, mark the report incomplete.
3. [Request the export](/activity#export-activity-as-csv) and download it as the signed-in requester. Save the original as `activity.csv`. Save this script beside it and run `python3 verify-export.py` from that folder.

```python verify-export.py
import csv
import json

with open("activity.csv", encoding="utf-8-sig", newline="") as source:
    rows = csv.DictReader(source)
    events = 0
    for row in rows:
        if row["event_code"] == "export.complete":
            break
        events += 1
    else:
        raise SystemExit("Missing completion row")
    if next(rows, None) is not None or json.loads(row["details"])["events"] != events:
        raise SystemExit("Unexpected row count or misplaced completion row")
    print(f"Event count before the completion row = {events}")
```

Check a known promotion against the Space ID, actor, and UTC time. A complete file can still have the wrong filters. If the event is missing, verify the team, time range, and result filter before drawing conclusions.
