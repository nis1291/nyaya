'use server';
/**
 * @fileOverview Answers questions about a provided document.
 *
 * - answerDocumentQuestion - A function that handles answering a question based on document context.
 * - DocumentQaInput - The input type for the answerDocumentQuestion function.
 * - DocumentQaOutput - The return type for the answerDocumentQuestion function.
 */

import {ai, MODELS} from '@/ai/genkit';
import { DocumentQaInputSchema, DocumentQaOutputSchema, type DocumentQaInput, type DocumentQaOutput } from '@/app/workspace/types';
import { z } from 'genkit';


export async function answerDocumentQuestion(input: DocumentQaInput): Promise<DocumentQaOutput> {
  return documentQaFlow(input);
}

const prompt = ai.definePrompt({
  name: 'documentQaPrompt',
  input: {schema: DocumentQaInputSchema},
  output: {schema: DocumentQaOutputSchema},
  prompt: `You are a helpful assistant. Your task is to answer the user's question based *only* on the content of the document provided.

Do not use any external knowledge or information not present in the document. If the answer cannot be found within the document, state that clearly.

The document is provided: {{media url=documentDataUri}}

User's Question:
"{{{question}}}"

Based on the document, provide a clear and concise answer to the question.`,
});

const documentQaFlow = ai.defineFlow(
  {
    name: 'documentQaFlow',
    inputSchema: DocumentQaInputSchema,
    outputSchema: DocumentQaOutputSchema,
  },
  async input => {
    const {output} = await prompt({...input}, {model: MODELS.QA});
    return output!;
  }
);