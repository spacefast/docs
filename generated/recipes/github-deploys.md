---
title: "Publish from GitHub Actions"
description: "Create a repository-aware GitHub Actions workflow that builds and publishes with a masked Spacefast token."
seo:
  canonical: "https://spacefast.com/docs/recipes/github-deploys/"
---

Create a repository-aware GitHub Actions workflow that builds and publishes with a masked Spacefast token.

**Use when:** Use when pushes or manual workflow runs should publish automatically from GitHub.

## Workflow

1. Inspect the package manager, lockfile, build command, runtime version, output directory, and existing workflows.
2. Create one least-privilege workflow for the intended branch and `workflow_dispatch`.
3. Check out the repository.
4. Install dependencies with the locked command.
5. Run the real build.
6. Run `npx -y spacefast@<pinned-version> publish <output> --json` with the actual output directory.
7. Store the credential as a masked `SPACEFAST_TOKEN` repository or environment secret.
8. Never echo credentials. Never upload authentication files or credentials as artifacts.
9. Use the repository's real package manager and output directory.
10. Do not replace custom build steps with a generic npm/dist example.

## Verify

- Validate the workflow syntax and run it on an explicit test branch or manual dispatch.
- Inspect the publish receipt and live URL; a green build step alone is not serving proof.

**MCP helpers:** none. Call other API operations as their named MCP tools.
**Docs:** [Build from Git](https://spacefast.com/docs/git), [Publishing a space](https://spacefast.com/docs/publish), [Secret handling rules](https://spacefast.com/docs/publish#ignored-files)
