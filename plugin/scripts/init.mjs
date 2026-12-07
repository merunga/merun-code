import { parseArgs } from "node:util";
import { init } from "./profiles.mjs";

const { values } = parseArgs({
  options: {
    profile: { type: "string", default: "static-astro" },
    dir: { type: "string" },
    name: { type: "string" },
    site: { type: "string" },
    lang: { type: "string", default: "en" },
    "workers-subdomain": { type: "string" },
  },
});

try {
  const result = init({ ...values, workersSubdomain: values["workers-subdomain"] });
  console.log(JSON.stringify(result));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
