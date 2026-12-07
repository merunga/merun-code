import fs from "node:fs";
import path from "node:path";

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

export function writeMerunFiles(projectDir, profile, vars) {
  const merun = path.join(projectDir, ".merun");
  fs.mkdirSync(merun, { recursive: true });
  const config = { profile: profile.name, profileVersion: profile.version, ...(vars.site && { productionUrl: vars.site.replace(/\/?$/, "/") }) };
  fs.writeFileSync(path.join(merun, "project.json"), JSON.stringify(config, null, 2) + "\n");
  fs.writeFileSync(path.join(merun, "profile.md"), standardsFor(profile));
  fs.writeFileSync(path.join(merun, "environment.json"), environmentFor(profile, vars));
  ensureImport(projectDir);
}

export function init({ profile: name, dir, name: siteName, site, lang = "en", workersSubdomain }) {
  if (!dir || !siteName) throw new Error("dir and name are required");
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(siteName)) throw new Error(`Invalid name "${siteName}": use lowercase letters, digits and dashes`);
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error(`${dir} is not empty`);
  const profile = loadProfile(name);
  const vars = { name: siteName, lang, site: site ?? `https://${siteName}.${workersSubdomain ?? "example"}.workers.dev`, workersSubdomain: workersSubdomain ?? "example" };
  fs.cpSync(path.join(profile.dir, "template"), dir, { recursive: true, filter: (src) => !/[\\/](node_modules|dist|\.astro)([\\/]|$)/.test(src) });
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
  return { profile: profile.name, version: profile.version, dir: path.resolve(dir) };
}
