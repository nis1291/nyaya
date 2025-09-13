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
} from "./file-uploader";
import { AiOutput } from "./ai-output";
import { JudicialInput } from "./judicial-input";
import { handleSummarize, type SummarizeFormState } from "@/app/summarizer/actions";
import { handleGenerateJudgment, type GenerateJudgmentFormState } from "@/app/judgment-generator/actions";

export type WorkspaceState = {
  file: FileUploaderState;
  summary: SummarizeFormState;
  judgment: GenerateJudgmentFormState;
  judicialInsights: string;
  applicableStatutesAndPrecedents: string;
};

type WorkspaceAction =
  | { type: "SET_FILE"; payload: FileUploaderState }
  | { type: "SET_SUMMARY_STATE"; payload: SummarizeFormState }
  | { type: "SET_JUDGMENT_STATE"; payload: GenerateJudgmentFormState }
  | { type: "UPDATE_JUDICIAL_INSIGHTS"; payload: string }
  | { type: "UPDATE_STATUTES"; payload: string };

const initialState: WorkspaceState = {
  file: {
    name: null,
    dataUri: "",
    text: "",
  },
  summary: {},
  judgment: {},
  judicialInsights: "",
  applicableStatutesAndPrecedents: "",
};

function workspaceReducer(
  state: WorkspaceState,
  action: WorkspaceAction
): WorkspaceState {
  switch (action.type) {
    case "SET_FILE":
      return { ...initialState, file: action.payload }; // Reset everything on new file
    case "SET_SUMMARY_STATE":
      return { ...state, summary: action.payload };
    case "SET_JUDGMENT_STATE":
        return { ...state, judgment: action.payload };
    case "UPDATE_JUDICIAL_INSIGHTS":
      return { ...state, judicialInsights: action.payload };
    case "UPDATE_STATUTES":
      return { ...state, applicableStatutesAndPrecedents: action.payload };
    default:
      return state;
  }
}

export function WorkspaceLayout() {
  const [state, dispatch] = React.useReducer(workspaceReducer, initialState);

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
          />
        </div>
      </Panel>
      <PanelResizeHandle className="w-2 bg-transparent hover:bg-muted transition-colors rounded-md" />
      <Panel defaultSize={50} minSize={30}>
        <div className="h-full p-1">
          <AiOutput workspaceState={state} />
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
