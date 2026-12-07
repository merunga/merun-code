import { defineMdastPlugin } from "satteri";
import { embedHtml, embedUrl } from "./embeds.js";

const external = (url) => /^https?:/.test(url);

export const embeds = defineMdastPlugin({
  name: "flexible-embeds",
  paragraph(node, ctx) {
    const [link, ...rest] = node.children;
    if (rest.length || link?.type !== "link") return;
    const text = link.children.map((c) => c.value ?? "").join("");
    if (text === link.url && embedUrl(link.url)) ctx.replaceNode(node, { type: "html", value: embedHtml(link.url) });
  },
  link(node, ctx) {
    if (external(node.url)) ctx.setProperty(node, "data", { hProperties: { target: "_blank", rel: "noopener" } });
  },
});
