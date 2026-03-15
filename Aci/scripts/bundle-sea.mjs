/**
 * Собирает один CJS-бандл из скомпилированного injector'а (включая chrome-remote-interface)
 * для встраивания в SEA — без require() к node_modules в рантайме.
 */
import * as esbuild from "esbuild";
import path from "node:path";
import url from "node:url";
import fs from "node:fs";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const entry = path.join(root, "dist-injector", "index.js");
const outfile = path.join(root, "dist-injector", "aci.sea.cjs");
const injectedScript = fs.readFileSync(path.join(root, "dist-web", "index.js"), "utf8")
const entryContent = fs.readFileSync(entry, "utf8");
const injectedScriptRaw = "(() => { " + injectedScript + " })(); \"done\";";
const newEntryContent = entryContent.replace("let injectedScript = \"\";",
  `let injectedScript = ${JSON.stringify(injectedScriptRaw)};`,
);
fs.writeFileSync(entry, newEntryContent);

await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile,
  packages: "bundle",
});

console.log("Бандл для SEA:", outfile);
