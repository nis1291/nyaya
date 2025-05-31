# Project Title: AI-Powered Legal Document Assistant

## Description

This project is a Next.js web application designed to assist with legal document processing. It leverages AI capabilities through Genkit and Google's Gemini model to offer features such as automated case summarization and the generation of judgment orders. The application provides a user-friendly interface for interacting with these AI-powered tools, streamlining legal workflows. It also appears to integrate with Firebase for backend services.

## Tech Stack

*   **Framework:** Next.js (v15.2.3)
*   **Language:** TypeScript (v5)
*   **Styling:** Tailwind CSS (v3.4.1) with `tailwindcss-animate`, `clsx`, `tailwind-merge`
*   **AI Integration:** Genkit (v1.8.0) with `@genkit-ai/googleai` (v1.8.0)
*   **AI Model:** Google Gemini 2.0 Flash
*   **UI Components:** Shadcn UI (built on Radix UI)
*   **Form Management:** React Hook Form (v7.54.2) with Zod (v3.24.2) for validation
*   **Backend Services:** Firebase (potential for database, auth, etc.)
*   **State Management/Data Fetching:** @tanstack/react-query (v5.66.0)

## Features

*   **Case File Summarizer:** AI-powered summarization of legal case files.
*   **Judgment Order Generator:** AI-assisted generation of judgment orders.
*   **User-friendly Interface:** Web-based UI for easy interaction with AI tools.
*   **Themeable:** Includes light/dark mode toggle.

## Getting Started

### Prerequisites

*   **Node.js:** (LTS version, e.g., >=18.x or >=20.x recommended)
*   **npm** (or yarn/pnpm)
*   **Google AI API Key:** You will need an API key for Google AI services (Gemini). This should be configured in your environment.
*   **Firebase Configuration:** If using Firebase, you'll need to set up a Firebase project and obtain the necessary configuration details.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
    (or `yarn install` / `pnpm install`)

3.  **Set up environment variables:**
    Create a `.env.local` file in the root of the project and add your API keys and other environment-specific configurations. For example:
    ```env
    # Google AI API Key
    GOOGLE_API_KEY=your_google_api_key_here

    # Firebase Configuration (if applicable)
    # NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
    # NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
    # ... other Firebase config variables
    ```
    *Note: The exact variable names for Firebase might differ based on the project's setup.*

### Running the Development Server

1.  **Start the Next.js application:**
    The application will typically run on `http://localhost:9002`.
    ```bash
    npm run dev
    ```

2.  **Start the Genkit AI services:**
    This runs the Genkit flows defined in `src/ai/dev.ts`.
    ```bash
    npm run genkit:dev
    ```
    Or, to watch for changes in AI flows:
    ```bash
    npm run genkit:watch
    ```

## Building for Production

To create a production build:
```bash
npm run build
```
This will generate an optimized version of your application in the `.next` folder. You can then start the production server using `npm start`.

## Scripts

The `package.json` file contains several scripts for development and maintenance:

*   `npm run dev`: Starts the Next.js development server with Turbopack on port 9002.
*   `npm run genkit:dev`: Starts the Genkit development server.
*   `npm run genkit:watch`: Starts the Genkit development server and watches for file changes.
*   `npm run build`: Builds the application for production.
*   `npm run start`: Starts the Next.js production server (after building).
*   `npm run lint`: Runs Next.js ESLint checks.
*   `npm run typecheck`: Runs TypeScript type checking.

## Project Structure

Here's a high-level overview of the key directories:

*   `src/app/`: Contains the Next.js pages and layouts (App Router).
    *   `src/app/judgment-generator/`: UI and actions for the judgment generator feature.
    *   `src/app/summarizer/`: UI and actions for the case summarizer feature.
*   `src/components/`: Shared UI components.
    *   `src/components/features/`: Components specific to features (e.g., forms).
    *   `src/components/layout/`: Layout components (e.g., AppShell, ThemeProvider).
    *   `src/components/ui/`: General-purpose UI elements (buttons, cards, etc.), likely from Shadcn UI.
*   `src/ai/`: Contains the AI logic and Genkit flow definitions.
    *   `src/ai/flows/`: Specific AI flows like `case-file-summarizer.ts` and `judgment-order-generator.ts`.
    *   `src/ai/genkit.ts`: Genkit plugin configuration.
*   `src/lib/`: Utility functions and shared library code.
*   `public/`: Static assets.
*   `docs/`: Contains documentation files like `blueprint.md`.

## Configuration

*   **Next.js:** `next.config.ts`
*   **Tailwind CSS:** `tailwind.config.ts`, `postcss.config.mjs`
*   **TypeScript:** `tsconfig.json`
*   **Environment Variables:** `.env.local` (create this file for your API keys and sensitive information)

## Contributing

(Details to be added if contributions are open. For now, this section is a placeholder.)

We welcome contributions! Please follow these steps:
1. Fork the repository.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

## License

(To be determined. For now, this section is a placeholder. Consider adding an MIT or other open-source license if applicable.)

Distributed under the MIT License. See `LICENSE` file for more information (if one is created).
```
