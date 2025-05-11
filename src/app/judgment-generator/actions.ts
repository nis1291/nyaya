'use server';

import { judgmentOrderGenerator } from '@/ai/flows/judgment-order-generator';
import type { JudgmentOrderGeneratorInput, JudgmentOrderGeneratorOutput } from '@/ai/flows/judgment-order-generator';
import { z } from 'zod';

const GenerateJudgmentInputSchema = z.object({
  caseSummary: z.string().min(1, "Case summary cannot be empty."),
  judicialInsights: z.string().min(1, "Judicial insights cannot be empty."),
});

export interface GenerateJudgmentFormState {
  formData?: JudgmentOrderGeneratorInput;
  errors?: Record<string, string[] | undefined> | string;
  result?: JudgmentOrderGeneratorOutput;
}

export async function handleGenerateJudgment(
  prevState: GenerateJudgmentFormState,
  formData: FormData
): Promise<GenerateJudgmentFormState> {
  const caseSummary = formData.get('caseSummary') as string;
  const judicialInsights = formData.get('judicialInsights') as string;

  const validatedFields = GenerateJudgmentInputSchema.safeParse({
    caseSummary,
    judicialInsights,
  });

  if (!validatedFields.success) {
    return {
      formData: { caseSummary, judicialInsights },
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await judgmentOrderGenerator(validatedFields.data);
    return { result };
  } catch (error) {
    console.error("Error in handleGenerateJudgment:", error);
    let errorMessage = "Failed to generate judgment order. Please try again.";
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    return {
      formData: validatedFields.data,
      errors: errorMessage,
    };
  }
}
