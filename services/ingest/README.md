# Ingestion

Use the source module in `packages/ai/ingest/index.ts` from a server worker.
Construct one Ingestion with an Embedder, a VectorStore and an optional
URL-to-plain-text reader. The reader owns network policy, including destination
allowlisting, redirect checks, size limits and HTML extraction. Without it URL
ingestion fails closed. Markdown retains its original markup.

Pass the authenticated learner ID to ingest and generate. Each ingestion creates
fresh IDs. Generation returns up to five nearest excerpts by default. A custom
selector receives the question and retrieved chunks and can choose exact quotes.
Treat citations as structured data and render excerpts as untrusted text.

MemoryStore takes the embedding dimension. A PostgreSQL adapter should insert
all chunks in one transaction, use a fixed vector dimension and cosine distance,
and scope both lookup and ranking to learner_id under RLS. Use the same model
for indexing and querying. Tests run with a fake embedder and no network.
