import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { describe } from "./project.mjs";
import { readConfig, refreshStandards, installReleaseWorkflow, loadProfile } from "./profiles.mjs";

const run = (cmd, args, opts = {}) => { try { return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 15000, ...opts }).trim(); } catch { return null; } };

function reachable(host) {
  const code = run("curl", ["-s", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", "10", `https://${host}/`]);
  return code && code !== "000" ? { ok: true, status: Number(code) } : { ok: false };
}

export function checkTools() {
  const node = process.versions.node;
  const [major] = node.split(".").map(Number);
  return [
    { id: "node", ok: major >= 22, detail: node },
    { id: "git", ok: !!run("git", ["--version"]) },
    { id: "gh", ok: !!run("gh", ["--version"]) },
    { id: "gh-auth", ok: !!run("gh", ["api", "user", "--jq", ".login"]) },
  ];
}

export function checkProject(root, { fix = false } = {}) {
  const findings = [];
  const config = readConfig(root);
  const info = describe(root);
  if (info.outdated) {
    if (fix) findings.push({ id: "profile-standards", ok: true, fixed: refreshStandards(root) });
    else findings.push({ id: "profile-standards", ok: false, detail: `${info.profileVersion} → ${info.profileCurrent}` });
  } else findings.push({ id: "profile-standards", ok: fs.existsSync(path.join(root, ".merun", "profile.md")) });
  const claude = path.join(root, "CLAUDE.md");
  const imported = fs.existsSync(claude) && fs.readFileSync(claude, "utf8").split("\n").some((l) => l.trim() === "@.merun/profile.md");
  if (!imported && fix) refreshStandards(root);
  findings.push({ id: "claude-import", ok: imported || fix, ...(!imported && fix && { fixed: true }) });
  findings.push({ id: "environment-declaration", ok: fs.existsSync(path.join(root, ".merun", "environment.json")) });
  findings.push({ id: "production-url", ok: !!config.productionUrl });
  findings.push({ id: "github", ok: !!info.github });
  const current = info.github && `${info.github.owner}/${info.github.repo}`;
  if (current) {
    const sub = config.productionUrl?.match(/\.([^.]+)\.workers\.dev/)?.[1];
    if (config.repository) findings.push({ id: "repository", ok: config.repository === current, recorded: config.repository, current });
    else findings.push({ id: "repository", ok: null, current, detail: sub && sub !== info.github.owner ? `production URL is on the "${sub}" account; ask whether it belongs to this person` : "not recorded" });
  }
  const workflows = path.join(info.repoRoot, ".github", "workflows");
  const hasRelease = fs.existsSync(workflows) && fs.readdirSync(workflows).some((f) => f.startsWith("merun-release") && fs.readFileSync(path.join(workflows, f), "utf8").includes(info.relative === "." ? '"CHANGELOG.md"' : `"${info.relative}/CHANGELOG.md"`));
  if (!hasRelease && fix) installReleaseWorkflow(root, loadProfile(config.profile));
  findings.push({ id: "release-workflow", ok: hasRelease || fix, ...(!hasRelease && fix && { fixed: true }) });
  return findings;
}

export function checkEnvironment(root, { probe = reachable } = {}) {
  let declared = {};
  try { declared = JSON.parse(fs.readFileSync(path.join(root, ".merun", "environment.json"), "utf8")); } catch { return [{ id: "environment-declaration", ok: false }]; }
  const findings = [];
  for (const name of Object.keys(declared.env ?? {})) findings.push({ id: `env:${name}`, ok: !!process.env[name] });
  for (const host of declared.allowedHosts ?? []) {
    const wildcard = host.startsWith("*.");
    const sample = wildcard ? `merun-probe-${crypto.randomBytes(4).toString("hex")}${host.slice(1)}` : host;
    findings.push({ id: `host:${host}`, wildcard, ...probe(sample), sample });
  }
  for (const secret of declared.secrets ?? []) findings.push({ id: `secret:${secret.name}`, ok: null, hosts: secret.hosts, header: secret.header, detail: "cannot be read from the session; verify by calling the API" });
  return findings;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({ options: { project: { type: "string" }, fix: { type: "boolean" } } });
  const report = { tools: checkTools(), remote: process.env.CLAUDE_CODE_REMOTE === "true" };
  try {
    const { root } = describe(values.project);
    Object.assign(report, { root, project: checkProject(root, { fix: values.fix }), environment: checkEnvironment(root) });
  } catch (error) {
    report.project = [{ id: "project", ok: false, detail: error.message }];
  }
  console.log(JSON.stringify(report, null, 2));
}
