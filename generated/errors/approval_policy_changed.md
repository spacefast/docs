---
title: "approval_policy_changed"
description: "The approval settings changed after you read them."
---

The approval settings changed after you read them.

**How to resolve:** Read the current settings and apply your change to that revision.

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
  "type": "https://spacefast.com/docs/errors/approval_policy_changed",
  "title": "Approval policy changed",
  "status": 409,
  "detail": "The approval settings changed after you read them.",
  "code": "approval_policy_changed",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
