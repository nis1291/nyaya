'use server';
/**
 * @fileOverview Answers questions about a provided document.
 */

import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { DocumentQaInputSchema, DocumentQaOutputSchema, type DocumentQaInput, type DocumentQaOutput } from '@/app/workspace/types';
import { MODELS } from '../genkit';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export async function answerDocumentQuestion(input: DocumentQaInput): Promise<DocumentQaOutput> {
  const { documentDataUri, question } = input;

  const isFileUri = documentDataUri.startsWith('https://generativelanguage.googleapis.com');

  const model = genAI.getGenerativeModel({
    model: MODELS.QA.replace('googleai/', ''),
    generationConfig: {
      temperature: 0.3,
      responseMimeType: 'application/json',
      responseSchema: {
        type: SchemaType.OBJECT,
        properties: {
          answer: {
            type: SchemaType.STRING,
            description: 'The answer to the question based on the document',
          },
        },
        required: ['answer'],
      },
    },
  });

  const prompt = `You are a helpful assistant. Your task is to answer the user's question based *only* on the content of the document provided.

Do not use any external knowledge or information not present in the document. If the answer cannot be found within the document, state that clearly.

User's Question: "${question}"

Provide your answer as a JSON object with this structure:
{
  "answer": "Your detailed answer here"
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