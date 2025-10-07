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
  issues: z.string().describe("A list of the key legal and factual issues for determination as framed or deduced from the pleadings."),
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
            description: "A summary of any rejoinder filed by the Complainant. State 'Not available' if not present.",
          },
          writtenSubmissions: {
            type: SchemaType.STRING,
            description: "A summary of the final written submissions or arguments, if any. State 'Not available' if not present.",
          },
          annexures: {
            type: SchemaType.STRING,
            description: "A list and brief description of all annexures, exhibits, or evidence mentioned or included (e.g., 'Annexure A: Copy of Builder-Buyer Agreement', 'Annexure B: Payment Receipts').",
          },
          issues: {
            type: SchemaType.STRING,
            description: 'A list of the key legal and factual issues for determination as framed or deduced from the pleadings.',
          },
        },
        required: ['summary', 'facts', 'complainantSubmissions', 'respondentSubmissions', 'rejoinder', 'writtenSubmissions', 'annexures', 'issues'],
      },
    },
  });

  const prompt = `You are an expert legal assistant specializing in Real Estate Regulatory Authority (RERA) cases in India. Your task is to meticulously analyze the provided case document (which may be a scanned PDF or text) and create a highly structured, accurate, and detailed summary that can be used for drafting a judgment.

Use your native vision capabilities to analyze the entire document, including text, images, diagrams, charts, and tables across all pages (up to 1000 pages). Carefully read and analyze the content to identify and segregate the different components of the legal filing.

Based on your analysis, populate the following fields as a JSON object. Be precise and comprehensive for each section:

{
  "summary": "A concise overview of the entire case",
  "facts": "Detailed factual matrix chronologically",
  "complainantSubmissions": "Key arguments of the Complainant",
  "respondentSubmissions": "Key arguments of the Respondent",
  "rejoinder": "Summary of rejoinder or 'Not available'",
  "writtenSubmissions": "Summary of written arguments or 'Not available'",
  "annexures": "List of annexures with descriptions",
  "issues": "Key legal and factual issues for determination"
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