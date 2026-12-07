import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

export const PROFILES = path.resolve(import.meta.dirname, "../profiles");

export function loadProfile(name) {
  const dir = path.join(PROFILES, name);
  if (!fs.existsSync(path.join(dir, "profile.json"))) throw new Error(`Unknown profile: ${name}`);
  return { dir, ...JSON.parse(fs.readFileSync(path.join(dir, "profile.json"), "utf8")) };
}

const fill = (text, vars) => text.replace(/\{\{(\w+)\}\}/g, (m, k) => vars[k] ?? m);

export function standardsFor(profile) {
  const body = fs.readFileSync(path.join(profile.dir, "standards.md"), "utf8");
  return `<!-- Managed by merun-code (${profile.name}@${profile.version}). Do not edit: it is replaced when the profile is upgraded. Put project rules in CLAUDE.md. -->\n\n${body}`;
}

export function environmentFor(profile, vars) {
  return fill(fs.readFileSync(path.join(profile.dir, "environment.json"), "utf8"), vars);
}

export function ensureImport(projectDir) {
  const file = path.join(projectDir, "CLAUDE.md");
  const line = "@.merun/profile.md";
  if (!fs.existsSync(file)) return fs.writeFileSync(file, `${line}\n`);
  const real = fs.realpathSync(file);
  const text = fs.readFileSync(real, "utf8");
  if (!text.split("\n").some((l) => l.trim() === line)) fs.writeFileSync(real, `${text.replace(/\n*$/, "\n\n")}${line}\n`);
}

export function readConfig(projectDir) {
  try { return JSON.parse(fs.readFileSync(path.join(projectDir, ".merun", "project.json"), "utf8")); } catch { return {}; }
}

export function installPluginCheck(projectDir, profile) {
  const src = path.join(profile.dir, "template", ".claude");
  const dest = path.join(projectDir, ".claude");
  fs.mkdirSync(dest, { recursive: true });
  fs.copyFileSync(path.join(src, "merun-check.mjs"), path.join(dest, "merun-check.mjs"));
  const file = path.join(dest, "settings.json");
  const settings = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const hook = JSON.parse(fs.readFileSync(path.join(src, "settings.json"), "utf8")).hooks.SessionStart[0];
  settings.hooks ??= {};
  settings.hooks.SessionStart ??= [];
  if (!JSON.stringify(settings.hooks.SessionStart).includes("merun-check.mjs")) settings.hooks.SessionStart.push(hook);
  fs.writeFileSync(file, JSON.stringify(settings, null, 2) + "\n");
}

function gitRoot(dir) {
  try { return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; }
}

