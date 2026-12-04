window.TOPICS.push({
  "id": "22",
  "group": "Production & Ops",
  "title": "Cost Optimization (Semantic Caching)",
  "script": "22 - Cost Optimization (Semantic Caching)/topic_22_semantic_caching.py",
  "summary": "Embed incoming questions and return cached responses when vector similarity exceeds a strict threshold.",
  "points": [
    "cache_check_node searches InMemoryVectorStore for past queries with similarity >= 0.90.",
    "On a cache hit, route_after_cache jumps straight to END and returns metadata['response'].",
    "On a cache miss, llm_generation_node calls the LLM and stores the new query/response pair."
  ],
  "state": [
    "question: str",
    "response: str",
    "cache_hit: bool",
    "similarity_score: float"
  ],
  "code": `def route_after_cache(state: CacheState):
    if state["cache_hit"]:
        return END
    return "llm_generation"`,
  "takeaway": "Semantic caching turns repeated paraphrased questions into cheap vector lookups.",
  "diagram": {
    "nodes": [
      {
        "id": "s",
        "label": "START",
        "kind": "start",
        "col": 0,
        "row": 0.5
      },
      {
        "id": "c",
        "label": "cache_check",
        "kind": "node",
        "col": 1,
        "row": 0.5
      },
      {
        "id": "l",
        "label": "llm_generation",
        "kind": "node",
        "col": 2,
        "row": 1
      },
      {
        "id": "v",
        "label": "Vector Cache",
        "kind": "store",
        "col": 1.5,
        "row": 2
      },
      {
        "id": "e",
        "label": "END",
        "kind": "end",
        "col": 3,
        "row": 0.5
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "c"
      },
      {
        "from": "c",
        "to": "e",
        "kind": "conditional",
        "label": "hit (>=0.90)",
        "bend": -32
      },
      {
        "from": "c",
        "to": "l",
        "kind": "conditional",
        "label": "miss"
      },
      {
        "from": "l",
        "to": "e"
      },
      {
        "from": "l",
        "to": "v",
        "kind": "conditional",
        "label": "save"
      }
    ]
  }
});
