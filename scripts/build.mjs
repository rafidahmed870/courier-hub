import { build } from "esbuild";
import { rmSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function syncVersion() {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const pkgVersion = pkg.version;

  const versionFile = join(ROOT, "src", "version.ts");
  const current = readFileSync(versionFile, "utf8");
  const expected = `export const version = "${pkgVersion}";\n`;

  if (current !== expected) {
    writeFileSync(versionFile, expected, "utf8");
    console.log(`version.ts synced → ${pkgVersion}`);
  } else {
    console.log(`version.ts already at ${pkgVersion}`);
  }
}

function collectEntries(dir) {
  const entries = [];

  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, item.name);

    if (item.isDirectory()) {
      entries.push(...collectEntries(full));
    } else if (
      item.isFile() &&
      extname(item.name) === ".ts" &&
      !item.name.endsWith(".d.ts") &&
      !item.name.endsWith(".types.ts")
    ) {
      entries.push(full);
    }
  }

  return entries;
}

async function main() {
  syncVersion();

  rmSync(join(ROOT, "dist"), { recursive: true, force: true });

  const entryPoints = collectEntries(join(ROOT, "src"));

  const shared = {
    entryPoints,
    bundle: true,
    platform: "node",
    target: "es2020",
    sourcemap: true,
    outdir: join(ROOT, "dist"),
    outbase: join(ROOT, "src"),
  };

  await build({
    ...shared,
    format: "esm",
    outExtension: { ".js": ".js" },
  });

  await build({
    ...shared,
    format: "cjs",
    outExtension: { ".js": ".cjs" },
  });

  execSync("npx tsc -p tsconfig.build.json", { stdio: "inherit", cwd: ROOT });

  console.log("build complete");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
