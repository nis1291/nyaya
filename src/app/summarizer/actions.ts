'use server';

import { summarizeCaseFile } from '@/ai/flows/case-file-summarizer';
import type { SummarizeCaseFileInput, SummarizeCaseFileOutput } from '@/ai/flows/case-file-summarizer';
import { z } from 'zod';

const SummarizeInputSchema = z.object({
  documentDataUri: z.string().min(1, "Document data cannot be empty."),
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
  const documentDataUri = formData.get('documentDataUri') as string;

  const validatedFields = SummarizeInputSchema.safeParse({
    documentDataUri,
  });

  if (!validatedFields.success) {
    return {
      formData: { documentDataUri },
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await summarizeCaseFile({ documentDataUri: validatedFields.data.documentDataUri });
    return { result };
  } catch (error) {
    console.error("Error in handleSummarize:", error);
    let errorMessage = "Failed to summarize the case file. Please try again.";
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    return {
      formData: { documentDataUri: validatedFields.data.documentDataUri },
      errors: errorMessage,
    };
  }
}
