/**
 * Claude Model Definitions
 *
 * Pricing: https://platform.claude.com/docs/en/about-claude/pricing
 * Model IDs: https://platform.claude.com/docs/en/about-claude/models/overview
 *
 * To use another model for a tier, set ANTHROPIC_DEFAULT_HAIKU_MODEL,
 * ANTHROPIC_DEFAULT_SONNET_MODEL or ANTHROPIC_DEFAULT_OPUS_MODEL.
 * Prices are list prices at the time of writing.
 */

export const MODELS = {
  haiku: {
    id: process.env.ANTHROPIC_DEFAULT_HAIKU_MODEL || "claude-haiku-5-5",
    name: "Haiku",
    inputCostPer1k: 0.0001,  // $0.10 per million tokens
    outputCostPer1k: 0.0005, // $0.50 per million tokens
  },
  sonnet: {
    id: process.env.ANTHROPIC_DEFAULT_SONNET_MODEL || "claude-sonnet-5-5",
    name: "Sonnet",
    inputCostPer1k: 0.002,   // $2 per million tokens
    outputCostPer1k: 0.01,   // $10 per million tokens
  },
  opus: {
    id: process.env.ANTHROPIC_DEFAULT_OPUS_MODEL || "claude-opus-5-5",
    name: "Opus",
    inputCostPer1k: 0.004,   // $4 per million tokens
    outputCostPer1k: 0.02,   // $20 per million tokens
  },
};

export type ModelKey = keyof typeof MODELS;
