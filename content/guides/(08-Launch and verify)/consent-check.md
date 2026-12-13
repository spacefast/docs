---
title: Find a duplicate consent banner
description: Trace two notices to their sources.
sidebar:
  label: Find duplicate banners
  order: 6
---

Start on a preview. Record the exact page and region, the initial prompts and what happens after a visitor makes a choice. Use a fresh browser profile to avoid reusing a previous consent decision.

**Trace both notices on the same preview.**

> Compare the initial HTML and loaded scripts on this preview. Identify what starts each banner and which tags it controls. Check the Spacefast Stats privacy settings, Tag Manager and our app. Show me how to verify acceptance and refusal in fresh sessions. Stop before changing consent settings, code or tags.

## Find both sources

1. In the linked project run `sf additions --json` to check the Space’s general switch. Use the [version-specific request](/page-additions#check-the-effective-settings) for the preview’s file settings. Neither result identifies the owner of a banner.
2. Check **Privacy Banner** in the [Stats settings](/stats#requirements-and-controls), then inspect [Tag Manager](/tag-manager), inherited team settings, custom scripts and the app’s own layout. A third-party tag can also load a consent manager.
3. Compare the initial HTML with the page after scripts load. In the browser’s network panel, use the request initiator to trace each script back to its source.
4. Check whether both prompts ask for the same purpose. A sign-in notice and an analytics choice may need separate handling.

## Verify the intended owner

On the preview, use the consent mechanism approved for the project. Remove redundant initialization only after checking how the remaining control governs every relevant tag. Keep required notices and consent enforcement in place.

Tag Manager has its own revisions, environments and approval policy. Check the revision released to the affected environment. Rolling back site code alone can leave a tag release in place.

Test both acceptance and refusal in fresh sessions. Check the first visit, navigation and reload. Verify that optional measurement follows the visitor’s choice. A healthy page can produce [edge requests](/requests) even when the visitor declines [Spacefast Stats](/stats).

If the effective policy is locked, give the team administrator the version, page, conflicting sources and the policy name.
