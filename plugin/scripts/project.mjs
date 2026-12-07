import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { loadProfile } from "./profiles.mjs";
import { findProjects } from "../hooks/session-start.mjs";

const isProject = (dir) => fs.existsSync(path.join(dir, ".merun", "project.json"));

export function findRoot(start = process.cwd()) {
  for (let dir = path.resolve(start); ; dir = path.dirname(dir)) {
    if (isProject(dir)) return dir;
    if (dir === path.dirname(dir)) break;
  }
  const below = findProjects(path.resolve(start));
  if (below.length === 1) return below[0];
  if (below.length > 1) throw new Error(`Several merun-code projects found; pass one of: ${below.map((d) => path.relative(start, d)).join(", ")}`);
  throw new Error(`No merun-code project found from ${start}`);
}

export function describe(start) {
  const root = findRoot(start);
  const config = JSON.parse(fs.readFileSync(path.join(root, ".merun", "project.json"), "utf8"));
  const profile = loadProfile(config.profile);
  let repoRoot = root;
  try { repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: root, encoding: "utf8" }).trim(); } catch {}
  return {
    root,
    repoRoot,
    relative: path.relative(repoRoot, root) || ".",
    profile: profile.name,
    profileVersion: config.profileVersion,
    profileCurrent: profile.version,
    outdated: config.profileVersion !== profile.version,
    commands: profile.commands,
    port: profile.port,
    output: profile.output,
    deploy: profile.deploy,
    tunnel: { url: process.env.TUNNEL_URL || config.tunnel?.url || null },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    console.log(JSON.stringify(describe(process.argv[2]), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
