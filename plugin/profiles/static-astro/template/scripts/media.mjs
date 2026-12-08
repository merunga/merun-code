import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parseArgs } from "node:util";
import sharp from "sharp";

const IMAGE = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff", ".gif"]);
const HEIC = new Set([".heic", ".heif"]);
const VIDEO = new Set([".mp4", ".mov", ".m4v", ".webm", ".avi", ".mkv"]);
const GB = 1024 ** 3;
export const LIMITS = { here: 2 * GB, computer: 10 * GB, videoBytes: 1 * GB };

const kindOf = (file) => {
  const ext = path.extname(file).toLowerCase();
  return HEIC.has(ext) ? "heic" : IMAGE.has(ext) ? "image" : VIDEO.has(ext) ? "video" : "other";
};

function* walk(dir, base = dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full, base);
    else yield { file: path.relative(base, full), bytes: fs.statSync(full).size, kind: kindOf(entry.name) };
  }
}

export function measure(source, limits = LIMITS) {
  const files = [...walk(source)];
  const totals = {};
  for (const { kind, bytes } of files) {
    totals[kind] ??= { count: 0, bytes: 0 };
    totals[kind].count++;
    totals[kind].bytes += bytes;
  }
  const bytes = files.reduce((n, f) => n + f.bytes, 0);
  const videoBytes = totals.video?.bytes ?? 0;
  const where = bytes > limits.computer || videoBytes > limits.videoBytes ? "computer" : bytes > limits.here ? "here-slow" : "here";
  return { source, files: files.length, bytes, totals, where, largest: files.sort((a, b) => b.bytes - a.bytes).slice(0, 5) };
}

const slug = (name) => name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "foto";

async function load(file) {
  if (kindOf(file) !== "heic") return sharp(file, { autoOrient: true });
  const { default: decode } = await import("heic-decode");
  const { width, height, data } = await decode({ buffer: fs.readFileSync(file) });
  return sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), { raw: { width, height, channels: 4 } });
}

export async function convert({ source, files, to, max, sequence, start = 1, quality = 82 }) {
  fs.mkdirSync(to, { recursive: true });
  const results = [];
  let n = start;
  for (const rel of files) {
    const input = path.join(source, rel);
    if (!["image", "heic"].includes(kindOf(rel))) { results.push({ file: rel, skipped: kindOf(rel) }); continue; }
    const hash = crypto.createHash("sha256").update(fs.readFileSync(input)).digest("hex").slice(0, 6);
    const name = sequence ? `${sequence}-${String(n++).padStart(2, "0")}.webp` : `${slug(path.basename(rel, path.extname(rel)))}-${hash}.webp`;
    let image = await load(input);
    if (max) image = image.resize(max, max, { fit: "inside", withoutEnlargement: true });
    const { width, height, size } = await image.webp({ quality }).toFile(path.join(to, name));
    results.push({ file: rel, output: path.join(to, name), width, height, bytes: size });
  }
  return results;
}

export async function verify(dir) {
  const problems = [];
  for (const { file, kind } of walk(dir)) {
    if (kind !== "image") continue;
    const meta = await sharp(path.join(dir, file)).metadata();
    if (meta.exif || meta.xmp || meta.iptc) problems.push(file);
  }
  return { checked: dir, problems };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { from: { type: "string" }, to: { type: "string" }, files: { type: "string" }, max: { type: "string" }, sequence: { type: "string" }, start: { type: "string" } } });
  const [action, target] = positionals;
  try {
    let result;
    if (action === "measure") result = measure(target ?? values.from);
    else if (action === "convert") {
      const list = values.files ? fs.readFileSync(values.files, "utf8").split("\n").map((l) => l.trim()).filter(Boolean) : positionals.slice(1);
      result = await convert({ source: values.from, files: list, to: values.to, max: values.max && Number(values.max), sequence: values.sequence, start: values.start ? Number(values.start) : 1 });
    } else if (action === "verify") result = await verify(target ?? values.to);
    else throw new Error("Usage: media.mjs measure <source> | convert --from <source> --to <folder> [--max <px>] [--sequence <prefix> [--start <n>]] (--files <list> | <file>...) | verify <folder>");
    console.log(JSON.stringify(result, null, 2));
    if (action === "verify" && result.problems.length) process.exit(2);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
