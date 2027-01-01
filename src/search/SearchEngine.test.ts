import { describe, expect, it } from "vitest";
import { DEFAULT_DATASET } from "@/data/dataset";
import { SearchEngine } from "@/search/SearchEngine";
import type { SearchItem } from "@/types/search";

const items: SearchItem[] = [
  { id: "java", title: "Java", description: "A JVM language for backend services.", category: "Language", keywords: ["jvm", "backend"], popularity: 92, preset: "programming" },
  { id: "javascript", title: "JavaScript", description: "A frontend language with an event loop.", category: "Language", keywords: ["frontend", "web"], popularity: 98, preset: "programming" },
  { id: "react", title: "React", description: "A component library for frontend interfaces.", category: "Framework", keywords: ["frontend", "components"], popularity: 97, preset: "programming" },
  { id: "trie", title: "Trie", description: "A prefix tree for autocomplete.", category: "Data Structure", keywords: ["prefix", "search"], popularity: 80, preset: "computer-science" },
];

describe("SearchEngine", () => {
  it("uses the trie for normalized prefix autocomplete and limits results", () => {
    const engine = new SearchEngine(items);
    const response = engine.autocomplete(" JAV ", 1);

    expect(response.stats.indexType).toBe("trie");
    expect(response.stats.candidates).toBe(2);
    expect(response.results).toHaveLength(1);
    expect(response.results[0].item.title).toBe("Java");
  });

  it("uses a title map for exact search", () => {
    const engine = new SearchEngine(items);
    const response = engine.search(" REACT ", "exact");

    expect(response.stats.indexType).toBe("hash-map");
    expect(response.results.map((entry) => entry.item.title)).toEqual(["React"]);
  });

  it("uses the inverted index for keyword search", () => {
    const engine = new SearchEngine(items);
    const response = engine.search("frontend", "keyword");

    expect(response.stats.indexType).toBe("inverted-index");
    expect(response.results.map((entry) => entry.item.id)).toEqual(expect.arrayContaining(["javascript", "react"]));
  });

  it("returns a stable no-results response for unmatched queries", () => {
    const engine = new SearchEngine(items);
    const response = engine.search("quantum zebra", "prefix");

    expect(response.results).toEqual([]);
    expect(response.stats.candidates).toBe(0);
  });

  it("reproduces the java example on the default dataset", () => {
    const engine = new SearchEngine(DEFAULT_DATASET);
    expect(engine.getStatistics().documents).toBe(375);
    for (const [mode, count, titles] of [
      ["prefix", 27, ["Java", "JavaScript", "Java Patterns"]],
      ["exact", 1, ["Java"]],
      ["keyword", 24, ["Java", "Java Patterns", "Java Fundamentals"]],
    ] as const) {
      const response = engine.search("java", mode);
      expect(response.stats.candidates).toBe(count);
      expect(response.results.slice(0, 3).map(entry => entry.item.title)).toEqual(titles);
    }
  });

  it("compares the same accepted records after inserts and duplicate IDs", () => {
    const engine = new SearchEngine([...items, items[0]]);
    engine.add({ ...items[0], id: "java-guide", title: "Jáva Guide" });
    engine.add({ ...items[1], title: "JavaScript again" });
    engine.add({ ...items[0], id: "blank", title: "  " });

    const result = engine.benchmark("  JAVÁ ");
    expect(result?.trieCandidates).toBe(3);
    expect(result?.preparedCandidates).toBe(3);
    expect(result?.linearCandidates).toBe(3);
    expect(engine.getStatistics().documents).toBe(5);
  });

  it("counts distinct IDs with the same normalized title in all three paths", () => {
    const engine = new SearchEngine([items[0], { ...items[0], id: "second", title: "JAVA" }]);
    const result = engine.benchmark("java");
    expect(result?.trieCandidates).toBe(2);
    expect(result?.preparedCandidates).toBe(2);
    expect(result?.linearCandidates).toBe(2);
  });

  it("skips empty queries and returns zero for missing prefixes", () => {
    const engine = new SearchEngine(items);
    expect(engine.benchmark("  ")).toBeNull();
    const result = engine.benchmark("zebra");
    expect(result?.trieCandidates).toBe(0);
    expect(result?.preparedCandidates).toBe(0);
    expect(result?.linearCandidates).toBe(0);
  });
});
