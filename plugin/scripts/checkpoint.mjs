import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { describe } from "./project.mjs";

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const tryGit = (cwd, ...args) => { try { return git(cwd, ...args); } catch { return null; } };

export function defaultBranch(cwd) {
  const head = tryGit(cwd, "symbolic-ref", "--short", "refs/remotes/origin/HEAD");
  if (head) return head.replace(/^origin\//, "");
  return tryGit(cwd, "rev-parse", "--verify", "--quiet", "main") ? "main" : "master";
}

function base(cwd) {
  const main = defaultBranch(cwd);
  return tryGit(cwd, "merge-base", "HEAD", `origin/${main}`) ?? tryGit(cwd, "merge-base", "HEAD", main);
}

export function ensureSessionBranch(cwd, now = new Date()) {
  const current = git(cwd, "branch", "--show-current");
  if (current && current !== defaultBranch(cwd)) return { branch: current, created: false };
  const stamp = now.toISOString().slice(0, 16).replace(/[-:T]/g, "");
  const branch = `merun/session-${stamp}`;
  git(cwd, "switch", "-c", branch);
  return { branch, created: true };
}

function push(cwd, branch) {
  return tryGit(cwd, "push", "-u", "origin", branch) !== null;
}

export function save(root, message, { pushRemote = true } = {}) {
  const { branch } = ensureSessionBranch(root);
  git(root, "add", "-A", "--", ".");
  if (!tryGit(root, "diff", "--cached", "--name-only", "--", ".")) return { saved: false, branch };
  git(root, "commit", "-q", "-m", message, "--", ".");
  return { saved: true, branch, sha: git(root, "rev-parse", "HEAD"), pushed: pushRemote && push(root, branch) };
}

export function list(root) {
  const from = base(root);
  const range = from ? `${from}..HEAD` : "HEAD";
  const out = tryGit(root, "log", "--format=%H%x09%cI%x09%s", range, "--", ".") ?? "";
  const iterations = out ? out.split("\n").map((line) => { const [sha, date, subject] = line.split("\t"); return { sha, date, subject }; }) : [];
  return { base: from, iterations };
}

export function restore(root, sha, message, { keep = [], ...options } = {}) {
  if (tryGit(root, "status", "--porcelain", "--", ".")) throw new Error("Unsaved changes: save a checkpoint first");
  git(root, "restore", `--source=${sha}`, "--staged", "--worktree", "--", ".");
  const kept = keep.filter((p) => tryGit(root, "cat-file", "-e", `HEAD:./${p}`) !== null);
  if (kept.length) git(root, "restore", "--source=HEAD", "--staged", "--worktree", "--", ...kept);
  return save(root, message, options);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { project: { type: "string" }, message: { type: "string" }, to: { type: "string" }, keep: { type: "string", multiple: true }, "no-push": { type: "boolean" } } });
  try {
    const { root } = describe(values.project);
    const options = { pushRemote: !values["no-push"], keep: values.keep ?? [] };
    const result = { save: () => save(root, values.message, options), list: () => list(root), restore: () => restore(root, values.to, values.message, options) }[positionals[0]];
    if (!result || (positionals[0] !== "list" && !values.message)) throw new Error("Usage: checkpoint.mjs save|list|restore --project <dir> [--message <text>] [--to <sha>] [--keep <path>]... [--no-push]");
    console.log(JSON.stringify(result(), null, 2));
  } catch (error) {
    console.error(error.stderr?.toString() || error.message);
    process.exit(1);
  }
}
