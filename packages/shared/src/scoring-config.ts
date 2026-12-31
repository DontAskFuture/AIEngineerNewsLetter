const deepseekFlashLatestModel = "~deepseek/deepseek-flash-latest";

export const scoringConfig = {
  batchSize: 20,
  // Industry-trend briefings are user-facing prose, so they stay on DeepSeek.
  summaryModelCandidates: [deepseekFlashLatestModel],
  // Michael's Take is the only generative scoring step, and it stays on DeepSeek.
  opinionModelCandidates: [deepseekFlashLatestModel],
  // Perplexity Decider v1.3 via OpenRouter's Decisions API (/api/v1/decisions).
  // Scores relevance and assigns a story topic for every crawled story.
  // Tries free v1.3 endpoints first with zero-backoff fall-through, then falls
  // back to the paid latest alias if free promo endpoints hit quota or retire.
  jevModel: "perplexity/pplx-decider-flash-v1.3:free",
  jevModelCandidates: [
    "perplexity/pplx-decider-flash-v1.3:free",
    "perplexity/pplx-decider-v1.3:free",
    "~perplexity/pplx-decider-latest",
  ] as const,
  jevConcurrency: 8,
  jevTimeoutMs: 15_000,
  jevMaxRetries: 3,
  // Daily shortlist size. DeepSeek writes a take only for these stories.
  dailyTakeCount: 10,
  dailyTakeMaxPerSource: 5,
  // Floor for a non-pinned story to enter that shortlist. Matches the feed.
  minOpinionScore: 40,
} as const;

export function selectJevModelCandidates() {
  return [...scoringConfig.jevModelCandidates];
}

export function selectSummaryModelCandidates() {
  return [...scoringConfig.summaryModelCandidates];
}

export function selectOpinionModelCandidates() {
  return [...scoringConfig.opinionModelCandidates];
}
