import { describe, expect, it, vi } from "vitest";

import { syncRegistry } from "./sync-shadcn-registry.mjs";

function registry(version) {
  return JSON.stringify({
    items: [
      { name: "command-radix", dependencies: [`@cmdi/radix@^${version}`, "lucide-react"] },
      { name: "command-base-ui", dependencies: [`@cmdi/base-ui@^${version}`, "lucide-react"] },
    ],
  });
}

function publishedPackage(url) {
  const [, scope, directory, version] = new URL(url).pathname.split("/");
  return Response.json({ name: `${scope}/${directory}`, version });
}

describe("shadcn registry updates", () => {
  it("checks all three npm packages before bumping both adapters to a new 0.x minor", async () => {
    const fetchPackage = vi.fn(publishedPackage);

    const result = await syncRegistry(registry("0.1.0"), "0.2.0", fetchPackage);

    expect(result).toBe(registry("0.2.0"));
    expect(fetchPackage.mock.calls.map(([url]) => url)).toEqual([
      "https://registry.npmjs.org/@cmdi/core/0.2.0",
      "https://registry.npmjs.org/@cmdi/radix/0.2.0",
      "https://registry.npmjs.org/@cmdi/base-ui/0.2.0",
    ]);
  });

  it.each([
    ["0.2.0", "0.2.0"],
    ["0.2.0", "0.2.1"],
    ["0.2.0", "0.1.9"],
    ["1.0.0", "1.1.0"],
  ])("leaves ^%s alone for %s without contacting npm", async (current, next) => {
    const fetchPackage = vi.fn();
    const source = registry(current);

    const result = await syncRegistry(source, next, fetchPackage);

    expect(result).toBe(source);
    expect(fetchPackage).not.toHaveBeenCalled();
  });

  it("requires a new range even for a patch under 0.0.x", async () => {
    const result = await syncRegistry(registry("0.0.1"), "0.0.2", publishedPackage);

    expect(result).toBe(registry("0.0.2"));
  });

  it("refuses a partial release if one adapter is missing", async () => {
    const missing = new Response(null, { status: 404 });
    const fetchPackage = (url) => (url.includes("base-ui") ? missing : publishedPackage(url));

    await expect(syncRegistry(registry("0.1.0"), "0.2.0", fetchPackage)).rejects.toThrow(
      "@cmdi/base-ui@0.2.0 on npm: HTTP 404",
    );
  });

  it("rejects npm metadata for a different version", async () => {
    const fetchPackage = vi.fn(() => Response.json({ name: "@cmdi/core", version: "0.1.1" }));

    await expect(syncRegistry(registry("0.1.0"), "0.2.0", fetchPackage)).rejects.toThrow(
      "Unexpected npm metadata",
    );
  });
});
