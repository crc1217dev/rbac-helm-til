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
import { labs } from "./labs.js";
for (const { id } of lessons) {
  const lab = labs[id];
  assert(lab.prep && lab.command && lab.cleanup && lab.title);
  assert(lab.steps.length >= 3 && lab.errors.length >= 2);
  for (const step of lab.steps) {
    assert(step.snippet && step.description && step.result && step.label);
    assert(!/\{\{(code|alb)\}\}/.test(step.snippet));
  }
  for (const [error, fix] of lab.errors) assert(error && fix);
}
// Check shell syntax without contacting a cluster. Only execute the local mock.
if (process.platform === "linux") {
  const { execFileSync } = await import("node:child_process");
  const { mkdtempSync, unlinkSync, rmdirSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  for (const [id, lab] of Object.entries(labs)) {
    const commands = lab.steps
      .slice(id === "supabase" ? 1 : 0)
      .map((s) => s.snippet);
    for (const input of [...commands, lab.command])
      execFileSync("bash", ["-n"], { input });
  }
  const cwd = mkdtempSync(join(tmpdir(), "lambda-lab-"));
  const input = labs.lambda.steps
    .slice(0, 2)
    .map((s) => s.snippet)
    .join("\n");
  const output = execFileSync("bash", ["-e"], { cwd, input, encoding: "utf8" });
  assert.equal(output.trim(), labs.lambda.steps[1].result);
  for (const file of ["index.mjs", "test.mjs"]) unlinkSync(join(cwd, file));
  rmdirSync(cwd);
}
