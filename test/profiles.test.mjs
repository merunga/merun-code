import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { init, ensureImport, loadProfile } from "../plugin/scripts/profiles.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "merun-"));
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");

test("init copies the template and applies its settings", () => {
  const dir = path.join(tmp(), "site");
  init({ profile: "static-astro", dir, name: "mi-sitio", lang: "es", workersSubdomain: "ana" });
  assert.match(read(dir, "wrangler.jsonc"), /"name": "mi-sitio"/);
  assert.match(read(dir, "astro.config.mjs"), /https:\/\/mi-sitio\.ana\.workers\.dev/);
  assert.match(read(dir, "src/layouts/Layout.astro"), /<html lang="es">/);
  assert.ok(fs.existsSync(path.join(dir, ".claude/settings.json")));
  assert.ok(!fs.existsSync(path.join(dir, "node_modules")));
  assert.match(read(dir, ".gitignore"), /node_modules/);
  assert.ok(!fs.existsSync(path.join(dir, "gitignore")));
});

test("init writes the managed merun files and the import", () => {
  const dir = path.join(tmp(), "site");
  const { version } = loadProfile("static-astro");
  init({ profile: "static-astro", dir, name: "site", workersSubdomain: "ana" });
  assert.deepEqual(JSON.parse(read(dir, ".merun/project.json")), { profile: "static-astro", profileVersion: version, productionUrl: "https://site.ana.workers.dev/", sources: "sources/" });
  assert.match(read(dir, ".merun/profile.md"), new RegExp(`Managed by merun-code \\(static-astro@${version.replaceAll(".", "\\.")}\\)`));
  assert.deepEqual(JSON.parse(read(dir, ".merun/environment.json")).allowedHosts, ["*.ana.workers.dev"]);
  assert.equal(read(dir, "CLAUDE.md"), "@.merun/profile.md\n");
});

test("init refuses a non-empty folder and invalid names", () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, "x"), "");
  assert.throws(() => init({ profile: "static-astro", dir, name: "site" }), /not empty/);
  assert.throws(() => init({ profile: "static-astro", dir: path.join(dir, "y"), name: "Mi Sitio" }), /Invalid name/);
  assert.throws(() => init({ profile: "nope", dir: path.join(dir, "z"), name: "site" }), /Unknown profile/);
});

test("ensureImport keeps existing rules, follows symlinks and does not duplicate", () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, "AGENTS.md"), "# Reglas\n\nSin apellidos.\n");
  fs.symlinkSync("AGENTS.md", path.join(dir, "CLAUDE.md"));
  ensureImport(dir);
  ensureImport(dir);
  assert.equal(read(dir, "AGENTS.md"), "# Reglas\n\nSin apellidos.\n\n@.merun/profile.md\n");
  assert.ok(fs.lstatSync(path.join(dir, "CLAUDE.md")).isSymbolicLink());
});

test("the release workflow goes to the repository root with the project's paths", async () => {
  const { execFileSync } = await import("node:child_process");
  const repo = tmp();
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd: repo });
  init({ profile: "static-astro", dir: path.join(repo, "apps/site"), name: "site" });
  const yml = read(repo, ".github/workflows/merun-release-apps-site.yml");
  assert.match(yml, /paths: \["apps\/site\/CHANGELOG\.md"\]/);
  assert.match(yml, /PREFIX: "apps\/site@v"/);
  assert.match(yml, /branches: \[main\]/);
  assert.match(yml, /GH_TOKEN: \$\{\{ github\.token \}\}/);
  const root = tmp();
  init({ profile: "static-astro", dir: path.join(root, "site"), name: "site" });
  assert.match(read(root, "site/.github/workflows/merun-release.yml"), /PREFIX: "v"/);
});

