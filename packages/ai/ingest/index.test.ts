import { it, expect, vi } from "vitest";
import { Ingestion, MemoryStore, OllamaEmbedder } from "./index";

function fixture() {
  const store = new MemoryStore(2);
  const pipeline = new Ingestion(
    { embed: async (text) => (text.includes("water") ? [1, 0] : [0, 1]) },
    store,
    async (url) => "water from " + url.host,
  );
  return { pipeline, store };
}
it("resolves every passage against the learner's stored source in cosine order", async () => {
  const { pipeline, store } = fixture();
  await pipeline.ingest("a", {
    kind: "markdown",
    name: "notes",
    text: "# Heading\n\n" + "x".repeat(1500),
  });
  await pipeline.ingest("a", { kind: "url", url: "https://example.org" });
  await pipeline.ingest("b", { kind: "text", name: "private", text: "water" });
  const answer = await pipeline.generate("a", "water");
  expect(answer).toHaveLength(4);
  expect(answer[0]?.text).toBe("water from example.org");
  for (const { citation, text } of answer) {
    expect(await store.get("a", citation.chunkId)).toMatchObject({
      text,
      source: citation.source,
      ordinal: citation.ordinal,
    });
    expect(await store.get("b", citation.chunkId)).toBeUndefined();
  }
  expect(await pipeline.generate("c", "water")).toEqual([]);
});
it("rejects invented IDs, foreign IDs, fabricated quotes and stale hits", async () => {
  const { pipeline, store } = fixture();
  const input = { kind: "text", name: "note", text: "water" } as const;
  const [own] = await pipeline.ingest("a", input);
  const [other] = await pipeline.ingest("b", input);
  for (const [id, quote] of [
    ["fake", "water"],
    [other!.id, "water"],
    [own!.id, "oil"],
  ] as const) {
    await expect(pipeline.generate("a", "water", async () => [{ id, quote }])).rejects.toThrow(
      "Unverified citation",
    );
  }
  vi.spyOn(store, "get").mockResolvedValue(undefined);
  await expect(pipeline.generate("a", "water")).rejects.toThrow("Unverified citation");
});
it("mocks Ollama and checks the retrieval prefix", async () => {
  const request = vi.fn(async (_url: unknown, _init?: unknown) =>
    Response.json({ embeddings: [[1, 2]] }),
  );
  expect(await new OllamaEmbedder(request).embed("water", "query")).toEqual([1, 2]);
  expect(request).toHaveBeenCalledWith(
    "http://localhost:11434/api/embed",
    expect.objectContaining({
      body: JSON.stringify({
        model: "nomic-embed-text",
        input: "search_query: water",
        truncate: false,
      }),
    }),
  );
});
it("fails closed on invalid sources and dimensions", async () => {
  const { pipeline, store } = fixture();
  await expect(pipeline.ingest("a", { kind: "url", url: "file:///tmp/example" })).rejects.toThrow(
    "Unsupported",
  );
  await expect(store.search("a", [1], 1)).rejects.toThrow("dimension");
});
