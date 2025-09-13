'use server';

import { answerDocumentQuestion, DocumentQaInputSchema, type DocumentQaOutput, type DocumentQaInput } from "@/ai/flows/document-qa";
import { z } from "zod";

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
