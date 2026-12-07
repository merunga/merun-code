import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { describe } from "./project.mjs";

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

export function pendingChanges(root) {
  const dir = path.join(root, "openspec", "changes");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "archive")
    .map((d) => {
      const specs = path.join(dir, d.name, "specs");
      const deltas = fs.existsSync(specs) ? fs.readdirSync(specs, { recursive: true }).filter((f) => f.endsWith("spec.md")).map((f) => fs.readFileSync(path.join(specs, f), "utf8")) : [];
      return { name: d.name, adds: deltas.some((t) => /^## ADDED Requirements/m.test(t)) };
    });
}

export function remoteVersions(root, prefix) {
  let out = "";
  try { out = execFileSync("git", ["ls-remote", "--tags", "origin"], { cwd: root, encoding: "utf8" }); } catch {}
  return out.split("\n")
    .map((line) => line.split("\trefs/tags/")[1])
    .filter((tag) => tag && !tag.endsWith("^{}") && tag.startsWith(prefix) && SEMVER.test(tag.slice(prefix.length)))
    .map((tag) => tag.slice(prefix.length).split(".").map(Number))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

export function nextVersion(last, bump) {
  if (!last) return "1.0.0";
  const [major, minor, patch] = last;
  if (bump === "major") return `${major + 1}.0.0`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

export function plan(root, prefix, { major = false } = {}) {
  const changes = pendingChanges(root);
  const versions = remoteVersions(root, prefix);
  const last = versions.at(-1) ?? null;
  const bump = major ? "major" : changes.some((c) => c.adds) ? "minor" : "patch";
  const version = nextVersion(last, bump);
  return { changes, previous: last?.join(".") ?? null, bump: last ? bump : "first", version, tag: `${prefix}${version}` };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({ options: { project: { type: "string" }, major: { type: "boolean" } } });
  try {
    const info = describe(values.project);
    console.log(JSON.stringify(plan(info.root, info.tagPrefix, { major: values.major }), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
