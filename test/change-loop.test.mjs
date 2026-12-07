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
