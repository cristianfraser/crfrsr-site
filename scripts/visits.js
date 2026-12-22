// npm run visits: who visited crfrsr.io and what they clicked, from the live database.
// Needs `npx wrangler login` once. `npm run visits -- --local` reads the local trial's database.
import { execFileSync } from "node:child_process";
import { REPORT } from "../tracker/report.js";

const where = process.argv.includes("--local") ? "--local" : "--remote";
const sql = REPORT.map((t) => t.sql).join(";\n");
const out = execFileSync(
  "npx",
  ["--no-install", "wrangler", "d1", "execute", "crfrsr-site-visits", where, "--json", "--command", sql],
  { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 * 1024 * 1024 }
);
JSON.parse(out).forEach(({ results }, i) => {
  console.log(`\n${REPORT[i].title}`);
  if (results.length) console.table(results);
  else console.log("  (nothing yet)");
});
