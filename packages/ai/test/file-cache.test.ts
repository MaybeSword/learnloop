import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FileCache } from "../src/cache/file-cache.js";

describe("FileCache", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "learnloop-cache-"));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("returns null for a key that was never set", async () => {
    const cache = new FileCache<{ text: string }>(dir);
    expect(await cache.get("missing")).toBeNull();
  });

  it("round-trips a value through the file system", async () => {
    const cache = new FileCache<{ text: string }>(dir);
    await cache.set("wikipedia:fraction", { text: "A fraction is a part of a whole." });
    expect(await cache.get("wikipedia:fraction")).toEqual({ text: "A fraction is a part of a whole." });
  });

  it("keys independently, so different keys never collide", async () => {
    const cache = new FileCache<string>(dir);
    await cache.set("a", "alpha");
    await cache.set("b", "beta");
    expect(await cache.get("a")).toBe("alpha");
    expect(await cache.get("b")).toBe("beta");
  });
});
