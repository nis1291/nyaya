'use server';

import { summarizeCaseFile } from '@/ai/flows/case-file-summarizer';
import type { SummarizeCaseFileInput, SummarizeCaseFileOutput } from '@/ai/flows/case-file-summarizer';
import { z } from 'zod';

const SummarizeInputSchema = z.object({
  documentText: z.string().min(1, "Document text cannot be empty."),
});

export interface SummarizeFormState {
  formData?: SummarizeCaseFileInput;
  errors?: Record<string, string[] | undefined> | string;
  result?: SummarizeCaseFileOutput;
}

export async function handleSummarize(
  prevState: SummarizeFormState,
  formData: FormData
): Promise<SummarizeFormState> {
  const documentText = formData.get('documentText') as string;

  const validatedFields = SummarizeInputSchema.safeParse({
    documentText,
  });

  if (!validatedFields.success) {
    return {
      formData: { documentText },
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await summarizeCaseFile({ documentText: validatedFields.data.documentText });
    return { result };
  } catch (error) {
    console.error("Error in handleSummarize:", error);
    let errorMessage = "Failed to summarize the case file. Please try again.";
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    return {
      formData: validatedFields.data,
      errors: errorMessage,
    };
  }
}
