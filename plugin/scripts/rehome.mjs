import { parseArgs } from "node:util";
import { rehome } from "./profiles.mjs";

const { values } = parseArgs({ options: { dir: { type: "string", default: "." }, site: { type: "string" }, lang: { type: "string" }, "tunnel-url": { type: "string" } } });
try {
  console.log(JSON.stringify(rehome({ ...values, tunnelUrl: values["tunnel-url"] }), null, 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
