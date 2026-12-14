---
title: Files and uploads
description: Publish static assets, manage private uploads in SpacePress, and use the shared client from a Worker.
sidebar:
  order: 5
---

A school's logo ships with the website. An instructor can replace a cover photo in the editor. Students need a private place to upload assignments. You can publish the logo with any site. For uploads, include [SpacePress](/spacepress) in your project. Your existing frontend and Workers can run alongside the app.

| File | Where to put it | Who can read it |
| --- | --- | --- |
| Logo, stylesheet or brochure | [Published files](/publish) in a version | Visitors who can reach the asset under your sharing rules |
| Workshop cover | [Media Library](/editor#prepare-a-card-image) selected with `f.media()` | Readers who can open the media URL. Check the URL separately from the page. |
| A student's assignment | A managed file bucket linked to an app record | Readers allowed by the bucket rules and anyone with a valid signed download URL |
| A generated PDF you manage by object ID | [Object storage](#object-storage) | Private by default. Choose public access only for files you intend to share. |

## Define an upload bucket

In a [managed app](/spacepress), declare a file bucket alongside the schema. This one accepts PDF files up to 10,000,000 bytes. Signed-in students can upload, and only the owner can read or delete an upload through the bucket.

```ts sp/files.ts
import { files } from "spacepress";

export const assignments = files({
  accept: ["application/pdf"],
  maxBytes: 10_000_000,
  access: { create: "authenticated", read: "owner", delete: "owner" },
});
```

Use `f.file(assignments)` on the submission record. Before attaching the file, check that its owner matches the signed-in student in the [mutation](/actions). Keep a file ID in the record and request a fresh download link for an authorized reader. Anyone with a signed URL can use it while it's valid. Keep those links out of logs and public pages.

[Upload a private attachment](/guides/private-attachments) and test with separate accounts. Check that the second student can't attach the first student's PDF or obtain a download link for it.

### Keep the right copy

SpacePress previews have their own private file area for bucket uploads. New uploads stay in that preview. Rolling back a published version does not restore user uploads. Include private files in your [recovery plan](/guides/recovery-drill).

<a id="what-it-is"></a>

## Object storage

Use SpacePress object storage for files your code manages by ID, such as a workshop handout. A [Worker](#use-storage-from-a-worker) can use the shared Space client when the same version includes a SpacePress app. Uploads from the dashboard, CLI and API require SpacePress on the live version. A preview alone does not enable them.

Objects belong to the Space. Previews and live versions share the same objects, so use a separate Space for upload tests. Object IDs stay the same across releases. A managed bucket's `f.file()` field expects that bucket's file ID. Use a bucket when each visitor should have access only to their own uploads.

A private object has no public read link. Signed-in visitors who know its ID can read it. Use a [bucket with owner rules](#define-an-upload-bucket) for personal files.

Store the object's ID when you upload it. Two files can share a filename and still have different IDs. Set `public` at upload time only for files visitors should be able to read.

| Field | Notes |
| --- | --- |
| `id` | 32 hex characters, matching `/^[a-f0-9]{32}$/` |
| `contentType` | From the uploaded object's `Content-Type`, up to 255 characters |
| `filename` | Display and download name only; optional |
| `size` | Bytes |
| `sha256` | Content digest |
| `uploaderId` | Who uploaded it |
| `createdAt` | Timestamp |
| `public` | Whether visitors can read it |
| `url` | The returned URL for reading the object. Public URLs include a read key. |

Keep the `url` field Spacefast returns, including its query string. If the URL is relative, resolve it against the Space’s hostname.

`filename` is presentation only. Path separators, control characters, `.`, and `..` are refused rather than stripped, so the value you send is the value that comes back.

## Use storage from a Worker

Install the shared client in your [Worker](/functions) project and publish it with the SpacePress app. Create the client inside the handler so it uses the current request and the version's permissions.

```bash
npm install @spacefast/space
```

Try this route on a private SpacePress test app that only you can open. It stores a PDF as a private object. The handler accepts uploads from anyone who can reach it. For a visitor-facing form, use the [managed bucket and owner check](/guides/private-attachments).

```ts functions/api/upload.ts
import { createSpaceServer, type SpaceEnvBindings } from "@spacefast/space/server";

export async function POST(request: Request, { env }: { env: SpaceEnvBindings }) {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Missing file" }, { status: 400 });
  if (file.type !== "application/pdf" || !file.size || file.size > 5 * 1024 * 1024) {
    return Response.json({ error: "Choose a PDF up to 5 MiB." }, { status: 400 });
  }
  const { storage } = createSpaceServer(request, env);
  const object = await storage.objects.upload(file);
  return Response.json({ id: object.id, url: object.url }, { status: 201 });
}
```

If your framework adapter provides a request context, import `getSpace` from the same package entry point and use `getSpace().storage.objects`. Check the visitor's access before returning private bytes from a Worker.

Use these methods on `storage.objects`.

| Method | Returns |
| --- | --- |
| `upload(file, options?)` | Metadata including the object ID. Accepts a Blob, ArrayBuffer, Uint8Array or string. Set `contentType` for raw bytes. Objects are private unless you set `public: true`. |
| `get(id: string)` | A `Response`, or `null` when not found |
| `delete(id: string)` | Nothing (idempotent if already absent) |

### Move an existing Worker to the shared client

Direct access through `env.STORAGE` is deprecated. Existing deployments keep working. Before publishing a new version, [add SpacePress to your project](/guides/static-and-spacepress) and replace `env.STORAGE` with `createSpaceServer(request, env).storage.objects`. Keep your object IDs and existing URLs. You do not need to upload the files again.

New standalone Workers and static sites can serve [published assets](/publish). If you switch away from SpacePress, you can still list, download and delete existing objects using the [CLI](#upload-list-download-and-delete-from-the-cli) or [API](#api). To resume uploads, publish a version that includes SpacePress.

## Upload from the API

Send the raw file as the request body. The `Content-Type` header becomes the object's content type, `?filename=` sets the display name, and `?public=true` makes the object public. Without `?public=true`, the object is private.

```bash
curl -X POST "https://api.spacefast.com/v1/spaces/$SPACE_ID/storage?filename=handout.pdf" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/pdf" \
  --data-binary @handout.pdf
```

A successful upload returns `201`. If you receive `409 runtime_kind_mismatch`, check that the live version includes SpacePress.

## Upload, list, download, and delete from the CLI

Run these commands in a private folder outside your project so neither file ships with the next release. Replace `YOUR_TEST_SPACE` with the slug of your test Space and `OBJECT_ID` with the ID from the upload receipt.

```bash
sf storage put handout.pdf --content-type application/pdf --space YOUR_TEST_SPACE
sf storage list --limit 100 --space YOUR_TEST_SPACE
sf storage download OBJECT_ID --output handout-copy.pdf --space YOUR_TEST_SPACE
```

`sf storage` and `sf storage list` (alias `ls`) do the same thing. When there is another page, the output ends with a `Next cursor:` line to pass back through `--cursor`.

`sf storage put` uploads a private object unless you pass `--public`. `sf storage download` saves to `--output` or a file named after the id, and never overwrites an existing file.

`sf storage delete` confirms first. The id must be the 32-character id the list prints; a prefixed value like `private/<id>` is refused. Delete is idempotent, so removing an object that is already gone reports that it was absent rather than failing.

## Dashboard

To upload to a Space with a live SpacePress app, follow these steps.

1. Open the Space's [**Storage**](https://my.spacefast.com/?to=/:team/:space/storage) page.
2. Select **Upload Files** and choose the files to upload.

The per-file limit appears inline. Deleting prompts first because it removes the object for every visitor.

[Comment attachments](/comments) follow the Space’s collaboration settings. Turning on attachments lets commenters share files in a review. It does not give a standalone Worker an object storage binding.

## VideoPress

The **VideoPress** dashboard preview shows how adaptive playback looks. The preview has no upload or activation control. Check availability on your Space before planning a video launch. A video in ordinary object storage follows the same size limit as any other object and gets no adaptive renditions.

For a workshop recording already hosted by a video service, use its embed code in your page. Test playback as the intended viewer. A private Space does not control who can open the original video URL at the provider.

## Limits

The object storage endpoint enforces 5 MiB per object (5 × 1,024 × 1,024 bytes), even when your plan lists a higher file allowance. These limits apply to object storage. [Published assets](/pricing) and [managed file buckets](#define-an-upload-bucket) have separate limits.

| Limit | Value |
| --- | --- |
| Single stored object | 5 MiB (separate from plan disk and version-file caps) |
| Empty uploads | Refused with [`storage_empty_file`](/errors/storage_empty_file) |
| Anonymous daily upload budget, per Space | 200 MiB per UTC day (200 × 1,024 × 1,024 bytes) |
| `limit` on a list | 1 to 100, default 50 |
| `cursor` | 2,048 characters |
| `filename` | 1 to 255 characters, no separators |

> [!CAUTION]
> **Active web content is refused**
>
> Storage serves files directly to visitors, so it rejects executable and active web files — including HTML, XHTML, PHP, JavaScript/ECMAScript, and binary executables (PE, ELF, Mach-O, JAR). Spacefast inspects both the declared `Content-Type` and file contents, so renaming an `.html` file will not bypass the check. An uploaded `.html` file will not serve as a page.

A Space whose runtime is not reachable answers `503` with [`runtime_management_unavailable`](/errors/runtime_management_unavailable).

## API

| Operation | Route |
| --- | --- |
| [`listSpaceStorageObjects`](/api/reference/spaces/listspacestorageobjects) | `GET /v1/spaces/{spaceId}/storage` |
| [`createSpaceStorageObject`](/api/reference/spaces/createspacestorageobject) | `POST /v1/spaces/{spaceId}/storage` |
| [`readSpaceStorageObject`](/api/reference/spaces/readspacestorageobject) | `GET /v1/spaces/{spaceId}/storage/{objectId}` |
| [`deleteSpaceStorageObject`](/api/reference/spaces/deletespacestorageobject) | `DELETE /v1/spaces/{spaceId}/storage/{objectId}` |

Listing requires the `versions:read` scope. As the Space owner, you can download and delete ordinary uploads, including private files a visitor uploaded. Protected files have separate access rules. See [`sf storage`](/cli/reference/storage#sf-storage-target) in the CLI reference for every flag.

## CLI, API, MCP, and SDK

### List objects in Space storage

#### CLI

```bash
sf storage list --space quiet-harbor
```

Reference: [CLI reference: sf storage list [TARGET]](/cli/reference/storage#sf-storage-list-target)

#### API

```bash
curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/storage?limit=50" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/storage](/api/reference/spaces/listspacestorageobjects)

#### MCP

```json
{
  "name": "listSpaceStorageObjects",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "limit": 50
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: listSpaceStorageObjects](/api/reference/spaces/listspacestorageobjects)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const objects = await client.get("/v1/spaces/{spaceId}/storage", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { limit: 50 },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/storage](/api/reference/spaces/listspacestorageobjects)
