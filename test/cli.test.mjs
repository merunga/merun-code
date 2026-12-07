import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync, execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const cli = (...args) => spawnSync(process.execPath, [path.join(root, "cli/merun-code.mjs"), ...args], { encoding: "utf8" });

test("help, version and unknown commands", () => {
  assert.match(cli().stdout, /Usage: npx merun-code <command>/);
  assert.equal(cli("--version").stdout.trim(), JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version);
  const unknown = cli("nope");
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /Unknown command: nope/);
});

test("init through the CLI creates a project", () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "merun-cli-")), "site");
  const result = cli("init", "--dir", dir, "--name", "site", "--lang", "es");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).profile, "static-astro");
  assert.ok(fs.existsSync(path.join(dir, ".merun/project.json")));
});

test("package and plugin share the same version", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const plugin = JSON.parse(fs.readFileSync(path.join(root, "plugin/.claude-plugin/plugin.json"), "utf8"));
  assert.equal(pkg.version, plugin.version);
});

test("the npm package ships the CLI and the whole plugin, including template dotfiles", () => {
  const [{ files }] = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  const paths = files.map((f) => f.path);
  for (const expected of ["cli/merun-code.mjs", "plugin/.claude-plugin/plugin.json", "plugin/scripts/profiles.mjs", "plugin/tunnel/agent.mjs", "plugin/profiles/static-astro/template/gitignore", "plugin/profiles/static-astro/template/.claude/settings.json"]) {
    assert.ok(paths.includes(expected), expected);
  }
  assert.ok(!paths.some((p) => p.startsWith("test/") || p.startsWith("openspec/") || p.includes("node_modules")));
});

test("init works when merun-code itself is installed inside node_modules", () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "merun-nm-"));
  const installed = path.join(base, "node_modules", "merun-code");
  fs.mkdirSync(installed, { recursive: true });
  for (const entry of ["cli", "plugin", "package.json"]) fs.cpSync(path.join(root, entry), path.join(installed, entry), { recursive: true });
  const dir = path.join(base, "site");
  const result = spawnSync(process.execPath, [path.join(installed, "cli/merun-code.mjs"), "init", "--dir", dir, "--name", "site"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.ok(fs.existsSync(path.join(dir, "astro.config.mjs")));
});