test("the release workflow creates releases only for changelog versions without a tag", async () => {
  const { execFileSync } = await import("node:child_process");
  const repo = tmp();
  const sh = (cmd, env = {}) => execFileSync("bash", ["-c", cmd], { cwd: repo, encoding: "utf8", env: { ...process.env, ...env } });
  sh("git init -q -b main && git config user.email t@t && git config user.name t");
  init({ profile: "static-astro", dir: repo + "/site", name: "site" });
  fs.writeFileSync(path.join(repo, "site/CHANGELOG.md"), "# Novedades\n\n## 1.0.0 — 2026-12-07\n\n- Primera.\n");
  sh("git add -A && git commit -qm uno && git tag site@v1.0.0");
  fs.writeFileSync(path.join(repo, "site/CHANGELOG.md"), "# Novedades\n\n## 1.1.0 — 2026-12-08\n\n- Galería nueva.\n\n## 1.0.1 — 2026-12-07\n\n- Arreglo.\n\n## 1.0.0 — 2026-12-07\n\n- Primera.\n");
  sh("git commit -qam dos");
  const yml = fs.readFileSync(path.join(repo, ".github/workflows/merun-release-site.yml"), "utf8");
  assert.match(yml, /CHANGELOG: "site\/CHANGELOG\.md"/);
  const script = yml.split("run: |\n")[1].split("\n").map((l) => l.slice(10)).join("\n");
  fs.mkdirSync(path.join(repo, "bin"));
  fs.writeFileSync(path.join(repo, "bin/gh"), '#!/bin/bash\necho "$@" >> calls.log\necho "--- notes" >> calls.log\ncat notes.md >> calls.log\n', { mode: 0o755 });
  sh(script, { PATH: `${repo}/bin:${process.env.PATH}`, CHANGELOG: "site/CHANGELOG.md", PREFIX: "site@v", GITHUB_SHA: "HEAD" });
  const calls = read(repo, "calls.log");
  assert.equal((calls.match(/^release create/gm) ?? []).length, 2);
  assert.match(calls, /release create site@v1\.0\.1 --target [0-9a-f]{40} --title 1\.0\.1 — 2026-12-07 --notes-file notes\.md\n--- notes\n- Arreglo\.\n/);
  assert.match(calls, /release create site@v1\.1\.0 .*\n--- notes\n- Galería nueva\.\n/);
  assert.doesNotMatch(calls, /@v1\.0\.0/);
});

test("finish completes a site created with the Deploy to Cloudflare button", async () => {
  const { finish } = await import("../plugin/scripts/profiles.mjs");
  const dir = tmp();
  fs.cpSync(path.join(loadProfile("static-astro").dir, "template"), dir, { recursive: true });
  const wrangler = path.join(dir, "wrangler.jsonc");
  fs.writeFileSync(wrangler, read(wrangler).replace('"name": "site"', '"name": "taller-de-ana"'));
  const result = finish({ dir, lang: "es", workersSubdomain: "ana" });
  assert.equal(result.name, "taller-de-ana");
  assert.equal(result.site, "https://taller-de-ana.ana.workers.dev/");
  assert.match(read(dir, "package.json"), /"name": "taller-de-ana"/);
  assert.match(read(dir, "astro.config.mjs"), /site: "https:\/\/taller-de-ana\.ana\.workers\.dev"/);
  assert.match(read(dir, "src/layouts/Layout.astro"), /<html lang="es">/);
  assert.ok(fs.existsSync(path.join(dir, ".gitignore")) && !fs.existsSync(path.join(dir, "gitignore")));
  assert.ok(fs.existsSync(path.join(dir, ".merun/project.json")));
  assert.throws(() => finish({ dir }), /already a merun-code project/);
});

test("rehome points a project that changed owner to the new accounts", async () => {
  const { rehome, adopt } = await import("../plugin/scripts/profiles.mjs");
  const { execFileSync } = await import("node:child_process");
  const dir = path.join(tmp(), "site");
  init({ profile: "static-astro", dir, name: "anuario", lang: "es", workersSubdomain: "merunga" });
  adopt({ profile: "static-astro", dir, site: "https://anuario.merunga.workers.dev", tunnelUrl: "https://relay.merunga.workers.dev/" });
  execFileSync("git", ["init", "-q"], { cwd: dir });
  execFileSync("git", ["remote", "add", "origin", "https://github.com/micaela/anuario.git"], { cwd: dir });
  const result = rehome({ dir, site: "https://anuario.mica.workers.dev" });
  assert.deepEqual(result, { productionUrl: "https://anuario.mica.workers.dev/", repository: "micaela/anuario", tunnel: null });
  assert.match(read(dir, "astro.config.mjs"), /site: "https:\/\/anuario\.mica\.workers\.dev"/);
  const config = JSON.parse(read(dir, ".merun/project.json"));
  assert.equal(config.tunnel, undefined);
  assert.equal(config.repository, "micaela/anuario");
  const env = JSON.parse(read(dir, ".merun/environment.json"));
  assert.deepEqual(env.allowedHosts, ["*.mica.workers.dev"]);
  assert.deepEqual(env.env, {});
});
