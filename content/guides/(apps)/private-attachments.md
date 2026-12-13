---
title: Upload a private attachment
description: Save a PDF and let its owner download it.
sidebar:
  order: 4
  label: Accept private files
---

Give students a place to keep their field notes. Each student can upload PDF files and see only their own list. Use a SpacePress file bucket when a file belongs to an app record. For a file you manage by object ID, [test object storage](#keep-a-file-across-releases).

**Keep field notes private to the student who uploaded them.**

> Add PDF uploads to my Spacefast app with a managed SpacePress file bucket. Limit each file to 2 MiB. Verify ownership in the mutation before saving a file ID. Use local test accounts to check that another student cannot list, attach or download the file by ID. Keep signed links out of logs. Stop before uploading to a hosted Space.

Start in a new test project with the [Spacefast CLI](/cli).

```bash
sf init field-notes --template static
cd field-notes
sf add auth
```

## Check the owner before saving

Declare a bucket that accepts PDF files up to 2 MiB. A row stores the bucket's file ID. The server checks who uploaded the file before it attaches that ID to the student's record.

```ts sp/notes.ts
import { f, files, mutation, table } from "spacepress";
import { HttpError } from "spacepress/server";

export const papers = files({
  accept: ["application/pdf"],
  maxBytes: 2 * 1024 * 1024,
  access: { create: "authenticated", read: "owner", delete: "owner" },
});

export const submissions = table(
  { studentId: f.integer(), document: f.file(papers) },
  {
    access: {
      read: ({ user }) => user ? { studentId: user.id } : false,
      create: false,
      update: false,
      delete: false,
    },
  },
);

export const attach = mutation(
  { access: "authenticated" },
  async ({ files, db, user }, { fileId }: { fileId: number }) => {
    if (!user) throw new HttpError(401, "sign_in", "Sign in first.");
    const file = await files.papers.get(fileId);
    if (!file || file.ownerId !== user.id) {
      throw new HttpError(404, "not_found", "Select one of your files.");
    }
    const row = await db.system.submissions.create({
      studentId: user.id,
      document: file.id,
    });
    return { id: row.id };
  },
);
```

## Upload a PDF in the browser

The browser uploads the file first, then calls `attach` with the returned ID. A failed second step can leave an upload without a record.

```tsx sp/components/Upload.tsx
"use client";
import { type ChangeEvent, useState } from "react";
import { uploadFile, useMutation } from "spacepress/react";
import { api } from "../_generated/api";

export function Upload() {
  const [message, setMessage] = useState("");
  const attach = useMutation(api.attach);
  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    setMessage("Uploading…");
    try {
      const saved = await uploadFile(api.papers, file);
      setMessage("Attaching…");
      await attach.mutate({ fileId: saved.id });
      setMessage("Attached. Reload to see your notes.");
    } catch {
      setMessage("Could not save your notes. Check the PDF and reload.");
    }
  };
  return (
    <label>
      Field notes (PDF, up to 2 MiB)
      <input type="file" accept="application/pdf" onChange={pick} />
      <span role="status">{message}</span>
    </label>
  );
}
```

## Give the owner a download link

The `with` option asks SpacePress to load the file. If the read rule denies access, the field can still contain a numeric ID. Render a link only when you receive the file details.

```tsx sp/app/notes/page.tsx
import { db } from "spacepress/server";
import { Upload } from "../../components/Upload";

export const access = "authenticated";

export default async function Notes() {
  const rows = await db.submissions.list({
    with: { document: true }, orderBy: { id: "desc" }, limit: 20,
  });
  return (
    <main>
      <h1>My latest field notes</h1>
      <Upload />
      <ul>{rows.map((row) => {
        const file = row.document;
        if (!file || typeof file === "number") return <li>Unavailable</li>;
        return <li key={row.id}><a href={file.url}>{file.filename}</a></li>;
      })}</ul>
    </main>
  );
}
```

**Anyone with the signed URL can use it for five minutes.** Keep the URL out of public pages and logs. Store the file ID and fetch a fresh link when the owner returns.

## Check the result in one preview

1. Run `sf check` and `sf publish --target preview`. Give two test accounts [access to that version](/share).
2. Sign in at `/account` as the first student. Open `/notes` and upload a small sample PDF. Reload and open the file. A PDF larger than 2 MiB should fail.
3. In a separate browser profile, sign in as the other student. Open `/notes`. The first file should be absent. Signing out of the app should also block the page.
4. Return to the first profile. After five minutes, retry the original download with the browser cache disabled. Expect the expired link to fail. Reload `/notes` and try the new link.

## Keep a file across releases

Use [SpacePress object storage](/object-storage) for a file you want to keep across releases, such as a workshop handout. The Spacefast CLI returns an object ID that stays the same when you publish a new version. For a student’s private attachment, keep using the file ID from the SpacePress bucket and the owner checks above.

Sign in to the CLI and replace `TEST_SPACE` with the ID of a test Space you control with SpacePress on the live version. Keep the sample PDF and your downloads outside the project folder.

```bash
sf storage put ../sample.pdf --content-type application/pdf --space TEST_SPACE
sf storage list --space TEST_SPACE
```

Copy the new object's ID. Publish a new website version to the same test Space and check that the new version is live. Replace `OBJECT_ID` with the saved ID.

```bash
sf storage download OBJECT_ID --space TEST_SPACE --output ../downloaded.pdf
cmp ../sample.pdf ../downloaded.pdf
```

On macOS or Linux, `cmp` exits successfully without output if the files match. The upload stays private unless you explicitly add `--public`.
