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