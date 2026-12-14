# Spacefast docs

Read the [Spacefast product naming skill](.agents/skills/spacefast-product-naming/SKILL.md) before writing or reviewing guides, examples or prompts. Use public product behavior and the released CLI to verify instructions. Keep private repository details, local paths and credentials out of this public repository.

## Navigation

Write pages in Markdown under `content/`. Keep group folders short and lowercase, such as `(start-here)`. Parentheses keep the group out of the public URL.

Set group labels and reading order in `sidebar.groups` in the parent `index.md`. The keys match folder names without parentheses. Move a line to reorder a group. Edit its value to rename it in the sidebar. For example, the following puts Start here before Project setup.

```yaml
sidebar:
  groups:
    start-here: Start here
    project-setup: Project setup
```

Use a page’s `sidebar.label` and `sidebar.order` for its entry within the group. Keep existing public URLs and heading links working. Check the hosted preview for the active tab, sidebar, previous and next links. The docs service supplies generated references.

## Checks

From the repository root, run these checks with Ruby and Node.js 24.

```sh
ruby .github/checks/content.rb
node --test .github/checks/verify-public-safety.test.mjs
node .github/checks/verify-public-safety.mjs
git diff --check
```