function defaultBranch(repo) {
  try { return execFileSync("git", ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"], { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().replace(/^origin\//, ""); } catch {}
  try { return execFileSync("git", ["branch", "--show-current"], { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || "main"; } catch { return "main"; }
}

export function installReleaseWorkflow(projectDir, profile) {
  const source = path.join(profile.dir, "workflows", "release.yml");
  if (!fs.existsSync(source)) return null;
  const root = path.resolve(projectDir);
  const repo = gitRoot(root) ?? root;
  const rel = path.relative(repo, root);
  const slug = rel ? rel.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() : "";
  const file = path.join(repo, ".github", "workflows", `merun-release${slug ? `-${slug}` : ""}.yml`);
  const vars = { projectDir: rel || ".", changelogPath: rel ? `${rel}/CHANGELOG.md` : "CHANGELOG.md", tagPrefix: rel ? `${rel}@v` : "v", defaultBranch: defaultBranch(repo) };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, fill(fs.readFileSync(source, "utf8"), vars));
  return path.relative(repo, file);
}

export function adopt({ profile: name, dir, site, lang, content, tunnelUrl, workersSubdomain }) {
  const profile = loadProfile(name);
  const pkg = path.join(dir, "package.json");
  if (!fs.existsSync(pkg)) throw new Error(`${dir} has no package.json`);
  const deps = (({ dependencies = {}, devDependencies = {} }) => ({ ...dependencies, ...devDependencies }))(JSON.parse(fs.readFileSync(pkg, "utf8")));
  const missing = (profile.adopt?.requires ?? []).filter((d) => !deps[d]);
  if (missing.length) throw new Error(`Not a ${profile.name} project: missing ${missing.join(", ")}`);
  writeMerunFiles(dir, profile, { site, lang, content, tunnelUrl, workersSubdomain: workersSubdomain ?? site?.match(/\.([^.]+)\.workers\.dev/)?.[1] ?? "example" });
  installPluginCheck(dir, profile);
  const workflow = installReleaseWorkflow(dir, profile);
  return { profile: profile.name, version: profile.version, dir: path.resolve(dir), workflow, needs: (profile.adopt?.devDependencies ?? []).filter((d) => !deps[d.replace(/@[^@]+$/, "")]) };
}

export function refreshStandards(projectDir) {
  const config = readConfig(projectDir);
  const profile = loadProfile(config.profile);
  const merun = path.join(projectDir, ".merun");
  fs.writeFileSync(path.join(merun, "profile.md"), standardsFor(profile));
  fs.writeFileSync(path.join(merun, "project.json"), JSON.stringify({ ...config, profileVersion: profile.version }, null, 2) + "\n");
  ensureImport(projectDir);
  return { from: config.profileVersion, to: profile.version };
}

export function writeMerunFiles(projectDir, profile, vars) {
  const merun = path.join(projectDir, ".merun");
  fs.mkdirSync(merun, { recursive: true });
  const previous = readConfig(projectDir);
  const config = {
    ...previous,
    profile: profile.name,
    profileVersion: profile.version,
    ...(vars.site && { productionUrl: vars.site.replace(/\/?$/, "/") }),
    ...(vars.content && { content: vars.content }),
    ...(vars.tunnelUrl && { tunnel: { url: vars.tunnelUrl } }),
  };
  fs.writeFileSync(path.join(merun, "project.json"), JSON.stringify(config, null, 2) + "\n");
  fs.writeFileSync(path.join(merun, "profile.md"), standardsFor(profile));
  const envFile = path.join(merun, "environment.json");
  if (!fs.existsSync(envFile)) {
    const env = JSON.parse(environmentFor(profile, vars));
    if (vars.tunnelUrl) {
      env.allowedHosts = [...new Set([...env.allowedHosts, new URL(vars.tunnelUrl).hostname])];
      env.env = { ...env.env, TUNNEL_AGENT_TOKEN: null };
    }
    fs.writeFileSync(envFile, JSON.stringify(env, null, 2) + "\n");
  }
  ensureImport(projectDir);
}

export function init({ profile: name, dir, name: siteName, site, lang = "en", workersSubdomain }) {
  if (!dir || !siteName) throw new Error("dir and name are required");
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(siteName)) throw new Error(`Invalid name "${siteName}": use lowercase letters, digits and dashes`);
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error(`${dir} is not empty`);
  const profile = loadProfile(name);
  const vars = { name: siteName, lang, site: site ?? `https://${siteName}.${workersSubdomain ?? "example"}.workers.dev`, workersSubdomain: workersSubdomain ?? "example" };
  const template = path.join(profile.dir, "template");
  fs.cpSync(template, dir, { recursive: true, filter: (src) => !/(^|[\\/])(node_modules|dist|\.astro)([\\/]|$)/.test(path.relative(template, src)) });
  for (const [from, to] of Object.entries(profile.renames ?? {})) {
    if (fs.existsSync(path.join(dir, from))) fs.renameSync(path.join(dir, from), path.join(dir, to));
  }
  for (const [file, replacements] of Object.entries(profile.placeholders ?? {})) {
    const target = path.join(dir, file);
    let text = fs.readFileSync(target, "utf8");
    for (const [from, to] of Object.entries(replacements)) {
      if (!text.includes(from)) throw new Error(`${file}: placeholder not found: ${from}`);
      text = text.replaceAll(from, fill(to, vars));
    }
    fs.writeFileSync(target, text);
  }
  writeMerunFiles(dir, profile, vars);
  const workflow = installReleaseWorkflow(dir, profile);
  return { profile: profile.name, version: profile.version, dir: path.resolve(dir), workflow };
}
