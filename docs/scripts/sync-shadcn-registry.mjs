import { readFile, writeFile } from "node:fs/promises";

const packages = ["core", "radix", "base-ui"];
const registryFile = new URL("../registry.json", import.meta.url);

function parseVersion(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version))
    throw new Error(`Expected a stable version, got ${version}`);
  return version.split(".").map(Number);
}

// Keep the lowest compatible version. In particular, ^0.2.0 already includes 0.2.1.
function needsUpdate(current, next) {
  const [major, minor, patch] = parseVersion(current);
  const [nextMajor, nextMinor, nextPatch] = parseVersion(next);
  if (major !== nextMajor) return nextMajor > major;
  if (minor !== nextMinor) return major === 0 && nextMinor > minor;
  return major === 0 && minor === 0 && nextPatch > patch;
}

export async function syncRegistry(source, version, fetchPackage = fetch) {
  parseVersion(version);
  const registry = JSON.parse(source);
  let updated = source;
  for (const adapter of ["radix", "base-ui"]) {
    const item = registry.items.find((item) => item.name === `command-${adapter}`);
    const prefix = `@cmdi/${adapter}@^`;
    const dependency = item?.dependencies.find((entry) => entry.startsWith(prefix));
    if (!dependency) throw new Error(`Missing ${prefix} dependency in command-${adapter}`);
    if (needsUpdate(dependency.slice(prefix.length), version)) {
      updated = updated.replace(`"${dependency}"`, `"${prefix}${version}"`);
    }
  }
  if (updated === source) return source;

  // The three packages release together. Never point either adapter at a partial release.
  await Promise.all(
    packages.map(async (directory) => {
      const name = `@cmdi/${directory}`;
      const response = await fetchPackage(`https://registry.npmjs.org/${name}/${version}`, {
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok)
        throw new Error(`Cannot verify ${name}@${version} on npm: HTTP ${response.status}`);
      const metadata = await response.json();
      if (metadata.name !== name || metadata.version !== version) {
        throw new Error(`Unexpected npm metadata for ${name}@${version}`);
      }
    }),
  );
  return updated;
}

if (import.meta.main) {
  const manifest = new URL("../../packages/core/package.json", import.meta.url);
  const { version } = JSON.parse(await readFile(manifest, "utf8"));
  const source = await readFile(registryFile, "utf8");
  const updated = await syncRegistry(source, version);
  if (updated !== source) {
    await writeFile(registryFile, updated);
    console.log(`version=${version}`);
  }
}
