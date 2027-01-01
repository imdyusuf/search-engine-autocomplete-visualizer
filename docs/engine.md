# Inside SearchLab

[Open the app](https://search-engine-autocomplete-visualiz.vercel.app/) · [Project overview](../README.md) · [Search engine](../src/search/SearchEngine.ts)

## Follow a query

With the complete [dataset](../src/data/dataset.ts) selected, enter `java`. The query goes through [normalization](../src/utils/normalization.ts), which trims spaces, folds case, strips combining accents and collapses runs of whitespace. The selected mode determines where the engine looks next.

| Mode | Index lookup | Candidates for `java` |
| --- | --- | ---: |
| Prefix | Walk the [trie](../src/structures/Trie.ts) to the last `a`, then collect the document IDs at that node and below it. | 27 |
| Exact | Look up the entire normalized title in a map. A title can have more than one document ID. | 1 |
| Keyword | Find each query token in the [inverted index](../src/structures/InvertedIndex.ts). Combine matching IDs and count the terms matched by each document. | 24 |

Title, description, category and keyword tokens all feed the inverted index. A prefix can match part of a word. A keyword has to match an indexed token. Try `jav` and then `java` to see the distinction.

## Ranking

The [scoring function](../src/search/SearchEngine.ts) combines prefix or substring match, popularity, keyword relevance, length and an exact-title bonus. The final score is rounded and capped at 100. It represents a weighted score.

A [min-heap](../src/structures/PriorityQueue.ts) holds at most K entries. Once full, a higher-scoring candidate replaces the lowest-scoring entry. A candidate tied with that minimum does not replace it. The retained results are sorted by descending score, then by title for ties. Autocomplete requests eight suggestions by default. The results view requests eighteen.

Following a prefix of length *m* takes up to *m* edges. Collecting IDs still requires visiting the matching subtree. With *c* candidates, heap maintenance costs up to O(*c* log *K*) in addition to scoring, and final ordering costs O(*K* log *K*).

## Measure prefix retrieval

**Run comparison** uses the current query as a prefix in every mode. It normalizes the query once. Each method gets a warm-up followed by seven timed runs. Each run collects the matching document IDs.

- **Trie** follows the prefix and walks its subtree.
- **Prepared scan** checks each pre-normalized title with `startsWith`.
- **Normalize + scan** normalizes each title inside the timed loop, then runs the same prefix check.

Compare the first two rows to study candidate retrieval with preprocessing already done. Compare the last two to see the cost of repeating normalization. Index construction, ranking, rendering and storage costs are outside the timer.

A broad prefix may touch much of the trie. Short runs can round to zero because of browser timer resolution. Repeat the experiment using a broad prefix, a long prefix and a miss. Check candidate counts before interpreting timings.

## Experiment with your own terms

Switch between dataset presets or add a title, category and popularity score. You can also paste one term per line. Search history and custom entries live in browser storage. Use a fresh browser profile for the default example if you have added custom terms.

The [engine tests](../src/search/SearchEngine.test.ts) cover the three retrieval paths, new records, duplicate IDs, repeated titles, normalization, missing prefixes, empty input and the data behind the example chart.
