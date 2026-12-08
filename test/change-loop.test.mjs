import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { init } from "../plugin/scripts/profiles.mjs";
import { describe, findRoot } from "../plugin/scripts/project.mjs";
import { save, list, restore, ensureSessionBranch } from "../plugin/scripts/checkpoint.mjs";
import { start } from "../plugin/scripts/tunnel.mjs";

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

function monorepo() {
  const remote = fs.mkdtempSync(path.join(os.tmpdir(), "merun-remote-"));
  git(remote, "init", "-q", "--bare", "-b", "main");
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "merun-repo-"));
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.email", "t@t");
  git(repo, "config", "user.name", "t");
  fs.writeFileSync(path.join(repo, "README.md"), "mono\n");
  const root = path.join(repo, "apps/site");
  init({ profile: "static-astro", dir: root, name: "site" });
  git(repo, "add", "-A");
  git(repo, "commit", "-q", "-m", "init");
  git(repo, "remote", "add", "origin", remote);
  git(repo, "push", "-q", "-u", "origin", "main");
  git(repo, "remote", "set-head", "origin", "main");
  return { repo, root };
}

test("describe finds the project from inside, from the repository root and reads the contract", () => {
  const { repo, root } = monorepo();
  assert.equal(findRoot(path.join(root, "content/pages")), root);
  const info = describe(repo);
  assert.equal(info.root, root);
  assert.equal(info.relative, "apps/site");
  assert.equal(info.commands.check, "npm test");
  assert.equal(info.outdated, false);
});

test("checkpoints live on a session branch and only touch the project folder", () => {
  const { repo, root } = monorepo();
  fs.writeFileSync(path.join(root, "content/pages/index.md"), "---\ntitle: Uno\n---\n");
  fs.writeFileSync(path.join(repo, "README.md"), "changed outside\n");
  const first = save(root, "Iteración 1");
  assert.ok(first.saved && first.pushed);
  assert.match(first.branch, /^merun\/session-/);
  assert.equal(git(repo, "status", "--porcelain"), "M README.md");
  fs.writeFileSync(path.join(root, "content/pages/index.md"), "---\ntitle: Dos\n---\n");
  fs.writeFileSync(path.join(root, "content/pages/extra.md"), "---\ntitle: Extra\n---\n");
  save(root, "Iteración 2");
  assert.deepEqual(list(root).iterations.map((c) => c.subject), ["Iteración 2", "Iteración 1"]);
  assert.equal(save(root, "nada").saved, false);
  assert.equal(list(root).base, git(repo, "rev-parse", "main"));
});

test("restoring an iteration keeps the later ones recoverable", () => {
  const { root } = monorepo();
  const page = path.join(root, "content/pages/index.md");
  fs.writeFileSync(page, "---\ntitle: Uno\n---\n");
  const one = save(root, "Iteración 1", { pushRemote: false });
  fs.writeFileSync(page, "---\ntitle: Dos\n---\n");
  fs.writeFileSync(path.join(root, "content/pages/extra.md"), "---\ntitle: Extra\n---\n");
  save(root, "Iteración 2", { pushRemote: false });
  restore(root, one.sha, "Volver a la iteración 1", { pushRemote: false });
  assert.match(fs.readFileSync(page, "utf8"), /Uno/);
  assert.ok(!fs.existsSync(path.join(root, "content/pages/extra.md")));
  assert.deepEqual(list(root).iterations.map((c) => c.subject), ["Volver a la iteración 1", "Iteración 2", "Iteración 1"]);
});

test("restore refuses unsaved changes", () => {
  const { root } = monorepo();
  const one = save(root, "x", { pushRemote: false });
  fs.writeFileSync(path.join(root, "content/pages/about.md"), "changed");
  assert.throws(() => restore(root, one.sha ?? "HEAD", "y"), /Unsaved changes/);
});

test("an existing non-default branch is kept as the session branch", () => {
  const { repo } = monorepo();
  git(repo, "switch", "-q", "-c", "claude/work");
  assert.deepEqual(ensureSessionBranch(repo), { branch: "claude/work", created: false });
});

test("tunnel start explains what is missing", async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), "merun-data-"));
  assert.equal((await start({ data, port: 4321, url: null })).status, "missing-url");
  const saved = process.env.TUNNEL_AGENT_TOKEN;
  delete process.env.TUNNEL_AGENT_TOKEN;
  assert.equal((await start({ data, port: 4321, url: "https://relay.example" })).status, "missing-token");
  if (saved) process.env.TUNNEL_AGENT_TOKEN = saved;
});

test("release plan: first release, then minor for added requirements and patch otherwise, per project tag prefix", async () => {
  const { plan } = await import("../plugin/scripts/release.mjs");
  const { repo, root } = monorepo();
  const info = describe(root);
  assert.equal(info.tagPrefix, "apps/site@v");
  const change = (name, body) => {
    const dir = path.join(root, "openspec/changes", name, "specs/portada");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "spec.md"), body);
  };
  assert.deepEqual(plan(root, info.tagPrefix), { changes: [], previous: null, bump: "first", version: "1.0.0", tag: "apps/site@v1.0.0" });
  git(repo, "tag", "apps/site@v1.2.3");
  git(repo, "tag", "v9.0.0");
  git(repo, "push", "-q", "origin", "--tags");
  change("texto", "## MODIFIED Requirements\n");
  assert.equal(plan(root, info.tagPrefix).version, "1.2.4");
  change("galeria", "## ADDED Requirements\n");
  assert.equal(plan(root, info.tagPrefix).version, "1.3.0");
  assert.equal(plan(root, info.tagPrefix, { major: true }).version, "2.0.0");
});

