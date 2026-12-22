import { randomUUID } from "node:crypto";

export type Source =
  { kind: "text" | "markdown"; name: string; text: string } | { kind: "url"; url: string };

export interface Chunk {
  learnerId: string;
  id: string;
  source: string;
  ordinal: number;
  text: string;
}
export interface Embedder {
  embed(text: string, role: "document" | "query"): Promise<number[]>;
}
export class OllamaEmbedder implements Embedder {
  constructor(private readonly request: typeof fetch = fetch) {}
  async embed(text: string, role: "document" | "query") {
    const response = await this.request("http://localhost:11434/api/embed", {
      method: "POST",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "nomic-embed-text",
        input: "search_" + role + ": " + text,
        truncate: false,
      }),
    });
    if (!response.ok) throw new Error("Ollama embedding failed: " + response.status);
    const body = (await response.json()) as { embeddings?: number[][] };
    return validate(body.embeddings?.[0]);
  }
}

function validate(vector?: number[]) {
  if (!Array.isArray(vector) || !vector.every(Number.isFinite) || !vector.some((x) => x !== 0))
    throw new Error("Invalid embedding");
  return vector;
}

type Row = Chunk & { embedding: number[] };
export interface VectorStore {
  // Insert atomically. Search by learner_id, ORDER BY embedding <=> $query LIMIT $limit.
  insert(rows: Row[]): Promise<void>;
  search(learnerId: string, query: number[], limit: number): Promise<Chunk[]>;
  get(learnerId: string, id: string): Promise<Chunk | undefined>;
}

function unit(vector: number[], dimension: number) {
  if (validate(vector).length !== dimension) throw new Error("Embedding dimension mismatch");
  const length = Math.hypot(...vector);
  return vector.map((x) => x / length);
}

export class MemoryStore implements VectorStore {
  private rows = new Map<string, Row>();
  constructor(private readonly dimension: number) {}
  async insert(rows: Row[]) {
    const pending = new Map<string, Row>();
    for (const row of rows) {
      if (this.rows.has(row.id) || pending.has(row.id)) throw new Error("Duplicate chunk");
      pending.set(row.id, { ...row, embedding: unit(row.embedding, this.dimension) });
    }
    for (const [id, row] of pending) this.rows.set(id, row);
  }
  async get(learnerId: string, id: string) {
    const row = this.rows.get(id);
    if (!row || row.learnerId !== learnerId) return undefined;
    const { source, ordinal, text } = row;
    return { learnerId, id, source, ordinal, text };
  }
  async search(learnerId: string, query: number[], limit: number) {
    const q = unit(query, this.dimension);
    return [...this.rows.values()]
      .filter((row) => row.learnerId === learnerId)
      .map(({ embedding, ...chunk }) => ({
        chunk,
        score: embedding.reduce((sum, x, i) => sum + x * q[i]!, 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((item) => item.chunk);
  }
}

function split(text: string) {
  const chunks: string[] = [];
  let current = "";
  for (const paragraph of text.split(/\r?\n\s*\r?\n/)) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;
    if (current && current.length + trimmed.length + 2 > 1200) {
      chunks.push(current);
      current = "";
    }
    const chars = Array.from(trimmed);
    let start = 0;
    while (chars.length - start > 1200) {
      const space = chars.slice(start, start + 1201).lastIndexOf(" ");
      const end = start + (space > 600 ? space + 1 : 1200);
      chunks.push(chars.slice(start, end).join("").trim());
      start = end;
    }
    current = [current, chars.slice(start).join("").trim()].filter(Boolean).join("\n\n");
  }
  if (current) chunks.push(current);
  return chunks;
}

export class Ingestion {
  constructor(
    private readonly model: Embedder,
    private readonly store: VectorStore,
    private readonly readUrl?: (url: URL) => Promise<string>,
  ) {}
  async ingest(learnerId: string, input: Source) {
    let source: string, text: string;
    if (input.kind === "url") {
      const url = new URL(input.url);
      if (
        !this.readUrl ||
        !["http:", "https:"].includes(url.protocol) ||
        url.username ||
        url.password
      )
        throw new Error("Unsupported URL");
      source = url.href;
      text = await this.readUrl(url);
    } else {
      source = input.name;
      text = input.text;
    }
    const chunks = split(text).map((text, ordinal) => ({
      learnerId,
      source,
      text,
      ordinal,
      id: randomUUID(),
    }));
    if (!chunks.length) throw new Error("Empty source");
    const rows: Row[] = [];
    for (const chunk of chunks)
      rows.push({ ...chunk, embedding: validate(await this.model.embed(chunk.text, "document")) });
    await this.store.insert(rows);
    return chunks;
  }

  // Extractive generation. A model may select passages but cannot supply source metadata.
  async generate(
    learnerId: string,
    question: string,
    select: (
      question: string,
      context: Chunk[],
    ) => Promise<{ id: string; quote: string }[]> = async (_, chunks) =>
      chunks.map(({ id, text }) => ({ id, quote: text })),
  ) {
    const context = await this.store.search(
      learnerId,
      validate(await this.model.embed(question, "query")),
      5,
    );
    if (!context.length) return [];
    const allowed = new Set(context.filter((c) => c.learnerId === learnerId).map((c) => c.id));
    const passages = await select(question, context);
    return Promise.all(
      passages.map(async ({ id, quote }) => {
        const chunk = allowed.has(id) ? await this.store.get(learnerId, id) : undefined;
        if (
          !chunk ||
          chunk.id !== id ||
          chunk.learnerId !== learnerId ||
          typeof quote !== "string" ||
          !quote.trim() ||
          !chunk.text.includes(quote)
        )
          throw new Error("Unverified citation");
        return {
          text: quote,
          citation: { chunkId: id, source: chunk.source, ordinal: chunk.ordinal },
        };
      }),
    );
  }
}
