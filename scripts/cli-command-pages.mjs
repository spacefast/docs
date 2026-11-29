// Splits the generated CLI reference into one page per top-level command.
// /cli/reference keeps the whole reference and every anchor; these pages carry
// the same sections under /cli/reference/<command>, so a heading's anchor is
// the same on both.

const commandHeading = /^## `sf ([a-z0-9][a-z0-9-]*)[^`\n]*`[ \t]*$/u;

export function commandPages(reference) {
  const lines = reference.split("\n");
  const sections = [];
  let fenceLength = 0;
  for (const line of lines) {
    if (fenceLength === 0) {
      const open = /^(`{3,})[^`]*$/u.exec(line);
      if (open) fenceLength = open[1].length;
    } else {
      const close = /^(`{3,})[ \t]*$/u.exec(line);
      if (close && close[1].length >= fenceLength) fenceLength = 0;
    }
    const topic = fenceLength > 0 ? undefined : commandHeading.exec(line)?.[1];
    if (topic) sections.push({ topic, lines: [] });
    sections.at(-1)?.lines.push(line);
  }
  if (sections.length === 0) throw new Error("The CLI reference has no `sf` command sections.");

  const pages = new Map();
  for (const { topic, lines: body } of sections) {
    const page = pages.get(topic) ?? { topic, summary: body.slice(1).find((line) => line.trim() !== "")?.trim(), body: [] };
    page.body.push(body.join("\n").trimEnd());
    pages.set(topic, page);
  }
  return [...pages.values()].map(({ topic, summary, body }) => {
    if (!summary || summary.startsWith("```")) throw new Error(`\`sf ${topic}\` has no summary line.`);
    return {
      topic,
      content: `---\ntitle: sf ${topic}\ndescription: ${JSON.stringify(summary)}\nslug: cli/reference/${topic}\n---\n\n${body.join("\n\n")}\n`,
    };
  });
}
