---
title: "tag_graph_revision_conflict"
description: "The tag revision's graph changed after the version this request names, or the request named no version."
---

The tag revision's graph changed after the version this request names, or the request named no version.

**How to resolve:** Read the revision again and resend with `If-Match: graph_rev_N`, using the current version in `details.currentGraphRevision`.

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
  "type": "https://spacefast.com/docs/errors/tag_graph_revision_conflict",
  "title": "Tag graph revision conflict",
  "status": 409,
  "detail": "The tag revision's graph changed after the version this request names, or the request named no version.",
  "code": "tag_graph_revision_conflict",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
