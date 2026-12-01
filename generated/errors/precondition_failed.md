---
title: "precondition_failed"
description: "None of the strong entity-tags in If-Match match the current resource."
---

None of the strong entity-tags in If-Match match the current resource.

**How to resolve:** Read the resource and use its current ETag after reviewing your change.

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
  "type": "https://spacefast.com/docs/errors/precondition_failed",
  "title": "Precondition failed",
  "status": 412,
  "detail": "None of the strong entity-tags in If-Match match the current resource.",
  "code": "precondition_failed",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
