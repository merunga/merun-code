import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { init } from "../../plugin/scripts/profiles.mjs";

const { NODE_TEST_CONTEXT, ...baseEnv } = process.env;
const run = (cmd, args, cwd, env = {}) => execFileSync(cmd, args, { cwd, env: { ...baseEnv, ...env }, stdio: "pipe", encoding: "utf8" });

test("static-astro installs, builds and passes its checks at a repository root", () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "merun-e2e-")), "site");
  init({ profile: "static-astro", dir, name: "site" });
  run("npm", ["ci", "--no-audit", "--no-fund"], dir);
  run("npm", ["test"], dir);
  assert.ok(fs.existsSync(path.join(dir, "dist/about/index.html")));
});

test("static-astro works in a monorepo subfolder and under a base path", () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "merun-mono-"));
  run("git", ["init", "-q"], repo);
  fs.writeFileSync(path.join(repo, "package.json"), JSON.stringify({ name: "mono", private: true }));
  const dir = path.join(repo, "apps/site");
  init({ profile: "static-astro", dir, name: "site" });
  run("npm", ["ci", "--no-audit", "--no-fund"], dir);
  run("npm", ["test"], dir, { BASE_PATH: "/site/" });
  assert.match(fs.readFileSync(path.join(dir, "dist/index.html"), "utf8"), /href="\/site\/about\/"/);
  assert.deepEqual(fs.readdirSync(repo).sort(), [".git", ".github", "apps", "package.json"]);
  assert.deepEqual(fs.readdirSync(path.join(repo, ".github/workflows")), ["merun-release-apps-site.yml"]);
});
