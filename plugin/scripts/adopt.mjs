import { parseArgs } from "node:util";
import { adopt } from "./profiles.mjs";

const { values } = parseArgs({
  options: {
    profile: { type: "string", default: "static-astro" },
    dir: { type: "string", default: "." },
    site: { type: "string" },
    lang: { type: "string" },
    content: { type: "string", multiple: true },
    sources: { type: "string" },
    "tunnel-url": { type: "string" },
    "workers-subdomain": { type: "string" },
  },
});

try {
  console.log(JSON.stringify(adopt({ ...values, tunnelUrl: values["tunnel-url"], workersSubdomain: values["workers-subdomain"] }), null, 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
