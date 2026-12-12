---
title: Quickstart
description: Install the sf CLI, sign in, publish a folder, and put it on your own domain
---

You can publish a folder of static files and get a live `space.fast` URL in one command, then point your own domain at it. Existing Spaces on `view.fast` keep their URLs. See [URLs and hostnames](/urls).

For an existing Space, [check the target before you publish](/guides/update-a-space). To add an account page to a static project, [keep your HTML and add an account page](/guides/static-and-spacepress).

Using an assistant? [Choose hosted or On-Device MCP](/agents/mcp-server#choose-a-connection). To compare the commands and tool calls before making changes, [list your Spaces](/reference#follow-one-operation-across-interfaces).

## Before you start

For the npm commands, install Node.js 22.19 or newer. This example starts with an unlinked project named `my-space` and a built site in `my-space/dist/`. Replace those names with your project and output folder. Other common output folders include `out`, `build`, and `public`.

If you only have source, [`sf publish`](/cli/reference/publish#sf-publish-dir) can build it for you. Check the [build settings for your framework](/guides/frameworks).

Don't want to install anything? Open [drop.fast](https://drop.fast) and drag a folder, a `.zip`, or a single `index.html` onto the window. No account needed to start. See [Drop](/publish#drop) or [Publish from Git](/git) (`push.fast`) for the browser and Git workflows.

For interactive terminal setup, run [`npx -y spacefast setup`](/cli/reference/setup#sf-setup). The wizard signs you in and offers to install the CLI and agent tools before asking whether to publish.

1. **Install the CLI**

    ```bash
    npm install -g spacefast
    ```

    On macOS or Linux you can use Homebrew instead (`brew install spacefast/tap/spacefast`). Standalone binaries are also available. Check the install:

    ```bash
    sf --version
    ```

2. **Sign in**

    ```bash
    sf login
    ```

    [`sf login`](/cli/reference/login#sf-login) prints a code and opens your browser. Approve the request there. The CLI receives an API key that lasts 30 days and expires after 7 days without use. Confirm with [`sf whoami`](/cli/reference/whoami#sf-whoami).

    You can skip this step and publish anonymously. Keep the claim link private. Anyone with it can claim your Space. An unclaimed Space serves for {{anonymous-ttlSeconds}} after creation or the latest publish that changes files, capped at {{anonymous-publishAbsoluteCapSeconds}} from creation.

3. **Publish**

    ```bash
    cd my-space
    sf publish ./dist --prebuilt
    ```

    `--prebuilt` uploads the files you already built and keeps the Space link in the project root. The CLI creates a Space and prints the URLs. For example, your first publish might look like this.

    ```text
    Published: https://quiet-harbor.space.fast

      Open          https://quiet-harbor.space.fast
      Live URL      https://quiet-harbor.space.fast
      Version URL   https://quiet-harbor--v1.space.fast
      Space         spc_…
      Version       v1 (ready)
      Files         12
      Duration      3.2s
    ```

    Open the **Live URL** in a signed-out window. If this is a private team Space, expect an access screen. To share it with a reviewer, create a [viewer link](/share) and test that link separately.

    Commit `.spacefast/space.json` so a teammate publishing from another machine updates the same Space. Keep `.spacefast/state.json` out of Git. It can contain the key to an anonymous Space.

4. **Publish again, then roll back**

    If you skipped sign-in, run [`sf spaces claim`](/cli/reference/spaces#sf-spaces-claim) in this directory first. It asks you to sign in and attach the Space to a team. [`sf versions list`](/cli/reference/versions#sf-versions-list-space) and rollback by version number need a claimed Space.

    Change a file in `dist/` and run [`sf publish ./dist --prebuilt`](/cli/reference/publish#sf-publish-dir) again. Only changed files upload. Open the new version URL and check your edit. The retained `v1` URL still serves the old build.

    With automatic promotion, `live` now points to `v2`. With [manual promotion](/channels), review `v2` and run `sf promote v2` to put it live. Check the live address before you try a rollback.

    ```bash
    sf versions list
    sf rollback v1
    ```

    [`sf rollback`](/cli/reference/rollback#sf-rollback-version) puts `v1`'s files back on the live site. Spacefast can reuse `v1` when settings match. If it needs to apply updated settings, it creates a new version from those files. To put `v2`'s files back, run [`sf promote v2`](/cli/reference/promote#sf-promote-version).

5. **Add your domain**

    If this domain already handles website traffic or email, [plan the move](/guides/domain-move) before you change DNS.

    ```bash
    sf domains add example.com --role primary
    ```

    [`sf domains add`](/cli/reference/domains#sf-domains-add-hostname) shows the records to create. Copy those records to the provider that answers DNS for your domain. Your registrar may be a different company. Add a [verification TXT record](/domains/verification) only if Spacefast requests one. Adding an apex also adds `www` and redirects it to the apex. Check progress with [`sf domains check`](/cli/reference/domains#sf-domains-check-domain):

    ```bash
    sf domains check example.com
    ```

    Once the domain is `active`, the Live URL switches to `https://example.com`. The `space.fast` hostname keeps working. Details, states, and troubleshooting are in [Custom domains](/domains).

    No domain yet? [`sf domains search`](/cli/reference/domains#sf-domains-search-query) (`sf domains search "your idea"`) finds one, and [Register a domain](/domains/registration) walks you through buying it.

## Next

Add redirects, response headers, cache rules, or Workers in [`spacefast.config.ts`](/config-file). Working with other people? If your Space is still anonymous, [claim it first](/agents/anonymous-and-claim#claim-an-anonymous-space). Signed-in publishes already belong to a team. Personal and Go allow only the owner; adding another member needs [Pro](/pricing). Then [invite members](/teams#invite-someone) to publish and roll back together. Owners and admins can manage domains and invitations. Choose whether new Spaces start private to the team or public in [team access settings](/teams#default-access-for-new-spaces).

**[Work with a team](/teams)**

Invite members, choose roles, and set access for new Spaces.

**[Let your agent publish](/agents)**

Install the Spacefast plugin for Claude Code, Cursor, or Codex.

**[Publish from Git](/git)**

Push to `push.fast` or connect GitHub and let Spacefast build.

**[Build with Spacefast](/build)**

Add Spacefast Collections, Space DB, [visitor sign-in](/users), Workers, email, and scheduled tasks.

**[Run in CI](/ci)**

Publish from GitHub Actions or GitLab CI with an API key.

## CLI, API, MCP, and SDK

### Publish files to a Space

Use a test Space you own. Replace the sample slug and `spc_` ID with your [Space details](/reference#follow-one-operation-across-interfaces). The CLI publishes `dist/` and the other examples send a single `index.html` file. Use a fresh idempotency key or `requestId` for each new publish and keep it for retries. The [MCP example](/agents/mcp-server#call-a-tool) shows the parameters for `tools/call`.

#### CLI

```bash
sf publish ./dist --space quiet-harbor
```

Reference: [CLI reference: sf publish [DIR]](/cli/reference/publish#sf-publish-dir)

#### API

```bash
curl -sS -X POST "https://api.spacefast.com/v1/publish?async=1" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Idempotency-Key: 01J8ZQ7WYX3M4N5P6R7S8T9V0W" \
  -F "spaceId=spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" \
  -F "files=@index.html"
```

Reference: [API reference: POST /v1/publish](/api/reference/publishing/createpublish)

#### MCP

```json
{
  "name": "publish",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "requestId": "01J8ZQ7WYX3M4N5P6R7S8T9V0W",
    "files": [
      {
        "path": "index.html",
        "content": "<h1>Hello Spacefast</h1>"
      }
    ],
    "description": "Publish production build"
  }
}
```

Reference: [MCP publish tool](/agents/mcp-server#publish) · [Underlying API: createPublish](/api/reference/publishing/createpublish)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";
import { publishDirect } from "@spacefast/sdk/publish";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const form = new FormData();
form.set("spaceId", "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c");
form.set("index.html", new Blob(["<h1>Hello Spacefast</h1>"], {
  type: "text/html",
}), "index.html");

const receipt = await publishDirect({
  client,
  body: { kind: "multipart", value: form },
  idempotencyKey: crypto.randomUUID(),
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/publish](/api/reference/publishing/createpublish)
