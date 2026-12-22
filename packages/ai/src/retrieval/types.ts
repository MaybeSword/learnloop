/** One retrieved, groundable chunk of text with where it came from. */
export interface RetrievalResult {
  sourceId: string;
  title: string;
  url: string;
  text: string;
}

/**
 * Looks up grounding text for a topic from an external source. Implementations
 * must take their `fetch` function as an injectable dependency so tests never
 * make a real network call.
 */
export interface RetrievalProvider {
  readonly name: string;
  fetchSummary(query: string): Promise<RetrievalResult | null>;
}

export type FetchLike = typeof fetch;
