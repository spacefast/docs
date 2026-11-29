---
title: "subscription_edit_conflict"
description: "The subscription revision changed after the version this request names."
---

The subscription revision changed after the version this request names.

**How to resolve:** Read the subscription again and resend the change against its current version.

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
  "type": "https://spacefast.com/docs/errors/subscription_edit_conflict",
  "title": "Subscription edit conflict",
  "status": 409,
  "detail": "The subscription revision changed after the version this request names.",
  "code": "subscription_edit_conflict",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
