import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { ROOT, isMain } from "./lib";

test("isMain matches the script being run, with spaces in its path and on any platform", () => {
  const script = join(ROOT, "scripts", "a script with spaces.ts");
  const url = pathToFileURL(script).href;
  assert.equal(isMain(url, script), true);
  // The check it replaces: a space is %20 in the URL (and on Windows the slashes differ too).
  assert.notEqual(url, `file://${script}`);
  assert.equal(isMain(url, join(ROOT, "scripts", "other.ts")), false);
  assert.equal(isMain(url, undefined), false);
});

// Each script run as `npm run` runs it, so a broken check shows: the script would do nothing.
const run = (script: string, args: string[] = [], input = "") =>
  execFileSync(process.execPath, ["--import", "tsx", join(ROOT, "scripts", script), ...args], { cwd: ROOT, input, encoding: "utf8" });

test("compile --check runs when run as a script", () => {
  assert.match(run("compile.ts", ["--check"]), /Config valid\./);
});

test("flag-safety runs when run as a script", () => {
  const out = run("flag-safety.ts", [], "config/permissions.yaml\nREADME.md\n");
  assert.match(out, /::warning file=config\/permissions\.yaml::/);
  assert.doesNotMatch(out, /README\.md::/);
});
