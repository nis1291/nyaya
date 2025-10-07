# NyayaMitra - AI-Powered Legal Document Assistant

## Overview

NyayaMitra is a Next.js-based web application designed to assist legal professionals with RERA (Real Estate Regulatory Authority) case processing. The application provides AI-powered case file summarization, judgment order generation, and interactive document question-answering capabilities. It uses Google's Gemini 2.0 Flash model through Genkit to deliver intelligent legal assistance.

The application features a unified workspace interface where users can upload case documents, generate structured summaries, draft judgment orders with judicial insights, and interact with documents through a Q&A interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**October 7, 2025 - Vercel to Replit Migration**
- Migrated Next.js application from Vercel to Replit environment
- Updated development server to run on port 5000 with 0.0.0.0 binding for Replit compatibility
- Configured production deployment with autoscale using `npm run build` and `npm run start`
- Firebase dependencies present but not actively used; ready for future implementation or replacement with Replit Auth/Database
- Required environment variable: `GOOGLE_API_KEY` for Gemini AI functionality

## System Architecture

### Frontend Architecture

**Framework & Rendering**: Built on Next.js 15.2.3 with App Router, utilizing React Server Components (RSC) and server actions for optimal performance. The application uses TypeScript for type safety across the codebase.

**UI Component System**: Implements Shadcn UI components built on Radix UI primitives, providing accessible and customizable interface elements. The design system uses Tailwind CSS with CSS variables for theming, supporting both light and dark modes through next-themes.

**State Management**: Uses React's built-in hooks (useActionState, useFormStatus) combined with a reducer pattern for complex workspace state management. Form handling is managed through React Hook Form with Zod validation schemas.

**Layout Structure**: Features a responsive sidebar navigation using the SidebarProvider context. The main workspace uses react-resizable-panels for a three-panel layout (file upload, AI outputs, judicial inputs), enabling flexible screen real estate allocation.

**Color Scheme**: Implements a professional legal theme with primary blue (#29ABE2), neutral gray (#999999), and accent green (#2ECC71) to convey trust and professionalism.

### Backend Architecture

**AI Integration Layer**: Genkit serves as the AI orchestration framework, managing flows and prompts for Google's Gemini 2.0 Flash model. The AI logic is organized into modular flows:
- Case file summarization with RERA-specific extraction
- Judgment order generation with judicial persona simulation
- Document Q&A for interactive querying
- Judgment refinement based on user feedback

**Server Actions**: All AI operations are exposed as Next.js server actions, providing type-safe, server-side execution. Actions handle validation, error management, and state updates while maintaining separation between UI and business logic.

**Document Processing**: Supports PDF and text document upload with client-side parsing using pdf.js (4.4.168) for PDFs and mammoth for potential DOCX support. Documents are converted to data URIs for AI model consumption.

**Form Handling & Validation**: Zod schemas define input/output contracts for all AI flows, ensuring type safety from form submission through AI processing to result display.

### Data Architecture

**State Structure**: The workspace maintains a centralized state object managing:
- Uploaded file metadata and content
- AI-generated summaries with structured fields
- Judgment drafts and refinement history
- Document Q&A conversation threads
- Loading states for async operations

**Data Flow**: Follows a unidirectional pattern where user actions dispatch state updates, trigger server actions, and update UI based on responses. The reducer pattern ensures predictable state transitions.

### External Dependencies

**AI Services**:
- **Genkit** (v1.8.0): AI orchestration framework managing prompts, flows, and model interactions
- **@genkit-ai/googleai** (v1.8.0): Google AI integration plugin
- **Google Gemini 2.0 Flash**: LLM provider for text generation and analysis

**Document Processing**:
- **pdfjs-dist** (v4.4.168): PDF parsing and text extraction
- **mammoth** (v1.7.2): DOCX document processing

**UI & Styling**:
- **Radix UI**: Accessible primitive components (accordion, dialog, dropdown, etc.)
- **Tailwind CSS** (v3.4.1): Utility-first styling with custom theme
- **next-themes** (v0.3.0): Theme management for light/dark modes
- **lucide-react** (v0.475.0): Icon library

**Form & Validation**:
- **react-hook-form** (v7.54.2): Form state management
- **zod** (v3.24.2): Schema validation
- **@hookform/resolvers** (v4.1.3): Zod integration for forms

**State & Data Fetching**:
- **@tanstack/react-query** (v5.66.0): Async state management (prepared for future use)
- **@tanstack-query-firebase/react** (v1.0.5): Firebase integration helpers

**Backend Services** (Configured but not actively used):
- **Firebase** (v11.7.0): Prepared for potential database, authentication, and storage needs

**Development Tools**:
- **TypeScript** (v5): Type safety and developer experience
- **dotenv** (v16.5.0): Environment variable management
- **patch-package** (v8.0.0): Dependency patching when needed

### Design Patterns

**Component Composition**: UI components follow atomic design principles with reusable primitives composed into complex features. The workspace demonstrates composition with separate concerns for file upload, AI output display, and judicial input.

**Server-First Architecture**: Leverages Next.js server actions to keep sensitive operations (API calls, AI prompts) on the server while maintaining interactive client experiences.

**Progressive Enhancement**: Core functionality works with JavaScript disabled for form submissions, enhanced with client-side validation and optimistic updates when available.

**Accessibility**: All interactive elements use Radix UI primitives ensuring ARIA compliance, keyboard navigation, and screen reader support.