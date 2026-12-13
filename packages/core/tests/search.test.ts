import { describe, it, expect } from "vitest";

import { score, fuzzySearch } from "../src/search.js";

describe("score", () => {
  it("returns 1 for exact match", () => {
    expect(score("hello", "hello")).toBe(1);
  });

  it("returns 1 for empty search", () => {
    expect(score("hello", "")).toBe(1);
  });

  it("returns 0.9 for prefix match", () => {
    expect(score("hello", "hel")).toBe(0.9);
  });

  it("returns 0.7 for contains match", () => {
    expect(score("hello world", "world")).toBe(0.7);
  });

  it("returns > 0 for fuzzy match", () => {
    expect(score("hello", "hlo")).toBeGreaterThan(0);
  });

  it("returns 0 for no match", () => {
    expect(score("hello", "xyz")).toBe(0);
  });

  it("is case insensitive", () => {
    expect(score("HELLO", "hello")).toBe(1);
    expect(score("hello", "HELLO")).toBe(1);
  });
});

describe("fuzzySearch", () => {
  it("returns all items in their original order for an empty search", () => {
    const items = new Map([
      ["first", { value: "apple" }],
      ["second", { value: "banana" }],
    ]);

    const results = fuzzySearch(items, "");

    expect(results).toEqual(["first", "second"]);
  });

  it("excludes items that do not match the query", () => {
    const items = new Map([
      ["apple", { value: "apple" }],
      ["banana", { value: "banana" }],
      ["cherry", { value: "cherry" }],
    ]);

    const results = fuzzySearch(items, "app");

    expect(results).toEqual(["apple"]);
  });

  it("ranks an exact match ahead of a prefix match", () => {
    const items = new Map([
      ["prefix", { value: "apple pie" }],
      ["exact", { value: "apple" }],
    ]);

    const results = fuzzySearch(items, "apple");

    expect(results).toEqual(["exact", "prefix"]);
  });

  it("keeps the original order of ties across exact, prefix and fuzzy matches", () => {
    const items = new Map([
      ["one", { value: "A_b_c" }],
      ["two", { value: "abc def" }],
      ["three", { value: "other", keywords: [" ABC "] }],
      ["four", { value: "a-b-c" }],
    ]);
    expect(fuzzySearch(items, " ABc ")).toEqual(["three", "two", "one", "four"]);
    expect(score("  A_b_c ", "ABC")).toBe(0.4);
    expect(score("aba", "aaa")).toBe(0);
  });

  it("preserves raw custom filter inputs and arbitrary score ordering", () => {
    const items = new Map([
      ["a", { value: " A ", keywords: ["alias"] }],
      ["b", { value: "B" }],
      ["c", { value: "C" }],
    ]);
    const result = fuzzySearch(items, " X ", (value, query, keywords) => {
      expect(query).toBe(" X ");
      if (value === " A ") expect(keywords).toEqual(["alias"]);
      return value === "alias" ? 9 : value === "B" ? 10 : 1;
    });
    expect(result).toEqual(["b", "a", "c"]);
  });

  it("searches keywords when provided", () => {
    const items = new Map([
      ["copy", { value: "copy", keywords: ["duplicate", "clipboard"] }],
      ["paste", { value: "paste", keywords: ["insert"] }],
    ]);

    const results = fuzzySearch(items, "clipboard");

    expect(results).toEqual(["copy"]);
  });
});
