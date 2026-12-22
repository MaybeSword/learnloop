import type { FetchLike, RetrievalProvider, RetrievalResult } from "./types.js";

export interface WikipediaRetrievalOptions {
  /** Defaults to the public Wikipedia REST API. */
  baseUrl?: string;
  fetchFn?: FetchLike;
}

/**
 * Retrieves a page summary from Wikipedia's REST API
 * (`/api/rest_v1/page/summary/{title}`). The network call is always made
 * through the injected `fetchFn`, so tests supply a mock and never hit the
 * network.
 */
export class WikipediaRetrievalProvider implements RetrievalProvider {
  readonly name = "wikipedia";
  private readonly baseUrl: string;
  private readonly fetchFn: FetchLike;

  constructor(options: WikipediaRetrievalOptions = {}) {
    this.baseUrl = options.baseUrl ?? "https://en.wikipedia.org/api/rest_v1/page/summary";
    this.fetchFn = options.fetchFn ?? fetch;
  }

  async fetchSummary(query: string): Promise<RetrievalResult | null> {
    const url = `${this.baseUrl}/${encodeURIComponent(query.replace(/ /g, "_"))}`;
    const res = await this.fetchFn(url);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      title?: string;
      extract?: string;
      content_urls?: { desktop?: { page?: string } };
    };
    if (!json.extract) return null;
    return {
      sourceId: `wikipedia:${query}`,
      title: json.title ?? query,
      url: json.content_urls?.desktop?.page ?? url,
      text: json.extract,
    };
  }
}
