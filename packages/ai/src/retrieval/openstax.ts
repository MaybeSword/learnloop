import type { FetchLike, RetrievalProvider, RetrievalResult } from "./types.js";

export interface OpenStaxRetrievalOptions {
  /** Base URL of an OpenStax content search/lookup endpoint. */
  baseUrl?: string;
  fetchFn?: FetchLike;
}

/**
 * Retrieves open-licensed textbook text from an OpenStax content endpoint.
 * The exact OpenStax API shape is abstracted behind `baseUrl` + `fetchFn` so
 * it can point at a real deployment or, in tests, a mock that never touches
 * the network.
 */
export class OpenStaxRetrievalProvider implements RetrievalProvider {
  readonly name = "openstax";
  private readonly baseUrl: string;
  private readonly fetchFn: FetchLike;

  constructor(options: OpenStaxRetrievalOptions = {}) {
    this.baseUrl = options.baseUrl ?? "https://openstax.org/api/v2/search";
    this.fetchFn = options.fetchFn ?? fetch;
  }

  async fetchSummary(query: string): Promise<RetrievalResult | null> {
    const url = `${this.baseUrl}?q=${encodeURIComponent(query)}`;
    const res = await this.fetchFn(url);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      results?: Array<{ id?: string; title?: string; url?: string; text?: string }>;
    };
    const first = json.results?.[0];
    if (!first?.text) return null;
    return {
      sourceId: `openstax:${first.id ?? query}`,
      title: first.title ?? query,
      url: first.url ?? url,
      text: first.text,
    };
  }
}
