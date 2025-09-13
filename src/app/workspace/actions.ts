'use server';

import { answerDocumentQuestion } from "@/ai/flows/document-qa";
import { z } from "zod";

export const DocumentQaInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A document (PDF, TXT, etc.), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
    question: z.string().describe("The user's question about the document."),
});
export type DocumentQaInput = z.infer<typeof DocumentQaInputSchema>;

export const DocumentQaOutputSchema = z.object({
  answer: z.string().describe("The answer to the user's question, based only on the provided document."),
});
export type DocumentQaOutput = z.infer<typeof DocumentQaOutputSchema>;


export interface DocumentQaMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface DocumentQaState {
  messages: DocumentQaMessage[];
  errors?: Record<string, string[] | undefined> | string;
  result?: DocumentQaOutput;
}

export async function handleDocumentQa(
  prevState: DocumentQaState,
  formData: FormData
): Promise<DocumentQaState> {
  const question = formData.get('question') as string;
  const documentDataUri = formData.get('documentDataUri') as string;

  const validatedFields = DocumentQaInputSchema.safeParse({
    question,
    documentDataUri,
  });

  if (!validatedFields.success) {
    return {
      ...prevState,
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
    
  const userMessage: DocumentQaMessage = { role: 'user', content: question };

  try {
    const result = await answerDocumentQuestion(validatedFields.data);
    const assistantMessage: DocumentQaMessage = { role: 'assistant', content: result.answer };
    
    return {
        ...prevState,
        messages: [...prevState.messages, userMessage, assistantMessage],
        result,
        errors: undefined,
    };

  } catch (error) {
    console.error("Error in handleDocumentQa:", error);
    let errorMessage = "Failed to get an answer. Please try again.";
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    const assistantMessage: DocumentQaMessage = { role: 'assistant', content: errorMessage };

    return {
      ...prevState,
      messages: [...prevState.messages, userMessage, assistantMessage],
      errors: errorMessage,
    };
  }
}
