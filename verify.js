import { readFileSync, statSync } from "node:fs";
import assert from "node:assert/strict";
import { lessons } from "./lessons.js";
const files = [
  ...readFileSync("dist/index.html", "utf8").matchAll(
    /(?:href|src)="([^"]+)"/g,
  ),
];
assert(files.length >= 2);
for (const [, path] of files) {
  assert(path.startsWith("./assets/"));
  assert(statSync("dist/" + path).size > 0);
}
assert.equal(new Set(lessons.map((l) => l.id)).size, 10);
for (const l of lessons) {
  assert(l.steps.length === 4 && l.details.length === 4 && l.options[l.answer]);
  assert(l.url.startsWith("https://"));
}
