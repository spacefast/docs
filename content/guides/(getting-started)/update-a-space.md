---
title: Update a Space without changing the link
description: Change a schedule behind a QR code and verify the link.
sidebar:
  order: 5
  label: Update an existing Space
---

Your event posters already have a QR code. The afternoon workshop moved to Room B. Scan the printed code before you edit anything.

**Check that the printed QR code will still work.**

> Ask for the destination of the QR code on my event poster. Check which Space and version it opens. If the link points to a fixed version, stop and explain my options. Otherwise change the afternoon workshop to Room B locally. Verify the same path in the full build and show me the preview plan before uploading.

## Check the address on the poster

Compare the destination with the [Space URLs](/urls) in the dashboard.

| The code opens | What happens when you update |
| --- | --- |
| The live Space or its custom domain | The same address follows the live version. Keep the page at the same path. |
| A link targeting the live Space | The link follows updates while its grant is valid and covers the page. Anyone with the printed code can use it. |
| A fixed version URL | Publishing a new version leaves that address pointing to the original files while retained. Use the live address for a replacement code. |
| A branch preview | The page follows that branch. Check the branch and its access rules before sharing the code. |

For a public event, test the code signed out. A live address alone doesn't grant public access. If the Space is anonymous, [claim it](/agents/anonymous-and-claim) before the serving deadline.

## Update the schedule

Open the Space that owns the address. Record its live version on **Versions**. For a schedule you published with Drop, keep the same file name and folder structure.

1. Edit the workshop location in the original file. For example, change `Room A` to `Room B` in `schedule/index.html`.
2. Select **Publish → Drop files**. Confirm that **Destination** names the existing Space.
3. Choose **Add & update** to keep files you leave out. Drop the folder containing `schedule/` so the change lands at the original path.

**Replace all** treats the upload as the complete site. Use it only with the full set of files you want to serve.

For a [Git project](/git), edit the source and follow your usual production branch workflow. For an agent, give it the Space address and the exact change. Ask it to confirm the destination before publishing.

## Update from a terminal

For a CLI project, rebuild the whole site. Check that `dist/schedule/index.html` contains Room B and that `dist/` also contains the other pages and assets. The default CLI upload replaces the file set.

Replace `YOUR_SPACE` with the existing Space ID or slug. Run these commands from the project root.

```bash
sf publish ./dist --prebuilt --space YOUR_SPACE --target preview --dry-run
sf publish ./dist --prebuilt --space YOUR_SPACE --target preview
```

Open `/schedule/` on the returned version URL. Confirm Room B appears and the other pages still work. A preview leaves the poster unchanged until you promote it, even with automatic publishing. Replace `v12` with the version you reviewed.

```bash
sf promote v12 --space YOUR_SPACE
```

## Check the printed code again

Open **Versions**. With **Manual** publishing, a ready version waits for you to review it and select **Make live**. Check the version number before confirming.

Scan the same poster with a phone. Check that Room B appears and the rest of the schedule still loads. If the wrong files went live, [roll back to the previous ready version](/versions#promote-and-roll-back). A rollback restores published files. It leaves database records alone.
