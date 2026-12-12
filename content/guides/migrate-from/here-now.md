---
title: Move from here.now
description: Publish the same folder from the same agent. Connect Spacefast to your agent, ask it to publish, and choose who can open the result
---

If an agent published your project to here.now, the same agent can publish the same folder to Spacefast. Connect Spacefast to it once, then ask.

## Move the project

1. **Connect your agent**

    Add Spacefast to the agent you publish from. [Agents](/agents) covers the ways to connect and links the setup page for each client.

2. **Publish the folder**

    Ask your agent to publish the folder. It sends back the live link.

    **Publish this folder to Spacefast.**

    > Publish this folder to Spacefast and give me the live URL and claim link if it needs claiming.

3. **Choose who can open it**

    A team's new Spaces start private unless the team changed its default. Make the Space public, add people, or create a share link in [Spacefast Share](/share).

4. **Point your domain**

    Add the domain to the Space and add the DNS records it asks for. Spacefast issues the certificate once DNS points at it. See [Custom domains](/domains).

Without an agent, drag the folder onto [drop.fast](https://drop.fast), or run `sf publish` in it. See [Publishing](/publish).

## What carries over

| From here.now | On Spacefast |
| --- | --- |
| A folder of HTML, CSS, images, and scripts | Published as it sits on disk. See the [plain HTML recipe](/guides/recipes/html) |
| Your agent workflow | The same prompt, sent to Spacefast instead |

An agent that publishes without a Spacefast account gets a live URL and a claim link. Claim the Space before it expires to keep it. See [Publish without an account](/agents/anonymous-and-claim).

## When the Space needs a backend

A Space that calls an API with a secret, stores form entries, or runs on a schedule needs server-side code. On Spacefast that is a [Functions](/functions) route, which reads secrets from [environment variables](/environment-variables) and the Space's [database](/database) on `env.DB`, plus [crons](/crons) for schedules.
