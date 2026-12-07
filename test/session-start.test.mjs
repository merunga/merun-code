import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { context, findProjects } from "../plugin/hooks/session-start.mjs";

function repo(layout) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "merun-"));
  for (const [file, content] of Object.entries(layout)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
  }
  return root;
}

const project = JSON.stringify({ profile: "static-astro", profileVersion: "0.1.0" });

test("no project, no context", () => {
  assert.equal(context(repo({ "README.md": "" })), "");
});

test("project at the repository root", () => {
  const root = repo({ ".merun/project.json": project });
  assert.match(context(root), /- `\.` \(profile static-astro@0\.1\.0\)/);
  assert.match(context(root), /language the person writes in/);
});

test("projects in monorepo subfolders, skipping dependencies", () => {
  const root = repo({
    "apps/site/.merun/project.json": project,
    "sites/blog/.merun/project.json": project,
    "node_modules/pkg/.merun/project.json": project,
  });
  assert.deepEqual(findProjects(root).map((d) => path.relative(root, d)).sort(), ["apps/site", "sites/blog"]);
});

test("a .merun folder without project.json is not a project", () => {
  assert.equal(context(repo({ ".merun/notes.md": "" })), "");
});
