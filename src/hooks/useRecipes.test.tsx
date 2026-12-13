import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useRecipes } from "./useRecipes";

const payload = { recipes: [{ id: 1, name: "Pasta", caloriesPerServing: 400, mealType: ["Dinner"] }] };
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe("useRecipes", () => {
  it("does not call the API for queries shorter than two characters", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useRecipes("a", 0, 0));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current).toMatchObject({ recipes: [], isLoading: false, hasSearched: false });
  });

  it("debounces typing into a single request and returns validated recipes", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok(payload));
    vi.stubGlobal("fetch", fetchMock);
    const { result, rerender } = renderHook(({ term }) => useRecipes(term, 0, 30), { initialProps: { term: "" } });
    rerender({ term: "pa" });
    rerender({ term: "pas" });
    rerender({ term: "past" });
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.recipes).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain("q=past");
    expect(result.current.hasSearched).toBe(true);
  });

  it("aborts the in-flight request when the query changes", async () => {
    const signals: AbortSignal[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init?: RequestInit) => {
        signals.push(init!.signal as AbortSignal);
        return new Promise(() => {});
      }),
    );
    const { rerender } = renderHook(({ term }) => useRecipes(term, 0, 0), { initialProps: { term: "chicken" } });
    await waitFor(() => expect(signals).toHaveLength(1));
    rerender({ term: "salad" });
    await waitFor(() => expect(signals).toHaveLength(2));
    expect(signals[0].aborted).toBe(true);
  });

  it("surfaces service errors and malformed responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503, json: async () => ({}) }));
    const { result } = renderHook(() => useRecipes("soup", 0, 0));
    await waitFor(() => expect(result.current.error).toContain("unavailable"));

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ recipes: [{ id: "bad" }] })));
    const second = renderHook(() => useRecipes("stew", 0, 0));
    await waitFor(() => expect(second.result.current.error).toContain("unexpected response"));
  });
});
