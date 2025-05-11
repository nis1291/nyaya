// use server'

/**
 * @fileOverview Judgment Order Generator flow.
 *
 * This file defines a Genkit flow for generating draft judgment orders based on validated case summaries and judicial insights.
 *
 * @fileOverview A plant problem diagnosis AI agent.
 *  - judgmentOrderGenerator - A function that handles the judgment order generation process.
 *  - JudgmentOrderGeneratorInput - The input type for the judgmentOrderGenerator function.
 *  - JudgmentOrderGeneratorOutput - The return type for the judgmentOrderGenerator function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const JudgmentOrderGeneratorInputSchema = z.object({
  caseSummary: z
    .string()
    .describe('A validated summary of the case, containing all key details and arguments.'),
  judicialInsights: z
    .string()
    .describe(
      'Any additional judicial insights or legal frameworks to be considered when drafting the judgment order.'
    ),
});
export type JudgmentOrderGeneratorInput = z.infer<typeof JudgmentOrderGeneratorInputSchema>;

const JudgmentOrderGeneratorOutputSchema = z.object({
  draftJudgmentOrder: z
    .string()
    .describe('A draft of the judgment order, incorporating the case summary and judicial insights.'),
});
export type JudgmentOrderGeneratorOutput = z.infer<typeof JudgmentOrderGeneratorOutputSchema>;

export async function judgmentOrderGenerator(input: JudgmentOrderGeneratorInput): Promise<JudgmentOrderGeneratorOutput> {
  return judgmentOrderGeneratorFlow(input);
}

const judgmentOrderGeneratorPrompt = ai.definePrompt({
  name: 'judgmentOrderGeneratorPrompt',
  input: {schema: JudgmentOrderGeneratorInputSchema},
  output: {schema: JudgmentOrderGeneratorOutputSchema},
  prompt: `You are an expert legal professional, adept at drafting judgment orders.

  Using the provided case summary and any judicial insights, draft a comprehensive judgment order.
  Incorporate all relevant details from the case summary and ensure the judgment aligns with the provided judicial insights and legal frameworks.

  Case Summary: {{{caseSummary}}}

  Judicial Insights: {{{judicialInsights}}}

  Draft Judgment Order:`, // Prompt was not closed correctly.
});

const judgmentOrderGeneratorFlow = ai.defineFlow(
  {
    name: 'judgmentOrderGeneratorFlow',
    inputSchema: JudgmentOrderGeneratorInputSchema,
    outputSchema: JudgmentOrderGeneratorOutputSchema,
  },
  async input => {
    const {output} = await judgmentOrderGeneratorPrompt(input);
    return output!;
  }
);
