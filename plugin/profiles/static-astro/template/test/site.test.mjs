import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
execFileSync(process.execPath, [path.join(root, "node_modules/astro/bin/astro.mjs"), "build", "--silent"], { cwd: root, stdio: "inherit" });

const htmlFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
  const p = path.join(dir, d.name);
  return d.isDirectory() ? htmlFiles(p) : d.name.endsWith(".html") ? [p] : [];
});
const pages = htmlFiles(dist).map((file) => ({ name: path.relative(dist, file), html: fs.readFileSync(file, "utf8") }));
const base = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
const localRefs = (html) => [
  ...[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]),
  ...[...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(", ").map((c) => c.split(" ")[0])),
].filter((ref) => !/^(https?:|mailto:|tel:|#|data:)/.test(ref));

test("every content page is built", () => {
  for (const file of fs.readdirSync(path.join(root, "content/pages")).filter((f) => f.endsWith(".md"))) {
    const slug = file.replace(/\.md$/, "");
    assert.ok(fs.existsSync(path.join(dist, slug === "index" ? "" : slug, "index.html")), slug);
  }
});

test("every local link and image exists", () => {
  const missing = [];
  for (const { name, html } of pages) {
    for (const ref of localRefs(html)) {
      const rel = decodeURIComponent(ref.split(/[?#]/)[0]).slice(base.length);
      const target = path.join(dist, rel, ref.endsWith("/") ? "index.html" : "");
      if (!ref.startsWith(base) || !fs.existsSync(target)) missing.push(`${name} → ${ref}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("no unresolved values in the HTML", () => {
  for (const { name, html } of pages) assert.doesNotMatch(html, /undefined|\[object Object\]|NaN/, name);
});
