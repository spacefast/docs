---
title: Turn a screenshot into an agent edit
description: Give an agent a visual change and verify the preview.
sidebar:
  order: 3
  label: Collect feedback on a screenshot
---

A reviewer says the booking button covers the price on a phone. Give your coding agent the exact version, the page path, and a way to tell when the fix works.

## Record the problem on the preview

Use a [version preview with Comments enabled](/guides/client-review). You need permission to comment on that version.

1. Open the preview on the affected device. Visit the page, such as `/workshops`, and reproduce the overlap.
2. Take a screenshot on the device. Crop out names, email addresses, and other private details. Capture the page yourself if the problem appears only after filling in a form. A [separate screenshot request](/visual-reviews) loads the page again.
3. Select **Comments** and select the button. Use **Attach a file** to add the image. Include the steps to reproduce the problem.

> On a narrow phone screen, select the weekend workshop. The Book button covers the last digit of the price. Keep the full price and button visible without horizontal scrolling.

## Give the agent one change

Use an [agent](/agents) with access to the project source and permission to read the version's comments. Check [agent permissions](/agents/permissions) before you allow a preview publish.

Check which notes the agent should use. Substitute your Space, version, and path in this command.

```bash
sf comments list --space my-space --version v7 --path /workshops --status open
```

Give the agent the same details. Include the cropped image directly if your tool can't read attachments.

> Read the open comments on /workshops in version v7 of my-space. Find the note about the Book button. Fix only that overlap in the source. Keep the desktop layout and button action. Show the change and publish a new preview for review. Leave the live site and the comment thread unchanged.

## Compare both versions

Open the original version and the new preview on the same device. Repeat the workshop selection. Check the full price, tap the button, and stop before submitting the booking. Check the desktop layout too.

Reply on the original thread with the new version number. [Resolve the thread](/comments#resolve-and-reopen-a-thread) after the reviewer confirms the fix.
