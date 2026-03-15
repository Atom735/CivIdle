/**
 * Сборка SEA для Node 20.x (без флага --build-sea, добавленного в 25.5).
 * Использует генерацию blob + postject.
 */
import { copyFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const blobPath = join(root, "sea-prep.blob");
const outputExe = join(root, "aci.exe");
const seaConfigLegacy = {
  main: join(root, "dist-injector", "aci.sea.cjs"),
  output: blobPath,
  mainFormat: "commonjs",
};

writeFileSync(join(root, "sea-config-legacy.json"), JSON.stringify(seaConfigLegacy, null, 2));

try {
  execSync("node --experimental-sea-config sea-config-legacy.json", {
    cwd: root,
    stdio: "inherit",
  });
} catch {
  console.error("Убедитесь, что выполнены pnpm run build:node и pnpm run bundle:sea, Node >= 20.");
  process.exit(1);
}

const nodeBinary = process.execPath;
copyFileSync(nodeBinary, outputExe);

try {
  execSync(
    `npx postject "${outputExe}" NODE_SEA_BLOB "${blobPath}" --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2`,
    { cwd: root, stdio: "inherit", shell: true }
  );
} catch {
  console.error("Установите postject: pnpm add -D postject");
  process.exit(1);
}

console.log("Готово: aci.exe");
