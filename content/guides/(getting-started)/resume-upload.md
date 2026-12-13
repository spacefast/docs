---
title: Resume an interrupted upload
description: Continue a file transfer and prepare a version without promoting it.
sidebar:
  label: Resume an upload
  order: 7
---

Use this workflow for an API client or agent sending a file across multiple calls. If `sf publish` is already handling the transfer, keep using the CLI. If you already have a version ID, see [Refresh an existing upload](#refresh-an-existing-upload).

Use an [authenticated client](/api/authentication) with permission to write and publish to a test Space. Send requests to `https://api.spacefast.com`. Use a fresh [Idempotency-Key](/api/idempotency) for each distinct POST and reuse it only to retry that same request.

**Test what happens when the connection drops.**

> Add a local test for our Spacefast upload client. Simulate a lost response after the server accepts the first chunk. Read the upload status, resume at `nextChunkIndex` and verify the completed file’s SHA-256. Check that the publish request sets `channel` to `null`. Keep all requests inside the test.

## Create and interrupt a transfer

Send [`POST /v1/uploads`](/api/reference/spaces/createupload). Replace `YOUR_TEST_SPACE_ID` and give each new upload a unique `operationId`. Keep it unchanged on retries.

```json
{
  "operationId": "field-school-schedule-01",
  "spaceId": "YOUR_TEST_SPACE_ID",
  "files": [{ "path": "schedule.html", "contentType": "text/html" }]
}
```

Save `data.id` as the upload ID and `data.files[0].id` as the file ID. Send the first [chunk](/api/reference/spaces/appenduploadchunk) to `POST /v1/uploads/{uploadId}/files/{fileId}/chunks`.

```json
{ "index": 0, "contents": "<h1>Field School</h1>", "encoding": "utf8" }
```

Stop here. Imagine the connection closed before you saw the response.

## Continue from the server's position

[Read the upload](/api/reference/spaces/getupload) with `GET /v1/uploads/{uploadId}`. Find the file by ID and check `acceptedBytes` and `nextChunkIndex`.

- If the next index is `0`, retry the first chunk unchanged.
- If it's `1`, send the following body to the same chunks URL with a new idempotency key.
- If it's `2`, both chunks have arrived. Skip to completion.

```json
{ "index": 1, "contents": "<p>Walk at sunrise</p>", "encoding": "utf8" }
```

Chunks are sequential and start at zero. Each holds up to 16 KiB of decoded data. Use `base64` for binary chunks. If you changed the original file, start a new upload. Check `expiresAt` before resuming after a long break.

## Finish without changing live

1. Send `{}` to [`POST /v1/uploads/{uploadId}/complete`](/api/reference/spaces/completeupload). Check for `data.status` of `complete`. Compare the file's `sha256` with the digest of the joined bytes, with no newline between chunks.
2. Send the following body to [`POST /v1/publish`](/publish), replacing both IDs. Keep the explicit `null`. Omitting `channel` publishes to live by default.

```json
{ "spaceId": "YOUR_TEST_SPACE_ID", "uploadId": "YOUR_UPLOAD_ID", "channel": null }
```

Follow the [publish receipt](/api/long-running-operations). Open `/schedule.html` on the ready version. Check the heading and start time, then confirm that the live version hasn't changed.

## Refresh an existing upload

If a version is already waiting for files, use `POST /v1/spaces/{spaceId}/versions/{versionId}/uploads/refresh`. Send only the missing files listed in the response. For a build waiting for its source archive, use `POST /v1/builds/{buildId}/uploads/refresh` and follow the new archive upload instructions. Keep upload URLs private.
