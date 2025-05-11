'use server';
/**
 * @fileOverview Summarizes uploaded case documents, extracting key information relevant to RERA cases.
 *
 * - summarizeCaseFile - A function that handles the case file summarization process.
 * - SummarizeCaseFileInput - The input type for the summarizeCaseFile function.
 * - SummarizeCaseFileOutput - The return type for the summarizeCaseFile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeCaseFileInputSchema = z.object({
  documentText: z
    .string()
    .describe('The text content of the case document to be summarized.'),
});
export type SummarizeCaseFileInput = z.infer<typeof SummarizeCaseFileInputSchema>;

const SummarizeCaseFileOutputSchema = z.object({
  summary: z.string().describe('A summary of the case document.'),
  keyDetails: z.string().describe('Key details extracted from the case document relevant to RERA cases.'),
});
export type SummarizeCaseFileOutput = z.infer<typeof SummarizeCaseFileOutputSchema>;

export async function summarizeCaseFile(input: SummarizeCaseFileInput): Promise<SummarizeCaseFileOutput> {
  return summarizeCaseFileFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeCaseFilePrompt',
  input: {schema: SummarizeCaseFileInputSchema},
  output: {schema: SummarizeCaseFileOutputSchema},
  prompt: `You are an expert legal assistant specializing in Real Estate Regulatory Authority (RERA) cases. Your task is to summarize the provided case document and extract key details relevant to RERA regulations.

Document Text: {{{documentText}}}

Please provide a concise summary of the document and highlight the key details that pertain to RERA cases, such as project details, disputes, and regulatory compliance.`,
});

const summarizeCaseFileFlow = ai.defineFlow(
  {
    name: 'summarizeCaseFileFlow',
    inputSchema: SummarizeCaseFileInputSchema,
    outputSchema: SummarizeCaseFileOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
