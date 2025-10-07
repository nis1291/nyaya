
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import Anthropic from '@anthropic-ai/sdk';

export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.0-flash', // Default fallback
});

// Model configurations for different tasks
export const MODELS = {
  QA: 'googleai/gemini-2.5-flash-lite', // Lite model for Q&A (most cost-effective)
  SUMMARIZATION: 'googleai/gemini-2.5-flash', // Flash model for summarization
  JUDGMENT: 'googleai/gemini-2.5-pro', // Pro model for judgment creation and refinement
} as const;

// Anthropic client for Claude models
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Provider types
export type AIProvider = 'gemini' | 'claude';

// Claude model options
export const CLAUDE_MODELS = {
  OPUS: 'claude-3-opus-20240229',
  SONNET: 'claude-3-5-sonnet-20241022',
  HAIKU: 'claude-3-5-haiku-20241022',
} as const;
