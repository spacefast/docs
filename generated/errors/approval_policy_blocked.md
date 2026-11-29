---
title: "approval_policy_blocked"
description: "An account, Space, team, or organization approval policy blocks this agent action."
---

An account, Space, team, or organization approval policy blocks this agent action.

**How to resolve:** Do not retry automatically. Check which approval rule or emergency pause blocked the action in Approvals settings or via POST /v1/approvals/policy/simulate.

<div data-pagefind-ignore>

## Error shape

Every Spacefast API error is an RFC 9457 problem document, served as
`application/problem+json`.

- `code` is stable and machine-readable.
- `type` links to this page.
- `title` is a short label.
- `status` repeats the HTTP status.
- `detail` explains this occurrence.
- `pointer`, when present, is an RFC 6901 JSON Pointer at the offending field in the request body.
- `details`, when present, carries structured context.

Match on `code`, never on `detail`.

```json
{
  "type": "https://spacefast.com/docs/errors/approval_policy_blocked",
  "title": "Approval policy blocked",
  "status": 422,
  "detail": "An account, Space, team, or organization approval policy blocks this agent action.",
  "code": "approval_policy_blocked",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
