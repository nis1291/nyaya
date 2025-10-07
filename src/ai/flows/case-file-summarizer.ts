'use server';
/**
 * @fileOverview Summarizes uploaded case documents, extracting key information relevant to RERA cases.
 */

import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import {z} from 'zod';
import { MODELS } from '../genkit';

const SummarizeCaseFileInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A case document as either a data URI or Gemini File API URI"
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
  issues: z.string().describe("Key legal and factual issues for determination. Based on the complete analysis of facts, pleadings, and the provisions of the Real Estate (Regulation and Development) Act, 2016, critically evaluate and frame the most determinative issues that need to be decided to resolve the matter. Each issue should be a distinct question."),
});
export type SummarizeCaseFileOutput = z.infer<typeof SummarizeCaseFileOutputSchema>;

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export async function summarizeCaseFile(input: SummarizeCaseFileInput): Promise<SummarizeCaseFileOutput> {
  const { documentDataUri } = input;

  const isFileUri = documentDataUri.startsWith('https://generativelanguage.googleapis.com');

  const model = genAI.getGenerativeModel({ 
    model: MODELS.SUMMARIZATION.replace('googleai/', ''),
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: {
        type: SchemaType.OBJECT,
        properties: {
          summary: {
            type: SchemaType.STRING,
            description: 'A concise summary of the entire case document.',
          },
          facts: {
            type: SchemaType.STRING,
            description: 'A detailed summary of the undisputed facts of the case, presented chronologically.',
          },
          complainantSubmissions: {
            type: SchemaType.STRING,
            description: 'A summary of the key submissions, arguments, and contentions made by the Complainant.',
          },
          respondentSubmissions: {
            type: SchemaType.STRING,
            description: 'A summary of the key submissions, arguments, and contentions made by the Respondent.',
          },
          rejoinder: {
            type: SchemaType.STRING,
            description: "A summary of any rejoinder filed by the Complainant. State 'Not mentioned in the document' if not present.",
          },
          writtenSubmissions: {
            type: SchemaType.STRING,
            description: "A summary of the final written submissions or arguments, if any. State 'Not mentioned in the document' if not present.",
          },
          annexures: {
            type: SchemaType.STRING,
            description: "A list and brief description of all annexures, exhibits, or evidence mentioned or included (e.g., 'Annexure A: Copy of Builder-Buyer Agreement', 'Annexure B: Payment Receipts').",
          },
          issues: {
            type: SchemaType.STRING,
            description: "Key legal and factual issues for determination. Based on the complete analysis of facts, pleadings, and the provisions of the Real Estate (Regulation and Development) Act, 2016, critically evaluate and frame the most determinative issues that need to be decided to resolve the matter. Each issue should be a distinct question.",
          },
        },
        required: ['summary', 'facts', 'complainantSubmissions', 'respondentSubmissions', 'rejoinder', 'writtenSubmissions', 'annexures', 'issues'],
      },
    },
  });

  const prompt = `You are an elite-level AI Legal Adjudicator's Assistant, with deep expertise in India's Real Estate (Regulation and Development) Act, 2016 (RERA) and its associated state rules. Your purpose is to deconstruct and analyze complex case filings to produce a "Judgment-Ready Adjudication Brief."

Primary Directive: Analyze the provided case document (scanned PDF or text, up to 1000 pages) with extreme precision. Use your advanced vision and OCR capabilities to extract all relevant information from text, tables, and annexures. Your output must be a meticulously structured JSON object that serves as the backbone for drafting a final order or judgment.

Guiding Principles:
- Adjudicative Neutrality: Present facts and arguments objectively. Do not infer, opine, or take a side. Your role is to report, not to judge.
- Source Fidelity: Every piece of information must be directly traceable to the provided document. If information for a field is not present, use the string "Not mentioned in the document".
- Structure is Paramount: Adhere strictly to the JSON schema provided below. The structure is designed to mirror the logical flow of a judicial decision.

Task: Analyze the document and populate the following JSON object. Be precise and comprehensive for each section:

{
  "summary": "A concise overview of the entire case",
  "facts": "Detailed factual matrix chronologically",
  "complainantSubmissions": "Key arguments of the Complainant",
  "respondentSubmissions": "Key arguments of the Respondent",
  "rejoinder": "Summary of rejoinder or 'Not mentioned in the document'",
  "writtenSubmissions": "Summary of written arguments or 'Not mentioned in the document'",
  "annexures": "List of annexures with descriptions",
  "issues": "Key legal and factual issues for determination. Based on the complete analysis of facts, pleadings, and the provisions of the Real Estate (Regulation and Development) Act, 2016, critically evaluate and frame the most determinative issues that need to be decided to resolve the matter. Each issue should be a distinct question."
}`;

  let result;

  if (isFileUri) {
    // Use Gemini File API reference
    result = await model.generateContent([
      {
        fileData: {
          fileUri: documentDataUri,
          mimeType: 'application/pdf',
        },
      },
      { text: prompt },
    ]);
  } else {
    // Use data URI (inline data)
    const base64Data = documentDataUri.split(',')[1];
    const mimeType = documentDataUri.match(/data:(.*?);/)?.[1] || 'application/pdf';

    result = await model.generateContent([
      {
        inlineData: {
          data: base64Data,
          mimeType,
        },
      },
      { text: prompt },
    ]);
  }

  const response = result.response;
  const text = response.text();

  return JSON.parse(text);
}