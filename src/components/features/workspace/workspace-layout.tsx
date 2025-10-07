"use client";

import * as React from "react";
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from "react-resizable-panels";
import {
  FileUploader,
  type FileUploaderState,
  type MultiFileState,
} from "./file-uploader";
import { AiOutput } from "./ai-output";
import { JudicialInput } from "./judicial-input";
import type { SummarizeFormState } from "@/app/summarizer/actions";
import type { GenerateJudgmentFormState } from "@/app/judgment-generator/actions";
import type { DocumentQaState } from "@/app/workspace/types";

// Placeholder types, assuming these are defined elsewhere
type SummarizeCaseFileOutput = any;
type JudgmentState = any;

export type WorkspaceState = {
  file: FileUploaderState;
  files: MultiFileState[];
  summary: SummarizeFormState;
  judgment: GenerateJudgmentFormState;
  qa: DocumentQaState;
  judicialInsights: string;
  applicableStatutesAndPrecedents: string;
  isSummarizing: boolean;
  isGenerating: boolean;
  isRefining: boolean;
  finalizedIssues: string; // Added for editable issues
};

type WorkspaceAction =
  | { type: "SET_FILE"; payload: FileUploaderState }
  | { type: "ADD_FILES"; payload: MultiFileState[] }
  | { type: "REMOVE_FILE"; payload: string }
  | { type: "TOGGLE_FILE_SELECTION"; payload: string }
  | { type: "SET_SUMMARY_STATE"; payload: SummarizeFormState }
  | { type: "SET_JUDGMENT_STATE"; payload: GenerateJudgmentFormState }
  | { type: "SET_QA_STATE"; payload: DocumentQaState }
  | { type: "UPDATE_JUDICIAL_INSIGHTS"; payload: string }
  | { type: "UPDATE_STATUTES"; payload: string }
  | { type: "SET_IS_SUMMARIZING"; payload: boolean }
  | { type: "SET_IS_GENERATING"; payload: boolean }
  | { type: "SET_IS_REFINING"; payload: boolean }
  | { type: 'SET_FINALIZED_ISSUES'; payload: string } // Action for setting finalized issues
  | { type: 'SYNC_ISSUES_FROM_SUMMARY' }; // Action to sync issues from summary

const initialState: WorkspaceState = {
  file: {
    name: null,
    dataUri: "",
    text: "",
  },
  files: [],
  summary: {},
  judgment: {},
  qa: { messages: [] },
  judicialInsights: "",
  applicableStatutesAndPrecedents: "",
  isSummarizing: false,
  isGenerating: false,
  isRefining: false,
  finalizedIssues: "", // Initialized finalizedIssues
};

function workspaceReducer(
  state: WorkspaceState,
  action: WorkspaceAction
): WorkspaceState {
  switch (action.type) {
    case "SET_FILE":
      // When a single file is set, clear existing multi-files and reset to default state
      return { ...initialState, file: action.payload, files: [] };
    case "ADD_FILES":
      // Add new files to the existing list, preventing duplicates based on name
      const newFiles = action.payload.filter(
        (newFile) => !state.files.some((existingFile) => existingFile.name === newFile.name)
      );
      return { ...state, files: [...state.files, ...newFiles] };
    case "REMOVE_FILE":
      // Remove a file by its name
      return { ...state, files: state.files.filter((file) => file.name !== action.payload) };
    case "TOGGLE_FILE_SELECTION":
      // Toggle the selected status of a file by its name
      return {
        ...state,
        files: state.files.map((file) =>
          file.name === action.payload ? { ...file, selected: !file.selected } : file
        ),
      };
    case "SET_SUMMARY_STATE":
      return { ...state, summary: action.payload };
    case "SET_JUDGMENT_STATE":
        return { ...state, judgment: action.payload };
    case "SET_QA_STATE":
      return { ...state, qa: action.payload };
    case "UPDATE_JUDICIAL_INSIGHTS":
      return { ...state, judicialInsights: action.payload };
    case "UPDATE_STATUTES":
      return { ...state, applicableStatutesAndPrecedents: action.payload };
    case "SET_IS_SUMMARIZING":
      return { ...state, isSummarizing: action.payload };
    case "SET_IS_GENERATING":
      return { ...state, isGenerating: action.payload };
    case "SET_IS_REFINING":
      return { ...state, isRefining: action.payload };
    case 'SET_FINALIZED_ISSUES':
        return { ...state, finalizedIssues: action.payload };
      case 'SYNC_ISSUES_FROM_SUMMARY':
        return { ...state, finalizedIssues: state.summary.result?.issues || '' };
      default:
        return state;
  }
}

export function WorkspaceLayout() {
  const [state, dispatch] = React.useReducer(workspaceReducer, initialState);

  // This handler is for the single file uploader.
  // For multi-file uploads, the FileUploader component itself will handle dispatching ADD_FILES.
  const handleFileSelect = (fileState: FileUploaderState) => {
    dispatch({ type: "SET_FILE", payload: fileState });
  };

  return (
    <PanelGroup direction="horizontal" className="h-[calc(100vh-10rem)] w-full">
      <Panel defaultSize={25} minSize={20}>
        <div className="h-full p-1">
          <FileUploader
            onFileSelect={handleFileSelect}
            workspaceState={state}
            dispatch={dispatch}
            isMultiFile={true} // Explicitly enable multi-file upload
          />
        </div>
      </Panel>
      <PanelResizeHandle className="w-2 bg-transparent hover:bg-muted transition-colors rounded-md" />
      <Panel defaultSize={50} minSize={30}>
        <div className="h-full p-1">
          <AiOutput workspaceState={state} dispatch={dispatch} />
        </div>
      </Panel>
      <PanelResizeHandle className="w-2 bg-transparent hover:bg-muted transition-colors rounded-md" />
      <Panel defaultSize={25} minSize={20}>
        <div className="h-full p-1">
          <JudicialInput workspaceState={state} dispatch={dispatch} />
        </div>
      </Panel>
    </PanelGroup>
  );
}