---
title: "subscription_revision_not_submitted"
description: "A subscription revision must be submitted before it is approved."
---

A subscription revision must be submitted before it is approved.

**How to resolve:** Submit the revision, then approve it.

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
  "type": "https://spacefast.com/docs/errors/subscription_revision_not_submitted",
  "title": "Subscription revision not submitted",
  "status": 409,
  "detail": "A subscription revision must be submitted before it is approved.",
  "code": "subscription_revision_not_submitted",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
