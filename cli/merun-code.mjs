#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const scripts = path.join(root, "plugin", "scripts");
const { version } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const dataDir = process.env.MERUN_DATA_DIR || path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share"), "merun-code");

const HELP = `merun-code ${version}

Usage: npx merun-code <command> [options]

Commands:
  doctor [--project <dir>] [--fix]       Check tools, project files and session access
  init --dir <dir> --name <name> [--lang <code>] [--workers-subdomain <sub>]
                                         Create a project from a profile (default static-astro)
  adopt [--dir <dir>] --site <url> [--content <folder/>]... [--lang <code>] [--tunnel-url <url>]
                                         Bring an existing site under merun-code
  finish [--dir <dir>] [--name <name>] [--lang <code>] [--workers-subdomain <sub>]
                                         Complete a site created with the Deploy to Cloudflare button
  rehome [--dir <dir>] --site <url> [--tunnel-url <url>]
                                         Point a project that changed owner to the new accounts
  tunnel start|status|stop [--project <dir>] [--port <n>] [--url <relay>]
                                         Private preview link for the project's dev server
  install-plugin                         Install the merun plugin in Claude Code
  version                                Print the version

Everything else happens by talking to Claude Code with the merun plugin.`;

const node = (script, args) => spawnSync(process.execPath, [path.join(scripts, script), ...args], { stdio: "inherit" }).status ?? 1;

const commands = {
  doctor: (args) => node("doctor.mjs", args),
  init: (args) => node("init.mjs", args),
  adopt: (args) => node("adopt.mjs", args),
  finish: (args) => node("finish.mjs", args),
  rehome: (args) => node("rehome.mjs", args),
  tunnel: (args) => node("tunnel.mjs", [...args, ...(args.includes("--data") ? [] : ["--data", dataDir])]),
  "install-plugin": () => {
    const claude = spawnSync("claude", ["plugin", "install", "merun", "--marketplace", "merunga/merun-code"], { stdio: "inherit" });
    if (claude.error) {
      console.error("Claude Code was not found. Install it from https://code.claude.com, then run: /plugin install merun --marketplace merunga/merun-code");
      console.error("For cloud sessions, add the plugin at https://claude.ai/customize/plugins");
      return 1;
    }
    return claude.status ?? 1;
  },
  version: () => (console.log(version), 0),
  help: () => (console.log(HELP), 0),
};

const [command = "help", ...args] = process.argv.slice(2);
const run = commands[command] ?? commands[{ "-h": "help", "--help": "help", "-v": "version", "--version": "version" }[command]];
if (!run) {
  console.error(`Unknown command: ${command}\n\n${HELP}`);
  process.exit(1);
}
process.exit(run(args));
