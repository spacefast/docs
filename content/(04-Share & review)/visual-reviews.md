---
title: Visual reviews
description: Inspect a deployed Space version, capture annotated screenshots, and collect feedback before promotion
sidebar:
  order: 3
  label: Screenshot reviews
---

Review a ready version before promoting it to `live`. Use the version ID to keep the review on the same deployment even if someone publishes again.

[Send an annotated screenshot to an agent](/guides/screenshot-feedback) and check the next preview.

## How a visual review works

1. **Open the version** with [`getSpaceVisualPreview`](/api/reference/spaces/getspacevisualpreview) (`GET /v1/spaces/{spaceId}/visual-preview?versionId={versionId}`). For a claimed Space, follow `openUrl` to sign in and open the page with the Space bar and [Comments](/comments).
2. **Capture a screenshot** with [`getSpaceVersionVisualScreenshot`](/api/reference/versions/getspaceversionvisualscreenshot) (`GET /v1/spaces/{spaceId}/versions/{versionId}/visual-screenshot`). Pass `overlays` to draw pins and boxes. The screenshot comes from a separate page load, so it won't capture unsaved form entries or other browser state.
3. **Collect feedback** in [version comments](/comments#comment-on-a-version-or-the-live-space). An agent can [list the version's threads](/api/reference/versions/listspaceversioncomments) and [add a comment](/api/reference/versions/createspaceversioncomment).

## Existing temporary reviews

The one-hour review API is deprecated. Existing integrations can still use their private review link and submit one batch of annotations. The link expires after one hour. Submitted notes stay readable through `GET /v1/visual-reviews/{reviewId}`. Use Comments for further feedback.

## Space thumbnails and social cards

Two read endpoints capture public or authorized visual snapshots outside a review session:

| Endpoint | Operation | What it returns |
| --- | --- | --- |
| `GET /v1/spaces/{spaceId}/thumbnail` | [`getSpaceThumbnail`](/api/reference/spaces/getspacethumbnail) | Captured thumbnail of a live Space (public for public Spaces, credential-gated for private Spaces) |
| `GET /v1/screenshots/page` | [`getPageScreenshot`](/api/reference/spaces/getpagescreenshot) | `1200x630` social card (`og:image`) of a public page; returns `503` with `Retry-After` while rendering |

## Error codes

| Code | Cause | Recovery |
| --- | --- | --- |
| [`visual_review_expired`](/errors/visual_review_expired) | The one-hour temporary review session expired | Read any submitted feedback. Recreate unsent notes in [version comments](/comments). |
| [`visual_review_forbidden`](/errors/visual_review_forbidden) | The caller cannot access the review or its version | Use the account that started the review and confirm Space access |
| [`visual_review_submitted`](/errors/visual_review_submitted) | The review already received a different feedback batch | Read the existing submission and add follow-up notes in [version comments](/comments) |
| [`visual_review_invalid_note`](/errors/visual_review_invalid_note) | Duplicate note ID or `captureStatus: "ready"` without an attached image | Use unique note IDs and match `captureStatus` to whether an image is present |
| [`visual_review_invalid_image`](/errors/visual_review_invalid_image) | Attached screenshot is not a valid PNG payload | Re-capture as PNG or submit the note without an image |
| [`visual_review_context_too_large`](/errors/visual_review_context_too_large) | Selected DOM context exceeds the per-note limit | Select a smaller element and submit again |
| [`visual_review_too_large`](/errors/visual_review_too_large) | Total feedback batch exceeds the screenshot delivery limit | Remove one or more screenshots and submit again |

See [Channels and previews](/channels) and the Space's [**Versions**](https://my.spacefast.com/?to=/:team/:space/versions) page to publish preview versions (`sf publish --target preview`) and promote verified builds to `live`.
