// The CJS build needs .d.cts declarations next to it.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
for (const f of readdirSync("dist").filter((f) => f.endsWith(".d.ts"))) {
  const src = readFileSync(`dist/${f}`, "utf8").replace(/from "(\.\/[^"]+)\.js"/g, 'from "$1.cjs"');
  writeFileSync(`dist/${f.replace(/\.d\.ts$/, ".d.cts")}`, src);
}
