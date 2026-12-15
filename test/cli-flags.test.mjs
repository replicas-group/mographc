// Runs the built CLI (`npm run build` first) and checks how flags are parsed.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const run = (...args) =>
  spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });

const isRuleJson = (stdout) => {
  const rules = JSON.parse(stdout);
  return Array.isArray(rules) && rules.length > 0 && "id" in rules[0];
};

for (const args of [
  ["rules", "--json"],
  ["--json", "rules"],
  ["--json=true", "rules"],
]) {
  test(`mographc ${args.join(" ")} prints JSON`, () => {
    const r = run(...args);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(isRuleJson(r.stdout));
  });
}

test("a boolean flag does not swallow the next argument", () => {
  const r = run("--json", "explain", "cursor/dead-exit");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^cursor\/dead-exit /);
});

for (const opt of ["--entry", "--config", "--frames"]) {
  test(`${opt} still takes the next argument as its value`, () => {
    const r = run(opt, "x", "explain", "cursor/dead-exit");
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^cursor\/dead-exit /);
  });
}
