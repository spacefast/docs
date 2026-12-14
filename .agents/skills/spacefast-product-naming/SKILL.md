---
name: spacefast-product-naming
description: Use when writing or reviewing Spacefast guides, examples, UI instructions, pricing, migration notes, and agent prompts. Choose the reader-facing name and keep commands, API identifiers, and dashboard labels exact.
---

# Spacefast product names

Start with the task. “Let students book a workshop” gives readers a reason to learn about accounts and records. Introduce each name when they need it.

Use [the glossary](../../../content/(reference)/glossary.md) for definitions. If a public term changes, update the glossary and the affected guides together. Link to the relevant page or glossary heading from other guides. Verify plan access, release status and defaults against the current product before promising them.

## Choose the right noun

| When writing about | Use |
| --- | --- |
| The product and the project | **Spacefast** and **Space**. Lead with apps when naming both. Write “an app or site” or “full-stack apps and sites”. Publish a version to a Space. A preview lets someone check it. The live channel selects the version at the main address. |
| A new app | **Spacefast manages SpacePress**. Introduce **SpacePress** as the managed runtime and **SpacePress Admin** for the editor. Distinguish managed WordPress from an existing WordPress site. A static page and an existing framework project are also valid starting points. |
| Editable content | **Pages** for layouts and routes, **Collections** for records editors publish, **Editor** for editing. A workshop description belongs in a collection. |
| App data | **Database** names the service. Use **Tables** for the section on the Database page and **table** for a set of records. A bookings table links students to workshops. |
| Uploads | Use **Files** for SpacePress uploads, **file buckets** for owner rules and **object storage** for files managed by ID. Workers published with SpacePress use the shared Space client. Distinguish private uploads from editor media and published assets. |
| Messages | **Email** sends transactional messages, such as booking confirmations, from a verified primary custom domain. |
| People and access | **App users** sign in to the app. A visitor can be anonymous. A reviewer can have a share grant. A team member manages the Space. One person can have several roles. Quote **Sign in with Spacefast** when naming the sign-in flow. |
| Server code | A **query** reads, a **mutation** changes data, and an **Ability** exposes an operation a client can discover. **Workers** run server-side JavaScript. Keep the literal identifiers `functions`, `functions/` and `env.SPACE.action` in code. |
| Automation | A **job** runs in the app. A **scheduled request** calls a URL on a schedule. A **webhook** delivers an event. Explain retries and duplicate delivery where they matter. |
| Connected services | A **Connector** offers tools. A **connection** authorizes an account. A **role** selects the access the project uses. Specify whether the account belongs to the team or the visitor. |
| Collaboration | **Spacefast Share** controls access. Use **Space Bar**, **Comments** and **Visual reviews** for the on-page controls, discussion and marked-up screenshots. Quote **Space bar** for the dashboard setting. |
| Guidance for agents | **Team Memories** preserve decisions, **Team Skills** give instructions, and a **Design System** describes the brand. **Space context** selects what applies. Use **Poppy** for the personal agent protocol. |
| Measurement | **Spacefast Stats** covers visitors and engagement under **Stats → Visitors**. **Requests and bandwidth** under **Stats → Requests** includes edge traffic such as assets and bots. `sf analytics` reads request data. **Edge Logs** describe individual requests. **Activity** records actions. |

## Keep the wording readers will see

- Check service names against the public product definition. Keep terms such as “Space DB”, “Space Users” or “Functions” only when quoting an interface or explaining older projects.
- Use **Spacefast CLI** or `sf`, **Spacefast Builds**, **Spacefast DNS**, **Drop** (`drop.fast`), **Traffic Rules**, **Page Enhancements**, **Spacefast Tag Manager** (then **Tag Manager**), **Per-Space Boost** (then **Boost**), **Labs**, **Spacefast for Platforms** and **Partner API**.
- Say **publish**, **version**, **preview** and **live**. Preserve exact labels, including **GitHub Deployments**. Use **API key**, **deploy token**, **Space key** or **OAuth access token** according to the credential.
- Put commands, filenames, headers, config keys and API values in backticks. Check the actual command or schema before changing an identifier. Keep **Zero** and **capsule** for compatibility and migration instructions.
- Describe what readers can publish, serve or run. Avoid infrastructure details unless the task needs them. Managed WordPress does not give readers arbitrary PHP execution, plugin or theme uploads, or SSH access.
- Link to the [product changelog](https://spacefast.com/changelog/) for product changes and [package histories](https://spacefast.com/docs/changelog/packages/) for released package versions.

## Share product wording

Call the project an **app**, a **full-stack app** or a **Spacefast app** when the product name helps. Describe **SpacePress** as the managed runtime. Attribute project checks and publishing to the **Spacefast CLI**. Keep an older interface label in backticks when a reader needs the exact words to search for it.

Use the [public product definition](https://api.spacefast.com/v1/context?consumer=markdown&scopes=productDefinition) for shared wording. When the docs service supports them, use `{{product-summary}}`, `{{product-features}}` and `{{agent-setup-prompt}}` instead of pasting the introduction, feature list or setup prompt into a guide. Verify that the preview expands each variable. Keep the existing copy if the service cannot expand it yet.

A client that needs offline access can generate a snapshot from the supported public fields in `data.product`. Never save the full context response, which can include details about the caller. Check snapshots against the API before publishing.

## Before submitting

Read the rendered page, its neighboring guides and any linked examples together. Check the public URL and affected headings. Run the [repository checks](../../../AGENTS.md#checks).
