---
title: "campaign_edit_conflict"
description: "This campaign changed after the editor loaded it, so the save, preview or send was refused."
---

This campaign changed after the editor loaded it, so the save, preview or send was refused.

**How to resolve:** Reload the campaign's current draft, reapply your changes, and try again.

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
  "type": "https://spacefast.com/docs/errors/campaign_edit_conflict",
  "title": "Campaign edit conflict",
  "status": 409,
  "detail": "This campaign changed after the editor loaded it, so the save, preview or send was refused.",
  "code": "campaign_edit_conflict",
  "requestId": "req_4mz0v8qk"
}
```

See the full list of error codes in the [error reference](/errors).

</div>
