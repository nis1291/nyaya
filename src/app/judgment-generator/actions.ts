'use server';

import { judgmentOrderGenerator } from '@/ai/flows/judgment-order-generator';
import type { JudgmentOrderGeneratorInput, JudgmentOrderGeneratorOutput } from '@/ai/flows/judgment-order-generator';
import { z } from 'zod';

const GenerateJudgmentInputSchema = z.object({
  caseSummary: z.string().min(1, "Case summary cannot be empty."),
  judicialInsights: z.string().min(1, "Judicial insights cannot be empty."),
  applicableStatutesAndPrecedents: z.string().min(1, "Applicable statutes and precedents cannot be empty."),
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
  const applicableStatutesAndPrecedents = formData.get('applicableStatutesAndPrecedents') as string;

  const validatedFields = GenerateJudgmentInputSchema.safeParse({
    caseSummary,
    judicialInsights,
    applicableStatutesAndPrecedents,
  });

  if (!validatedFields.success) {
    return {
      formData: { caseSummary, judicialInsights, applicableStatutesAndPrecedents },
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const resultText = await judgmentOrderGenerator(validatedFields.data);
    // Wrap the raw string result in the object structure the frontend expects.
    const result: JudgmentOrderGeneratorOutput = { draftJudgmentOrder: resultText };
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
