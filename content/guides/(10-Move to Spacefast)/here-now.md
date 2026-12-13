---
title: Move from here.now
description: Publish the same folder with your agent and choose who can view it.
slug: guides/migrate-from/here-now
sidebar:
  order: 6
  label: here.now
---

Keep your existing folder and the agent that built it. [Connect that agent to Spacefast](/agents) and open the folder you published to here.now.

**Check the folder you published to here.now.**

> Prepare this folder for Spacefast without changing its design. Check that the home page and images load locally. Show me which files would be published, which Space the folder points to and who could open it. Flag private material by filename only. Wait for my approval before publishing.

## Move the project

1. **Review the folder**

    Keep the entry page, styles, scripts and images together. Check the proposed upload for private notes or credentials. If the folder already points to a Space, verify the destination before you continue.

2. **Publish the folder**

    After checking the team and its default access, ask your agent to publish the folder on Spacefast. Open the returned address and check a nested page and an image. If you receive a claim link, keep it private.

3. **Choose who can open it**

    A team's new Spaces start private unless the team changed its default. Make the Space public, add people, or create a share link in [Spacefast Share](/share).

4. **Point your domain**

    Add the domain to the Space and add the DNS records it asks for. Spacefast issues the certificate once DNS points at it. See [Custom domains](/domains).

Without an agent, drag the folder onto [drop.fast](https://drop.fast), or run `sf publish` in it. See [Publishing](/publish).

## What carries over

| From here.now | On Spacefast |
| --- | --- |
| A folder of HTML, CSS, images, and scripts | Published as it sits on disk. See the [plain HTML recipe](/guides/recipes/html) |
| Your agent workflow | The same agent can publish future updates to the linked Space |

An agent that publishes without a Spacefast account gets a live URL and a claim link. Claim the Space before it expires to keep it. See [Publish without an account](/agents/anonymous-and-claim).

## When the Space needs a backend

A Space that calls an API with a secret, stores form entries or runs on a schedule needs server-side code. Use [environment variables](/environment-variables) for secrets, a [mutation](/actions) for form entries and [crons](/crons) for schedules. A [Worker](/guides/worker-actions) can call the same mutation.
