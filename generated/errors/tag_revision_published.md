---
title: "tag_revision_published"
description: "Published tag revisions are immutable and can't be abandoned."
---

Published tag revisions are immutable and can't be abandoned.

**How to resolve:** Release a different revision instead, or roll back to an earlier one.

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
  "type": "https://spacefast.com/docs/errors/tag_revision_published",
  "title": "Tag revision published",
  "status": 409,
  "detail": "Published tag revisions are immutable and can't be abandoned.",
  "code": "tag_revision_published",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
