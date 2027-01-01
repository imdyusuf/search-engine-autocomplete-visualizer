# SearchLab

[**Try the live demo**](https://search-engine-autocomplete-visualiz.vercel.app/) · [Search engine](src/search/SearchEngine.ts) · [Tests](src/search/SearchEngine.test.ts) · [How ranking works](docs/engine.md)

[![Tests and build](https://github.com/imdyusuf/search-engine-autocomplete-visualizer/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/imdyusuf/search-engine-autocomplete-visualizer/actions/workflows/ci.yml)

Type `java` and switch from **Prefix** to **Exact**. Java stays. JavaScript disappears. SearchLab lets you trace the query through a trie, inspect which records matched and see how the engine ranked each result.

![The query java finds 27 prefix candidates, 1 exact candidate and 24 keyword candidates across 375 entries.](docs/java.svg)

The [example test](src/search/SearchEngine.test.ts) checks these counts and the top matches against the default dataset. The results panel displays up to 18 entries.

## Three ways to explore

- **Trace a prefix.** Follow the highlighted [trie](src/structures/Trie.ts) path from `j` to `java`. Compare it with an exact match in the title map.
- **Inspect the ranking.** Search for `frontend` in Keyword mode. The [inverted index](src/structures/InvertedIndex.ts) finds matching documents across four fields. A [min-heap](src/structures/PriorityQueue.ts) keeps the best K scores.
- **Measure the trade-off.** Select **Run comparison**. The trie and the prepared scan both use pre-normalized titles. A third scan repeats normalization on every pass so you can see its cost separately.

The benchmark reports the mean of seven prefix retrieval runs after a warm-up. It excludes index construction, ranking and rendering. [Read the method and limitations](docs/engine.md#measure-prefix-retrieval).

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/imdyusuf/search-engine-autocomplete-visualizer.git
cd search-engine-autocomplete-visualizer
npm ci
npm run dev
```

Run `npm test` for Vitest, `npm run build` for the production app, or `npm run preview` to serve the build locally. GitHub Actions runs tests and builds on pull requests and pushes to `main`.

The React and TypeScript app runs in the browser. Custom terms and recent searches are saved locally.

## License

[MIT License](https://opensource.org/license/mit)
