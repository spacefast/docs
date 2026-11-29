---
title: "tag_release_conflict"
description: "The tag release pointer or the revision changed before this release was applied."
---

The tag release pointer or the revision changed before this release was applied.

**How to resolve:** Read the revision and its current release again, then release again. `details` names the current release (`currentRevisionId`) or the current edit version (`currentEditVersion`).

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
  "type": "https://spacefast.com/docs/errors/tag_release_conflict",
  "title": "Tag release conflict",
  "status": 409,
  "detail": "The tag release pointer or the revision changed before this release was applied.",
  "code": "tag_release_conflict",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
