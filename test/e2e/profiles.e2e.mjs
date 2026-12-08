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
  fs.mkdirSync(path.join(dir, "sources/viaje"), { recursive: true });
  run(process.execPath, ["-e", `require("sharp")({create:{width:40,height:20,channels:3,background:"#c33"}}).jpeg().withMetadata({orientation:6}).withExif({IFD3:{GPSLatitudeRef:"S",GPSLatitude:"34/1 36/1 0/1"}}).toFile("sources/viaje/rotada.jpg")`], dir);
  const measured = JSON.parse(run("npm", ["run", "-s", "media", "--", "measure", "sources"], dir));
  assert.equal(measured.where, "here");
  const [converted] = JSON.parse(run("npm", ["run", "-s", "media", "--", "convert", "--from", "sources", "--to", "content/pages/fotos", "--sequence", "foto", "viaje/rotada.jpg"], dir));
  assert.deepEqual([converted.output, converted.width, converted.height], ["content/pages/fotos/foto-01.webp", 20, 40]);
  assert.deepEqual(JSON.parse(run("npm", ["run", "-s", "media", "--", "verify", "content/pages/fotos"], dir)).problems, []);
  assert.match(fs.readFileSync(path.join(dir, ".gitignore"), "utf8"), /^sources\/$/m);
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
