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
  it("returns all items for empty search", () => {
    const items = new Map([
      ["1", { value: "apple" }],
      ["2", { value: "banana" }],
    ]);
    const result = fuzzySearch(items, "");
    expect(result).toHaveLength(2);
    expect(result).toContain("1");
    expect(result).toContain("2");
  });

  it("filters items by search", () => {
    const items = new Map([
      ["1", { value: "apple" }],
      ["2", { value: "banana" }],
      ["3", { value: "cherry" }],
    ]);
    const result = fuzzySearch(items, "app");
    expect(result).toContain("1");
    expect(result).not.toContain("2");
    expect(result).not.toContain("3");
  });

  it("sorts by relevance", () => {
    const items = new Map([
      ["1", { value: "application" }],
      ["2", { value: "apple" }],
    ]);
    const result = fuzzySearch(items, "apple");
    expect(result[0]).toBe("2"); // exact match first
  });

  it("searches keywords when provided", () => {
    const items = new Map([
      ["1", { value: "copy", keywords: ["duplicate", "clipboard"] }],
      ["2", { value: "paste", keywords: ["insert"] }],
    ]);
    const result = fuzzySearch(items, "clipboard");
    expect(result).toContain("1");
    expect(result).not.toContain("2");
  });
});
