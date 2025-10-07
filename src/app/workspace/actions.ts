'use server';

import { answerDocumentQuestion } from "@/ai/flows/document-qa";
import { refineJudgmentOrder } from "@/ai/flows/refine-judgment-order";
import { type RefineJudgmentOrderInput, type RefineJudgmentOrderOutput } from "@/ai/flows/refine-judgment-order";
import { type DocumentQaInput, type DocumentQaOutput, type DocumentQaMessage, type DocumentQaState } from "./types";
export { type DocumentQaInput, type DocumentQaOutput, type DocumentQaMessage, type DocumentQaState } from './types';
export { type RefineJudgmentOrderInput, type RefineJudgmentOrderOutput };


export async function handleDocumentQa(
  prevState: DocumentQaState,
  formData: FormData
): Promise<DocumentQaState> {
  const question = formData.get('question') as string;
  const documentDataUri = formData.get('documentDataUri') as string;
  const { DocumentQaInputSchema } = await import('./types');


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

export async function handleRefineJudgment(
  input: RefineJudgmentOrderInput
): Promise<RefineJudgmentOrderOutput> {
    const result = await refineJudgmentOrder(input);
    return result;
}

export type { JudgmentInputSchema };
