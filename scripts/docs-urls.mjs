// Only the Spacefast origin or a root-relative /docs path at a path boundary:
// never the /docs inside https://docs.github.com or ./docs-backup.json. Escaped
// whitespace counts as a boundary because built JSON is rewritten as text.
export const docsUrlPattern = /(?:https:\/\/spacefast\.com|(?<=\\[nrt])|(?<![\w.:/-]))\/docs(?![\w.-])(?:\/[^\s,"'<>`\\)\]}]*(?<![.;:!?]))?(?:#[^\s,"'<>`\\)\]}]*(?<![.;:!?]))?/gu;

// Extract root-relative action/href/src/data-nav-src attribute values from
// actual HTML open tags only, skipping comments and raw script/style bodies so
// HTML-escaped code examples are ignored while clickable links inside
// <code>/<pre> and lazy sidebar fragment URLs are validated.
const htmlOpenTagPattern =
  /<!--[\s\S]*?-->|(<script\b(?:"[^"]*"|'[^']*'|[^<>'"])*>)[\s\S]*?<\/script\s*>|(<style\b(?:"[^"]*"|'[^']*'|[^<>'"])*>)[\s\S]*?<\/style\s*>|(<[a-z][a-z0-9:-]*(?:\s+(?:"[^"]*"|'[^']*'|[^<>'"])*)?\s*\/?>)/giu;
const rootRelativeAttrPattern =
  /(?:^|\s)(?:action|data-nav-src|href|src)\s*=\s*(?:"(\/[^"]*)"|'(\/[^']*)')/giu;

export function extractRootRelativeHtmlUrls(html) {
  const urls = [];
  for (const tagMatch of html.matchAll(htmlOpenTagPattern)) {
    const openTag = tagMatch[1] ?? tagMatch[2] ?? tagMatch[3];
    if (!openTag) continue;
    const attrs = openTag.replace(/^<[a-z][a-z0-9:-]*\s*|\s*\/?>$/giu, "");
    for (const attrMatch of attrs.matchAll(rootRelativeAttrPattern)) {
      const value = attrMatch[1] ?? attrMatch[2];
      if (value) urls.push(value);
    }
  }
  return urls;
}
