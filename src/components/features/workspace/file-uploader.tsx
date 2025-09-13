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
  const [isSummarizing, setIsSummarizing] = React.useState(false);

  React.useEffect(() => {
    // Setting workerSrc for pdf.js
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
  }, []);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const { name, type } = file;

    try {
      let text = "";
      let dataUri = "";
      
      const reader = new FileReader();

      if (type === "application/pdf") {
        dataUri = await new Promise<string>((resolve, reject) => {
            reader.onload = (loadEvent) => resolve(loadEvent.target?.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });

      } else if (type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") { // DOCX
        const arrayBuffer = await file.arrayBuffer();
        const { value } = await mammoth.extractRawText({ arrayBuffer });
        text = value;
      } else if (type === "text/plain") { // TXT
        text = await file.text();
      } else {
        toast({
          title: "Invalid File Type",
          description: "Please upload a .pdf, .docx, or .txt file.",
          variant: "destructive",
        });
        return;
      }

      onFileSelect({ name, dataUri, text });
      toast({
        title: "File Loaded",
        description: `${name} is ready to be processed.`,
      });
    } catch (error) {
      console.error("Error reading file:", error);
      toast({
        title: "Error Reading File",
        description: "Could not read or process the selected file.",
        variant: "destructive",
      });
    } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const onSummarize = async () => {
    const { dataUri, text, name } = workspaceState.file;
    if (!name) {
      toast({
        title: "No file selected",
        description: "Please upload a document first.",
        variant: "destructive",
      });
      return;
    }

    setIsSummarizing(true);
    dispatch({ type: "SET_SUMMARY_STATE", payload: { result: undefined, errors: undefined } });

    const formData = new FormData();
    // For PDF, we send the data URI. For others, we send the extracted text as a crafted data URI.
    const finalDataUri = dataUri || `data:text/plain;base64,${btoa(text)}`;
    formData.append("documentDataUri", finalDataUri);
    
    // Using handleSummarize action directly
    const resultState = await handleSummarize(workspaceState.summary, formData);

    dispatch({ type: "SET_SUMMARY_STATE", payload: resultState });

    setIsSummarizing(false);

    if (resultState.errors) {
       toast({
        title: "Summarization Error",
        description: typeof resultState.errors === 'string' ? resultState.errors : "An unknown error occurred.",
        variant: "destructive",
      });
    } else if (resultState.result) {
        toast({
        title: "Summarization Complete",
        description: "The document has been successfully summarized.",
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
