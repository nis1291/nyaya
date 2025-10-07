"use client";

import * as React from "react";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, Loader2, FileText } from "lucide-react";
import { handleSummarize } from "@/app/summarizer/actions";
import { type WorkspaceState } from "./workspace-layout";

export type FileUploaderState = {
  name: string | null;
  dataUri: string;
  text: string;
  geminiFileUri?: string; // URI from Gemini File API
  isLargeFile?: boolean; // Flag to indicate if using File API
};

interface FileUploaderProps {
  onFileSelect: (state: FileUploaderState) => void;
  workspaceState: WorkspaceState;
  dispatch: React.Dispatch<any>;
}

export function FileUploader({
  onFileSelect,
  workspaceState,
  dispatch,
}: FileUploaderProps) {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { isSummarizing } = workspaceState;

  React.useEffect(() => {
    // This is a workaround for Next.js app router build issues with pdf.js
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
    } catch (error) {
      console.error("Error setting pdf.js worker source:", error);
    }
  }, []);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const { name, type } = file;
    const fileSizeMB = file.size / (1024 * 1024);
    const isLargeFile = fileSizeMB > 5; // Use File API for files > 5MB

    try {
      let text = "";
      let dataUri = "";
      let geminiFileUri = undefined;

      if (type === "application/pdf" && isLargeFile) {
        // Use Gemini File API for large PDFs
        toast({
          title: "Uploading Large File",
          description: "Uploading to Gemini File API for optimal processing...",
        });

        const formData = new FormData();
        formData.append('file', file);
        
        const { handleFileUpload } = await import('@/app/workspace/upload-actions');
        const result = await handleFileUpload(formData);
        
        if (!result.success || !result.file) {
          throw new Error(result.error || 'Upload failed');
        }
        
        geminiFileUri = result.file.uri;
        
        toast({
          title: "Upload Complete",
          description: `${name} uploaded successfully (${fileSizeMB.toFixed(1)} MB)`,
        });
      } else {
        // Use data URI for smaller files
        const reader = new FileReader();
        dataUri = await new Promise<string>((resolve, reject) => {
          reader.onload = (loadEvent) => resolve(loadEvent.target?.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        // For non-PDF types that we want to extract text from on the client-side
        if (type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
          const arrayBuffer = await file.arrayBuffer();
          const { value } = await mammoth.extractRawText({ arrayBuffer });
          text = value;
        } else if (type === "text/plain") {
          text = await file.text();
        } else if (type !== "application/pdf") {
          toast({
            title: "Unsupported File Type",
            description: "This file type is not supported for client-side text extraction. Sending file directly to AI.",
          });
        }
        
        toast({
          title: "File Loaded",
          description: `${name} is ready to be processed.`,
        });
      }

      onFileSelect({ name, dataUri, text, geminiFileUri, isLargeFile });
    } catch (error) {
      console.error("Error reading file:", error);
      toast({
        title: "Error Reading File",
        description: error instanceof Error ? error.message : "Could not read or process the selected file.",
        variant: "destructive",
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const onSummarize = async () => {
    const { dataUri, text, name, geminiFileUri, isLargeFile } = workspaceState.file;
    if (!name) {
      toast({
        title: "No file selected",
        description: "Please upload a document first.",
        variant: "destructive",
      });
      return;
    }

    dispatch({ type: "SET_IS_SUMMARIZING", payload: true });
    dispatch({ type: "SET_SUMMARY_STATE", payload: { result: undefined, errors: undefined } });

    const formData = new FormData();
    // Use Gemini File URI if available (for large files), otherwise use data URI
    const finalDataUri = geminiFileUri || dataUri || `data:text/plain;base64,${btoa(unescape(encodeURIComponent(text)))}`;
    formData.append("documentDataUri", finalDataUri);

    const resultState = await handleSummarize(workspaceState.summary, formData);

    dispatch({ type: 'SET_SUMMARY_STATE', payload: resultState });
    dispatch({ type: 'SYNC_ISSUES_FROM_SUMMARY' });
    dispatch({ type: 'SET_IS_SUMMARIZING', payload: false });

    if (resultState.errors) {
       toast({
        title: "Summarization Error",
        description: typeof resultState.errors === 'string' ? resultState.errors : "An unknown error occurred.",
        variant: "destructive",
      });
    } else if (resultState.result) {
        toast({
        title: "Summarization Complete",
        description: "The document has been successfully summarized using " + (isLargeFile ? "Gemini's native vision capabilities" : "inline processing") + ".",
      });
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Case File</CardTitle>
        <CardDescription>Upload a document to begin.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <Input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,.docx,.txt"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="mr-2 h-5 w-5" />
          Upload Document
        </Button>
        {workspaceState.file.name && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground p-2 border rounded-md">
            <FileText className="h-5 w-5 text-primary" />
            <span className="truncate">{workspaceState.file.name}</span>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={onSummarize}
          disabled={!workspaceState.file.name || isSummarizing}
          className="w-full"
        >
          {isSummarizing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Summarize
        </Button>
      </CardFooter>
    </Card>
  );
}