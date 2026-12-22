import { describe, expect, it, vi } from "vitest";
import { WikipediaRetrievalProvider } from "../src/retrieval/wikipedia.js";
import { OpenStaxRetrievalProvider } from "../src/retrieval/openstax.js";

function jsonResponse(body: unknown, ok = true): Response {
  return {
    ok,
    status: ok ? 200 : 404,
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

describe("WikipediaRetrievalProvider", () => {
  it("maps a summary response into a RetrievalResult, with no real network call", async () => {
    const fetchFn = vi.fn().mockResolvedValue(
      jsonResponse({
        title: "Fraction",
        extract: "A fraction represents a part of a whole.",
        content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Fraction" } },
      }),
    );
    const provider = new WikipediaRetrievalProvider({ fetchFn });
    const result = await provider.fetchSummary("Fraction");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      sourceId: "wikipedia:Fraction",
      title: "Fraction",
      url: "https://en.wikipedia.org/wiki/Fraction",
      text: "A fraction represents a part of a whole.",
    });
  });

  it("returns null when the page has no extract", async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({ title: "X" }));
    const provider = new WikipediaRetrievalProvider({ fetchFn });
    expect(await provider.fetchSummary("X")).toBeNull();
  });

  it("returns null on a non-ok response", async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({}, false));
    const provider = new WikipediaRetrievalProvider({ fetchFn });
    expect(await provider.fetchSummary("Missing")).toBeNull();
  });
});

describe("OpenStaxRetrievalProvider", () => {
  it("maps a search response into a RetrievalResult", async () => {
    const fetchFn = vi.fn().mockResolvedValue(
      jsonResponse({
        results: [{ id: "intro-fractions", title: "Fractions", url: "https://openstax.org/x", text: "..." }],
      }),
    );
    const provider = new OpenStaxRetrievalProvider({ fetchFn });
    const result = await provider.fetchSummary("fractions");
    expect(result?.sourceId).toBe("openstax:intro-fractions");
    expect(result?.text).toBe("...");
  });

  it("returns null when there are no results", async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({ results: [] }));
    const provider = new OpenStaxRetrievalProvider({ fetchFn });
    expect(await provider.fetchSummary("nothing")).toBeNull();
  });
});
