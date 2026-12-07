export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function embedUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { return null; }
  const h = u.hostname.replace(/^www\.|^m\./, "");
  if (h === "youtube.com" && u.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${u.searchParams.get("v")}`;
  if (h === "youtube.com" && u.pathname.startsWith("/shorts/")) return `https://www.youtube-nocookie.com/embed/${u.pathname.split("/")[2]}`;
  if (h === "youtu.be") return `https://www.youtube-nocookie.com/embed${u.pathname}`;
  if (h === "vimeo.com" || h === "player.vimeo.com") {
    const video = u.pathname.match(/^\/(?:(?:manage\/videos|video)\/)?(\d+)(?:\/([a-f\d]+))?\/?$/i);
    if (video) {
      const hash = video[2] ?? u.searchParams.get("h");
      return `https://player.vimeo.com/video/${video[1]}${hash ? `?h=${encodeURIComponent(hash)}` : ""}`;
    }
  }
  if (h === "open.spotify.com") return `https://open.spotify.com/embed${u.pathname}`;
  if (h === "scratch.mit.edu" && /^\/projects\/\d+/.test(u.pathname)) return `https://scratch.mit.edu/projects/${u.pathname.split("/")[2]}/embed`;
  return null;
}

export function embedHtml(raw) {
  const src = embedUrl(raw);
  if (!src) return `<p><a href="${esc(raw)}" target="_blank" rel="noopener">${esc(raw)}</a></p>`;
  const aspect = src.startsWith("https://scratch.mit.edu/") ? " embed--scratch" : "";
  return `<div class="embed${aspect}"><iframe src="${esc(src)}" title="${esc(new URL(src).hostname)}" loading="lazy" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe></div>`;
}
