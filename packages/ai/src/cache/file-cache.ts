import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Cache<T> {
  get(key: string): Promise<T | null>;
  set(key: string, value: T): Promise<void>;
}

/** Caches JSON-serializable values as files under `dir`, keyed by a sha256 of the key. */
export class FileCache<T> implements Cache<T> {
  constructor(private readonly dir: string) {}

  private filePath(key: string): string {
    const hash = createHash("sha256").update(key).digest("hex");
    return path.join(this.dir, `${hash}.json`);
  }

  async get(key: string): Promise<T | null> {
    try {
      const raw = await readFile(this.filePath(key), "utf-8");
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async set(key: string, value: T): Promise<void> {
    await mkdir(this.dir, { recursive: true });
    await writeFile(this.filePath(key), JSON.stringify(value), "utf-8");
  }
}
