import { $ } from "bun";
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = import.meta.dir;
const out = join(root, "dist");
await rm(out, { recursive: true, force: true });
await $`tsc -p . --noEmit false --declaration --emitDeclarationOnly --outDir dist`.cwd(root);
// NodeNext resolves declaration imports with explicit JS extensions.
for (const file of await readdir(out, { recursive: true })) {
  if (!file.endsWith(".d.ts")) continue;
  const path = join(out, file);
  const dts = await readFile(path, "utf8");
  await writeFile(path, dts.replace(/(from |import\()"(\.\/[^"]+)"/g, '$1"$2.js"'));
}
const build = await Bun.build({
  entrypoints: [join(root, "src/index.ts")], outdir: out, target: "browser", external: ["zod"],
});
if (!build.success) throw new AggregateError(build.logs);
