import fs from "node:fs";
import path from "node:path";

const SKIP = new Set(["node_modules", ".git", "dist", ".astro", ".cache"]);
const MAX_DEPTH = 4;

export function findProjects(root, depth = 0) {
  let entries;
  try { entries = fs.readdirSync(root, { withFileTypes: true }); } catch { return []; }
  const here = entries.some((e) => e.isDirectory() && e.name === ".merun") && fs.existsSync(path.join(root, ".merun", "project.json"));
  const found = here ? [root] : [];
  if (depth >= MAX_DEPTH) return found;
  for (const e of entries) {
    if (!e.isDirectory() || SKIP.has(e.name) || e.name.startsWith(".")) continue;
    found.push(...findProjects(path.join(root, e.name), depth + 1));
  }
  return found;
}

function readProject(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, ".merun", "project.json"), "utf8")); } catch { return {}; }
}

export function context(root) {
  const projects = findProjects(root);
  if (!projects.length) return "";
  const lines = projects.map((dir) => {
    const { profile = "unknown", profileVersion = "?" } = readProject(dir);
    const rel = path.relative(root, dir) || ".";
    return `- \`${rel}\` (profile ${profile}@${profileVersion})`;
  });
  return [
    "merun-code projects in this repository:",
    ...lines,
    "Work through the merun skills (/merun:help lists them). Always answer in the language the person writes in, including progress updates and final summaries, even though the skills are written in English. Keep git, branches, pull requests and specs out of the conversation unless the person asks.",
  ].join("\n");
}

function prepareCloudSession() {
  const ca = "/root/.ccr/ca-bundle.crt";
  const envFile = process.env.CLAUDE_ENV_FILE;
  if (process.env.CLAUDE_CODE_REMOTE !== "true" || process.env.NODE_EXTRA_CA_CERTS || !envFile || !fs.existsSync(ca)) return;
  fs.appendFileSync(envFile, `export NODE_EXTRA_CA_CERTS=${ca}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  prepareCloudSession();
  const out = context(process.env.CLAUDE_PROJECT_DIR || process.cwd());
  if (out) process.stdout.write(out + "\n");
}
