---
title: WordPress, SpacePress, and Spacefast
description: Decide where editors work and where your application runs.
sidebar:
  order: 3
  label: WordPress and Spacefast
---

An editor changes the date of a workshop in WordPress. A SpacePress page reads the date and displays it beside a reservation form. Spacefast serves that page at your domain.

| Name | What it does | What you work with |
| --- | --- | --- |
| **Spacefast** | Publishes and runs your project, keeps versions, and controls access. | A [Space](/spaces), the dashboard, Git, CLI, or an agent |
| **SpacePress** | Turns your TypeScript into pages, data models, actions, and jobs. | [Source files](/local-development) and the [framework](/spacepress) |
| **WordPress** | Runs the compiled application and supplies publishing tools. | The [block editor](/editor), media, revisions, admin screens, and [REST API](/wordpress) |

For a brochure or a static frontend, [publish your files](/publish). You can use custom domains, sharing, and previews without installing WordPress or writing SpacePress code.

## I want someone else to edit the site

With [SpacePress enabled](/labs), define the content that editors can change and display it in a page. An editor can publish an article, replace a photo, or revise a headline without a Git commit. Try [building a blog](/guides/recipes/spacepress-blog).

## I already run WordPress

You can keep your site and use its public REST API as a [read-only build source](/guides/wordpress). Your existing editor stays in place. A repository build produces the frontend files. Rebuild to show later edits.

A [website copy](/guides/migrate) captures a public site. It does not transfer your private drafts, PHP code, plugin settings, or accounts.

## I have an existing frontend

Keep the frontend and choose when to read content. [Compare build-time and live Astro pages](/guides/astro-content) or [connect a React frontend](/guides/react-frontend) with the generated client. To let editors manage just one section, [make a landing page editable](/guides/editable-page).

## I need a particular plugin or theme

Spacefast maintains WordPress core and the capabilities that ship with SpacePress, including the block editor and [WooCommerce](/woocommerce) when configured. Check these boundaries before moving a live site.

| What you might expect on self-managed WordPress | How it works on Spacefast |
| --- | --- |
| Third-party WordPress plugins (`wp plugin install`, ZIP uploads) | **Unavailable.** Spacefast manages the built-in capabilities SpacePress needs (block editor, custom fields, background jobs, redirects, and WooCommerce when you declare `store()`). Installing, uploading, updating, or deleting plugins is disabled in `wp-admin`, over REST, and in `sf wp`. |
| Arbitrary third-party WordPress themes or file editors | **Unavailable.** Theme installs, uploads, the Customizer, and the built-in PHP file editors are disabled. Style pages with TSX + CSS imports (`import "./app.css"`), a root `theme.json`, or edit headers and footers in the Site Editor using the managed block theme (`template = "theme"`). |
| Arbitrary uploaded PHP, `.htaccess`, `.user.ini`, `php.ini`, or SSH/SFTP | **Unavailable.** Spacefast rejects `.htaccess` and `.user.ini` on publish and never executes arbitrary uploaded PHP. SpacePress compiles the server code you write in TypeScript. Use `sf wp` for allowlisted WordPress maintenance commands. |
| Node.js or npm server packages inside `sp/` | The compiler supports a subset of Node APIs and packages. Check the actual imports with `sf check`. Server pages run as PHP. Put code that needs a compatible JavaScript runtime, such as a [streaming AI route](/guides/streaming-ai), in [Workers](/functions) (`functions/` or `"use worker";` routes in `sp/app/`), and connect external SaaS APIs through [Connectors](/connectors). |
| Manual `spacepress login`, `spacepress push`, or WordPress passwords | **Use the Spacefast CLI.** Validate offline with `sf check`, deploy with `sf publish` or Git, sign visitors in with `/__spacefast/sign-in` ([App users and sign-in](/users)), and open the editor with one-use admin links. |

Built-in hardening defaults stay on automatically for every SpacePress app:

- **Closed author enumeration:** Unauthenticated `/wp/v2/users`, `/author/<login>/` archives, `?author=N`, user sitemaps, and oEmbed author fields stay hidden unless you set `publicAuthors: true` or grant public reads on your users kind.
- **Non-enumerating sign-in errors:** Failed sign-in and password-reset responses never reveal whether an account exists.
- **Comments closed by default:** Comments stay off on every post type unless a collection opts in with `comments: true` or `comments: { moderation, threaded }`.
- **Optional legacy protocols:** Turn off XML-RPC (`xmlrpc: false`) or pingbacks and trackbacks (`pings: false`) in `defineConfig()`.
