import { createHash } from "node:crypto";

// Fingerprint the repository portion so this public check can recognize a
// private destination without publishing its location in the denylist.
export function findPrivateRepositoryLink(text, hashes) {
  for (const match of text.matchAll(/\bgithub\.com[/:]([\w.-]+\/[\w.-]+)/giu)) {
    const repository = match[1].toLowerCase().replace(/\.+$/u, "").replace(/\.git$/u, "");
    if (hashes.has(createHash("sha256").update(repository).digest("hex"))) return match.index;
  }
}
