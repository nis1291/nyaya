
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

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
