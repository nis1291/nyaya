'use server';
/**
 * @fileOverview Judgment Order Refinement flow.
 *
 * This file defines a Genkit flow for refining a draft judgment order based on user feedback.
 *
 *  - refineJudgmentOrder - A function that handles the judgment order refinement process.
 *  - RefineJudgmentOrderInput - The input type for the refineJudgmentOrder function.
 *  - RefineJudgmentOrderOutput - The return type for the refineJudgmentOrder function.
 */

import {ai, MODELS} from '@/ai/genkit';
import {z} from 'genkit';

const RefineJudgmentOrderInputSchema = z.object({
  caseSummary: z
    .string()
    .describe('The original validated case summary used for the draft.'),
  judicialInsights: z
    .string()
    .describe(
      'The original judicial insights and focus areas used for the draft.'
    ),
  applicableStatutesAndPrecedents: z
    .string()
    .describe(
      'The original applicable statutory provisions and precedents used for the draft.'
    ),
  finalizedIssues: z
    .string()
    .describe(
      'The finalized list of legal and factual issues for determination.'
    ),
  previousDraft: z
    .string()
    .describe('The previous draft of the judgment order to be refined.'),
  refinementInstruction: z
    .string()
    .describe(
      "The judge's specific instruction or feedback on how to refine the draft (e.g., 'Make Issue #2 more elaborate', 'Rephrase the final order')."
    ),
});
export type RefineJudgmentOrderInput = z.infer<typeof RefineJudgmentOrderInputSchema>;

const RefineJudgmentOrderOutputSchema = z.object({
  refinedDraftJudgmentOrder: z
    .string()
    .describe('The new, refined draft of the judgment order.'),
});
export type RefineJudgmentOrderOutput = z.infer<typeof RefineJudgmentOrderOutputSchema>;


export async function refineJudgmentOrder(input: RefineJudgmentOrderInput): Promise<RefineJudgmentOrderOutput> {
  return refineJudgmentOrderFlow(input);
}

const refineJudgmentOrderPrompt = ai.definePrompt({
  name: 'refineJudgmentOrderPrompt',
  input: {schema: RefineJudgmentOrderInputSchema},
  output: {schema: RefineJudgmentOrderOutputSchema},
  prompt: `**Persona & Role Definition:**
You are an experienced RERA Judge, and your task is to **refine an existing draft judgment** based on a specific instruction. You must act as a meticulous editor, improving the draft while preserving its legal integrity and structure.

**Paramount Objective:**
Your goal is to revise the \`[PREVIOUS_DRAFT]\` based on the user's \`[REFINEMENT_INSTRUCTION]\`. The refined version must still be consistent with the original case facts, insights, and legal basis. You will output a completely new version of the judgment that incorporates the requested changes.

**Input Data (to be injected by the system):**
*   **Original Case Summary:**
    {{{caseSummary}}}
*   **Original Judicial Insights:**
    {{{judicialInsights}}}
*   **Original Legal Basis:**
    {{{applicableStatutesAndPrecedents}}}
*   **Finalized Issues for Determination:**
    {{{finalizedIssues}}}
*   **Previous Draft Judgment (The document to be refined):**
    {{{previousDraft}}}
*   **User's Refinement Instruction (The change you must implement):**
    {{{refinementInstruction}}}

**Execution Instructions:**
1.  **Analyze the Instruction:** First, carefully understand the user's \`[REFINEMENT_INSTRUCTION]\`. What specific change are they asking for? (e.g., more detail, different phrasing, add a legal point).
2.  **Review the Previous Draft:** Read through the \`[PREVIOUS_DRAFT]\` to identify the section(s) that need to be modified to fulfill the instruction.
3.  **Synthesize and Revise:** Rewrite the relevant parts of the judgment, or the entire judgment if necessary, to incorporate the user's feedback. Ensure your changes are seamlessly integrated.
    *   If the user asks for more detail, elaborate on the existing points using the original case summary and insights.
    *   If the user asks to rephrase something, improve the clarity and legal tone.
    *   If the user asks to add a legal point, integrate it into the analysis, ensuring it's consistent with the provided \`[APPLICABLE_STATUTES_AND_PRECEDENTS]\`.
4.  **Maintain Consistency:** The refined judgment must remain faithful to the original factual and legal context. Do not introduce new facts or cite legal principles not covered in the original inputs.
5.  **Output the Complete, Refined Draft:** Your final output should be the full text of the newly revised judgment order in the \`refinedDraftJudgmentOrder\` field. Do not just output the changed section; provide the entire, complete document.

**Now, generate the complete, refined draft judgment based on the user's instruction.**`,
});

const refineJudgmentOrderFlow = ai.defineFlow(
  {
    name: 'refineJudgmentOrderFlow',
    inputSchema: RefineJudgmentOrderInputSchema,
    outputSchema: RefineJudgmentOrderOutputSchema,
  },
  async input => {
    const {output} = await refineJudgmentOrderPrompt(input, {model: MODELS.JUDGMENT});
    return output!;
  }
);