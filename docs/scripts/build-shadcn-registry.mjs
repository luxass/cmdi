import { mkdir, readFile, rm, writeFile } from "node:fs/promises";

const registrySource = new URL("../registry.json", import.meta.url);
const registryOutput = new URL("../public/r/", import.meta.url);
const registryItemSchema = "https://ui.shadcn.com/schema/registry-item.json";

async function writeRegistryJson(filename, payload) {
  await writeFile(new URL(filename, registryOutput), `${JSON.stringify(payload, null, 2)}\n`);
}

const registry = JSON.parse(await readFile(registrySource, "utf8"));
const registryItems = await Promise.all(
  registry.items.map(async (item) => ({
    $schema: registryItemSchema,
    ...item,
    files: await Promise.all(
      item.files.map(async (file) => ({
        ...file,
        content: await readFile(new URL(file.path, registrySource), "utf8"),
      })),
    ),
  })),
);

// This directory holds only generated files. Remove old items if their names change.
await rm(registryOutput, { recursive: true, force: true });
await mkdir(registryOutput, { recursive: true });
await Promise.all([
  writeRegistryJson("registry.json", registry),
  ...registryItems.map((item) => writeRegistryJson(`${item.name}.json`, item)),
]);
