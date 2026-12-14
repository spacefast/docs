---
title: Starters and templates
description: Pick a template or add a feature.
sidebar:
  order: 2
  label: Choose a starter
---

Use `sf init` for a new project and `sf add` for a feature in an existing one. Both write files you can edit. A plain [HTML folder](/guides/recipes/html) needs neither command.

**Compare starter files with the project you have.**

> I want a sign-in page and a private account page on Spacefast. Inspect this folder. For an existing site, run `sf add auth --dry-run` and flag any conflicts with current routes or files. For a new project, show me the app template plan with `sf init field-school --template app --dry-run`. Stop before writing files.

## Create a project with `sf init`

For a new app, start with the managed app template. Passing `--template app` also works with CLI versions that otherwise choose a static starter when you’re signed out. When linking an existing Space with `--space`, the CLI selects `static` and leaves your app code in place.

```bash
sf init field-school --template app
cd field-school
sf check
```

The app starter includes an editable Notes collection and a form that greets you. Look for `notes` in `sp/schema.ts`. Older starters, including CLI 0.17.0, define it in `spacepress.config.ts`. Keep the [app settings](/config-file#coexistence-with-spacepressconfigts) where the starter put them. To save a note, [add a write action](/guides/draft-notebook).

### Templates

| Template | Files you get | Next step |
| --- | --- | --- |
| `static` | Only `spacefast.config.ts` | Add `index.html` or use the files you have. |
| `app` | `spacefast.config.ts`, a Notes collection, `sp/actions.ts`, and `sp/app/page.tsx` | [Build a task list](/guides/recipes/spacepress-app). |
| `next` | Next.js with a managed backend | Run `npm install` and `sf dev`. |
| `astro` | Astro with a managed backend | Run `npm install` and `sf dev`. |

Already have a framework? [Publish the existing project](/guides/frameworks) as it is, or [choose which features to add](/build#keep-your-frontend-or-start-fresh).

### Flags and safety checks

Preview the plan before writing anything with `--dry-run`:

```bash
sf init my-space --dry-run --json
```

| Flag | What it does |
| --- | --- |
| `--template=<option>` | Set the starting template, for example `static` or `app` |
| `--space=<space>` | Link the directory to an existing Space in `.spacefast/space.json`. Works only with `--template static`; passing `--space` without `--template` selects `static` |
| `-T`, `--team=<team>` | Team context when resolving `--space` |
| `--dry-run` | Print the target directory, template, and file list without writing |
| `--force` | Overwrite existing generated files |
| `-y`, `--yes` | Confirm scaffolding into a directory that already has other files |

`sf init` prints its plan to stderr before writing. Adding an app starter to a non-empty directory asks for confirmation unless you pass `--yes`. `--template static` writes one file and never prompts. Both paths refuse symbolic links, refuse to write outside the current directory, and roll back a newly created directory if initialization fails.

See [`sf init`](/cli/reference/init#sf-init-name) for the full flag reference and [Project configuration](/config-file) for `spacefast.config.ts`.

## Add starter code with `sf add`

`sf add RECIPE [DIRECTORY]` writes plain source files into an existing project. Existing files stay untouched unless you pass `--force`.

```bash
sf add form
```

Pass a second argument to target another directory, or omit it to write into the current directory.

### Recipes

| Recipe | Files written | What it gives you |
| --- | --- | --- |
| `form` | `sp/contact.ts`, `sp/app/contact/page.tsx` | A contact form at `/contact` backed by a `contactMessages` table, a rate-limited server mutation (`5/min`), and transactional email via `mail.send()`. [Set the recipient and verify your sending domain](/guides/contact-form) |
| `shop` | `sp/shop.ts`, `sp/app/checkout/page.md`, `content/products/ceramic-mug.md`, `content/product-categories/home.md` | A checkout page and sample files. [Verify the catalog](/collections#native-woocommerce-stores-sf-add-shop) before sharing product links. |
| `auth` | `sp/app/login.tsx`, `sp/app/account/page.tsx` | A sign-in page using [Sign in with Spacefast](/users) alongside WordPress `<LoginForm />`, plus a protected `/account` page that redirects signed-out visitors |
| `ai-route` | `functions/api/chat.ts` | A streaming `POST /api/chat` [Worker](/functions) route using the AI SDK (`ai` and `@ai-sdk/openai`) |

`form`, `shop` and `auth` set up the app if your project doesn’t have one. Check the dry run for an `app` block in `spacefast.config.ts` or a separate `spacepress.config.ts`. Use one place for app settings. Run the recipe without `--dry-run` when you’re ready to write the files.

```bash
sf add form --dry-run
sf add shop --dry-run
sf add auth
sf add ai-route --json
```

For `ai-route`, install the AI SDK packages and store your OpenAI key as a Space [environment variable](/environment-variables) before publishing:

```bash
npm install ai @ai-sdk/openai
printf %s "$OPENAI_API_KEY" | sf env set OPENAI_API_KEY --value-from-stdin
```

### Flags and safeguards

| Flag | What it does |
| --- | --- |
| `--dry-run` | Print each file as `Would create`, `Would overwrite`, or `Kept` without writing |
| `--force` | Overwrite files that already exist instead of keeping them |
| `--json` | Return a structured receipt with `recipe`, `directory`, `status` (`done`, `no-op`, or `planned`), `files`, `setup`, and `next` |

If every file in a recipe already exists and you omit `--force`, `sf add` reports `no-op` and changes nothing. The CLI checks the target folder before writing. It refuses symbolic links and missing directories.

See [`sf add`](/cli/reference/add#sf-add-recipe-directory) for the full command specification.

## Next steps

- Configure builds, redirects, headers, and crons in [`spacefast.config.ts`](/config-file).
- Learn how [Collections and CMS](/collections), [Actions, queries, and jobs](/actions), [Database and ORM](/database), [WordPress and Content API](/wordpress), [Transactional email](/email), and [Workers](/functions) work once created.
- Run `sf publish` when you are ready to go live; see [Publishing](/publish).
