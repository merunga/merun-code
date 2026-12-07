import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { parseArgs } from "node:util";
import { describe } from "./project.mjs";

const SOURCE = path.resolve(import.meta.dirname, "../tunnel");
const CA = "/root/.ccr/ca-bundle.crt";

function installAgent(data) {
  const lock = fs.readFileSync(path.join(SOURCE, "package-lock.json"));
  const hash = crypto.createHash("sha256").update(lock).update(fs.readFileSync(path.join(SOURCE, "agent.mjs"))).update(fs.readFileSync(path.join(SOURCE, "shared.mjs"))).digest("hex").slice(0, 12);
  const dir = path.join(data, "tunnel", `agent-${hash}`);
  if (!fs.existsSync(path.join(dir, "node_modules"))) {
    fs.mkdirSync(dir, { recursive: true });
    for (const f of ["agent.mjs", "shared.mjs", "package.json", "package-lock.json"]) fs.copyFileSync(path.join(SOURCE, f), path.join(dir, f));
    execFileSync("npm", ["ci", "--silent", "--no-audit", "--no-fund"], { cwd: dir, stdio: "ignore", env: env() });
  }
  return dir;
}

function env() {
  const e = { ...process.env };
  if (!e.NODE_EXTRA_CA_CERTS && fs.existsSync(CA)) e.NODE_EXTRA_CA_CERTS = CA;
  return e;
}

const stateDir = (data, port) => path.join(data, "tunnel", "state", String(port));

function running(state) {
  try {
    const pid = Number(fs.readFileSync(path.join(state, "agent.pid"), "utf8"));
    process.kill(pid, 0);
    const args = fs.existsSync(`/proc/${pid}/cmdline`) ? fs.readFileSync(`/proc/${pid}/cmdline`, "utf8") : "agent.mjs";
    return args.includes("agent.mjs") ? pid : null;
  } catch {
    return null;
  }
}

function logTail(state) {
  try { return fs.readFileSync(path.join(state, "agent.log"), "utf8").trim().split("\n").slice(-5).join("\n"); } catch { return ""; }
}

function diagnose(log) {
  if (/426/.test(log)) return "websocket-blocked";
  if (/401/.test(log)) return "token-rejected";
  if (/403|ECONNREFUSED|ENOTFOUND|EAI_AGAIN/.test(log)) return "relay-unreachable";
  return "not-connected";
}

export async function start({ data, port, url, waitMs = 30000 }) {
  if (!url) return { status: "missing-url" };
  if (!process.env.TUNNEL_AGENT_TOKEN) return { status: "missing-token" };
  const state = stateDir(data, port);
  fs.mkdirSync(state, { recursive: true, mode: 0o700 });
  if (running(state)) return { status: "running", url };
  const dir = installAgent(data);
  const log = fs.openSync(path.join(state, "agent.log"), "w");
  const child = spawn(process.execPath, [path.join(dir, "agent.mjs"), "--url", url, "--port", String(port)], { detached: true, stdio: ["ignore", log, log], env: env() });
  fs.writeFileSync(path.join(state, "agent.pid"), String(child.pid));
  child.unref();
  for (let waited = 0; waited < waitMs; waited += 500) {
    await new Promise((r) => setTimeout(r, 500));
    if (/Tunnel connected/.test(logTail(state))) return { status: "connected", url };
    if (!running(state)) break;
  }
  const tail = logTail(state);
  stop({ data, port });
  return { status: diagnose(tail), url, log: tail };
}

export function status({ data, port, url }) {
  const state = stateDir(data, port);
  return running(state) ? { status: "running", url } : { status: "stopped", log: logTail(state) };
}

export function stop({ data, port }) {
  const state = stateDir(data, port);
  const pid = running(state);
  if (pid) process.kill(pid);
  fs.rmSync(path.join(state, "agent.pid"), { force: true });
  return { status: pid ? "stopped" : "not-running" };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { project: { type: "string" }, data: { type: "string" }, port: { type: "string" }, url: { type: "string" } } });
  const action = { start, status, stop }[positionals[0]];
  try {
    if (!action || !values.data) throw new Error("Usage: tunnel.mjs start|status|stop --data <dir> [--project <dir>] [--port <n>] [--url <relay>]");
    const project = describe(values.project);
    const port = Number(values.port || process.env.PORT || project.port.default);
    const url = values.url || project.tunnel.url;
    console.log(JSON.stringify(await action({ data: values.data, port, url }), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
