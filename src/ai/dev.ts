import { config } from 'dotenv';
config();

import '@/ai/flows/judgment-order-generator.ts';
import '@/ai/flows/case-file-summarizer.ts';
import '@/ai/flows/document-qa.ts';
import '@/ai/flows/refine-judgment-order.ts';
