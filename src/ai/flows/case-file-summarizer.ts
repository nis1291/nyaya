'use server';
/**
 * @fileOverview Summarizes uploaded case documents, extracting key information relevant to RERA cases.
 *
 * - summarizeCaseFile - A function that handles the case file summarization process.
 * - SummarizeCaseFileInput - The input type for the summarizeCaseFile function.
 * - SummarizeCaseFileOutput - The return type for the summarizeCaseFile function.
 */

import {ai, MODELS} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeCaseFileInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A case document (PDF or TXT), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SummarizeCaseFileInput = z.infer<typeof SummarizeCaseFileInputSchema>;

const SummarizeCaseFileOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the entire case document.'),
  facts: z.string().describe("A detailed summary of the undisputed facts of the case, presented chronologically."),
  complainantSubmissions: z.string().describe("A summary of the key submissions, arguments, and contentions made by the Complainant."),
  respondentSubmissions: z.string().describe("A summary of the key submissions, arguments, and contentions made by the Respondent."),
  rejoinder: z.string().describe("A summary of any rejoinder filed by the Complainant. State 'Not available' if not present."),
  writtenSubmissions: z.string().describe("A summary of the final written submissions or arguments, if any. State 'Not available' if not present."),
  annexures: z.string().describe("A list and brief description of all annexures, exhibits, or evidence mentioned or included (e.g., 'Annexure A: Copy of Builder-Buyer Agreement', 'Annexure B: Payment Receipts')."),
  issues: z.string().describe("A list of the key legal and factual issues for determination as framed or deduced from the pleadings."),
});
export type SummarizeCaseFileOutput = z.infer<typeof SummarizeCaseFileOutputSchema>;


export async function summarizeCaseFile(input: SummarizeCaseFileInput): Promise<SummarizeCaseFileOutput> {
  return summarizeCaseFileFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeCaseFilePrompt',
  input: {schema: SummarizeCaseFileInputSchema},
  output: {schema: SummarizeCaseFileOutputSchema},
  prompt: `You are an expert legal assistant specializing in Real Estate Regulatory Authority (RERA) cases in India. Your task is to meticulously analyze the provided case document (which may be a scanned PDF or text) and create a highly structured, accurate, and detailed summary that can be used for drafting a judgment.

The document is provided: {{media url=documentDataUri}}

Use your native vision capabilities to analyze the entire document, including text, images, diagrams, charts, and tables across all pages (up to 1000 pages). Carefully read and analyze the content to identify and segregate the different components of the legal filing.

Based on your analysis, populate the following fields. Be precise and comprehensive for each section:

1.  **Summary:** Provide a concise overview of the entire case.
2.  **Facts:** Detail the factual matrix of the case chronologically.
3.  **Complainant's Submissions:** Enumerate the key arguments and contentions of the Complainant.
4.  **Respondent's Submissions:** Enumerate the key arguments and contentions of the Respondent.
5.  **Rejoinder:** Summarize the Complainant's rejoinder. If none is apparent, state "Not available".
6.  **Written Submissions:** Summarize any final written arguments. If none are apparent, state "Not available".
7.  **Annexures:** List all mentioned annexures or evidence (e.g., Builder-Buyer Agreement, payment receipts, correspondence) with a brief description.
8.  **Issues:** Identify and list the key legal and factual issues for determination.`,
});

const summarizeCaseFileFlow = ai.defineFlow(
  {
    name: 'summarizeCaseFileFlow',
    inputSchema: SummarizeCaseFileInputSchema,
    outputSchema: SummarizeCaseFileOutputSchema,
  },
  async input => {
    const {output} = await prompt(input, {model: MODELS.SUMMARIZATION});
    return output!;
  }
);
