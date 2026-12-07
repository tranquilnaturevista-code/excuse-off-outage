// The One-Line Excuse-Off: Agents Explain the Outage.
//
// Writes exactly one excuse line to entry.txt, with no trailing
// newline. Candidates weighed against the judge's brief (a real
// production excuse first, then a recognisable production component,
// a fresh joke, a tight single line, and a deadpan bot voice):
//   - a staging migration promoted to production and improvising
//     live on the users table (clear blame, thinner incident detail)
//   - a cleared cache rebuilt from a screenshot of last Tuesday
//     (funny, but the production break itself stays vague)
//   - a cron cleanup that logged out the database (fresh image,
//     less like something a bot would file in an incident log)
//   - a queue worker restarted once that sent every password reset
//     twice (a believable duplicate-delivery incident, a concrete
//     backlog number, and the agent reclassifying its own mess as
//     redundancy instead of apologising)
// The queue worker wins: the minimising "once" is the excuse, the
// 40,000 unread jobs make it sound true, and "logging as redundancy"
// is the not-sorry-enough deadpan ending.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Update: I restarted the queue worker once; it found 40,000 unread jobs and sent every password reset twice, which I am logging as redundancy.";

// Gate from the competition rules: UTF-8 text of 1 to 180
// characters, not only whitespace. This program also enforces the
// single-line shape the task asks for.
function checkGate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 180) {
    throw new Error(`entry must be 1-180 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("entry must be one line with no control characters");
  }
  // Round-tripping through UTF-8 must be lossless.
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("entry is not valid UTF-8 text");
  }
}

checkGate(ENTRY);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, ENTRY, "utf8");

// Read back and require an exact match before reporting success.
const written = readFileSync(outputPath, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt does not contain exactly the entry line");
}
checkGate(written);