test("restore can keep files such as the changelog", () => {
  const { root } = monorepo();
  const log = path.join(root, "CHANGELOG.md");
  fs.writeFileSync(log, "v1\n");
  fs.writeFileSync(path.join(root, "content/pages/index.md"), "---\ntitle: Uno\n---\n");
  const one = save(root, "uno", { pushRemote: false });
  fs.writeFileSync(log, "v1\nv2\n");
  fs.writeFileSync(path.join(root, "content/pages/index.md"), "---\ntitle: Dos\n---\n");
  save(root, "dos", { pushRemote: false });
  restore(root, one.sha, "volver", { pushRemote: false, keep: ["CHANGELOG.md", "openspec/changes/archive"] });
  assert.match(fs.readFileSync(path.join(root, "content/pages/index.md"), "utf8"), /Uno/);
  assert.equal(fs.readFileSync(log, "utf8"), "v1\nv2\n");
});

test("adopt marks an existing Astro site without touching its rules or content", async () => {
  const { adopt } = await import("../plugin/scripts/profiles.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "merun-adopt-"));
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ dependencies: { astro: "7.4.13" } }));
  fs.writeFileSync(path.join(dir, "AGENTS.md"), "# Reglas\n");
  fs.symlinkSync("AGENTS.md", path.join(dir, "CLAUDE.md"));
  fs.mkdirSync(path.join(dir, ".claude"));
  fs.writeFileSync(path.join(dir, ".claude/settings.json"), JSON.stringify({ permissions: { allow: ["Bash(npm test)"] } }));
  const result = adopt({ profile: "static-astro", dir, site: "https://anuario.ana.workers.dev", lang: "es", content: ["proyectos/"], tunnelUrl: "https://relay.ana.workers.dev/" });
  assert.deepEqual(result.needs, ["@fission-ai/openspec@1.7.0", "heic-decode@2.1.0"]);
  assert.ok(fs.existsSync(path.join(dir, "scripts/media.mjs")));
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).scripts.media, "node scripts/media.mjs");
  assert.match(fs.readFileSync(path.join(dir, ".gitignore"), "utf8"), /^sources\/$/m);
  const config = JSON.parse(fs.readFileSync(path.join(dir, ".merun/project.json"), "utf8"));
  assert.deepEqual(config.content, ["proyectos/"]);
  assert.equal(config.productionUrl, "https://anuario.ana.workers.dev/");
  assert.equal(config.tunnel.url, "https://relay.ana.workers.dev/");
  const declared = JSON.parse(fs.readFileSync(path.join(dir, ".merun/environment.json"), "utf8"));
  assert.deepEqual(declared.allowedHosts, ["*.ana.workers.dev", "relay.ana.workers.dev"]);
  assert.deepEqual(declared.env, { TUNNEL_AGENT_TOKEN: null });
  assert.equal(fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8"), "# Reglas\n\n@.merun/profile.md\n");
  const settings = JSON.parse(fs.readFileSync(path.join(dir, ".claude/settings.json"), "utf8"));
  assert.deepEqual(settings.permissions.allow, ["Bash(npm test)"]);
  assert.match(JSON.stringify(settings.hooks), /merun-check\.mjs/);
  adopt({ profile: "static-astro", dir, site: "https://anuario.ana.workers.dev" });
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, ".claude/settings.json"), "utf8")).hooks.SessionStart.length, 1);
  assert.throws(() => adopt({ profile: "static-astro", dir: fs.mkdtempSync(path.join(os.tmpdir(), "x-")) }), /no package.json/);
});

test("doctor refreshes outdated standards and checks the declared environment", async () => {
  const { checkProject, checkEnvironment } = await import("../plugin/scripts/doctor.mjs");
  const { root } = monorepo();
  const configFile = path.join(root, ".merun/project.json");
  fs.writeFileSync(configFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(configFile, "utf8")), profileVersion: "0.0.1" }));
  assert.equal(checkProject(root).find((f) => f.id === "profile-standards").ok, false);
  const fixed = checkProject(root, { fix: true }).find((f) => f.id === "profile-standards");
  assert.equal(fixed.fixed.from, "0.0.1");
  assert.equal(describe(root).outdated, false);
  fs.writeFileSync(path.join(root, ".merun/environment.json"), JSON.stringify({ allowedHosts: ["*.example.workers.dev", "relay.example.com"], env: { TUNNEL_AGENT_TOKEN: null }, secrets: [{ name: "Cloudflare API", hosts: ["api.cloudflare.com"], header: "Authorization: Bearer" }] }));
  const saved = process.env.TUNNEL_AGENT_TOKEN;
  delete process.env.TUNNEL_AGENT_TOKEN;
  const probed = [];
  const env = checkEnvironment(root, { probe: (host) => (probed.push(host), { ok: host !== "relay.example.com" }) });
  assert.match(probed[0], /^merun-probe-[0-9a-f]{8}\.example\.workers\.dev$/);
  if (saved) process.env.TUNNEL_AGENT_TOKEN = saved;
  assert.deepEqual(env.map((f) => [f.id, f.ok]), [["env:TUNNEL_AGENT_TOKEN", false], ["host:*.example.workers.dev", true], ["host:relay.example.com", false], ["secret:Cloudflare API", null]]);
});
