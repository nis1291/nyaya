import { z } from "zod";

export const DocumentQaInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A document (PDF, TXT, etc.), as a data URI or Gemini File API URI. For data URIs, must include MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>' or 'https://generativelanguage.googleapis.com/v1beta/files/...'."
    ),
    question: z.string().describe("The user's question about the document."),
    additionalFileUris: z
      .array(z.string())
      .optional()
      .describe("Additional document URIs to search for answers."),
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