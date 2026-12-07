import { parseArgs } from "node:util";
import { finish } from "./profiles.mjs";

const { values } = parseArgs({ options: { profile: { type: "string", default: "static-astro" }, dir: { type: "string", default: "." }, name: { type: "string" }, site: { type: "string" }, lang: { type: "string", default: "en" }, "workers-subdomain": { type: "string" } } });
try {
  console.log(JSON.stringify(finish({ ...values, workersSubdomain: values["workers-subdomain"] }), null, 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
