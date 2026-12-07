import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { init, ensureImport, loadProfile } from "../plugin/scripts/profiles.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "merun-"));
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");

test("init copies the template and fills placeholders", () => {
  const dir = path.join(tmp(), "site");
  init({ profile: "static-astro", dir, name: "mi-sitio", lang: "es", workersSubdomain: "ana" });
  assert.match(read(dir, "wrangler.jsonc"), /"name": "mi-sitio"/);
  assert.match(read(dir, "astro.config.mjs"), /https:\/\/mi-sitio\.ana\.workers\.dev/);
  assert.match(read(dir, "src/layouts/Layout.astro"), /<html lang="es">/);
  assert.ok(fs.existsSync(path.join(dir, ".claude/settings.json")));
  assert.ok(!fs.existsSync(path.join(dir, "node_modules")));
});

test("init writes the managed merun files and the import", () => {
  const dir = path.join(tmp(), "site");
  const { version } = loadProfile("static-astro");
  init({ profile: "static-astro", dir, name: "site", workersSubdomain: "ana" });
  assert.deepEqual(JSON.parse(read(dir, ".merun/project.json")), { profile: "static-astro", profileVersion: version, productionUrl: "https://site.ana.workers.dev/" });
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
