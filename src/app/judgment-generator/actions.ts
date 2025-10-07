'use server';

import { judgmentOrderGenerator } from '@/ai/flows/judgment-order-generator';
import type { JudgmentOrderGeneratorInput, JudgmentOrderGeneratorOutput } from '@/ai/flows/judgment-order-generator';
import { z } from 'zod';

const GenerateJudgmentInputSchema = z.object({
  caseSummary: z
    .string()
    .min(1, 'Case summary is required.')
    .describe(
      'A validated summary of the case, containing all key details and arguments.'
    ),
  judicialInsights: z
    .string()
    .min(1, 'Judicial insights are required.')
    .describe(
      'Any additional judicial insights, focus areas, or preliminary observations to be considered when drafting the judgment order.'
    ),
  applicableStatutesAndPrecedents: z
    .string()
    .min(1, 'Applicable statutes and precedents are required.')
    .describe(
      'Applicable statutory provisions and judge-provided precedents (exclusive legal basis).'
    ),
  finalizedIssues: z
    .string()
    .min(1, 'Finalized issues are required.')
    .describe(
      'The final list of legal and factual issues for determination, as reviewed and approved by the judge.'
    ),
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
  const applicableStatutesAndPrecedents = formData.get(
    'applicableStatutesAndPrecedents'
  ) as string;
  const finalizedIssues = formData.get('finalizedIssues') as string;

  const validatedFields = GenerateJudgmentInputSchema.safeParse({
    caseSummary,
    judicialInsights,
    applicableStatutesAndPrecedents,
    finalizedIssues,
  });

  if (!validatedFields.success) {
    return {
      formData: { caseSummary, judicialInsights, applicableStatutesAndPrecedents, finalizedIssues },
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