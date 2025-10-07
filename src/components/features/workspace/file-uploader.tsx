
"use client";

import * as React from "react";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, Loader2, FileText, X } from "lucide-react";
import { handleSummarize } from "@/app/summarizer/actions";
import { type WorkspaceState } from "./workspace-layout";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export type FileUploaderState = {
  name: string | null;
  dataUri: string;
  text: string;
  geminiFileUri?: string; // URI from Gemini File API
  isLargeFile?: boolean; // Flag to indicate if using File API
};

export type MultiFileState = {
  id: string;
  name: string;
  dataUri?: string;
  text?: string;
  geminiFileUri?: string;
  isLargeFile: boolean;
  size: number;
  selected: boolean;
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
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
    } catch (error) {
      console.error("Error setting pdf.js worker source:", error);
    }
  }, []);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newFiles: MultiFileState[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const { name, type, size } = file;
      const fileSizeMB = size / (1024 * 1024);
      const isLargeFile = fileSizeMB > 20;

      try {
        let text = "";
        let dataUri = "";
        let geminiFileUri = undefined;

        if (type === "application/pdf" && isLargeFile) {
          toast({
            title: "Uploading Large File",
            description: `Uploading ${name} to Gemini File API...`,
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
            description: `${name} uploaded (${fileSizeMB.toFixed(1)} MB)`,
          });
        } else {
          const reader = new FileReader();
          dataUri = await new Promise<string>((resolve, reject) => {
            reader.onload = (loadEvent) => resolve(loadEvent.target?.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });

          if (type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
            const arrayBuffer = await file.arrayBuffer();
            const { value } = await mammoth.extractRawText({ arrayBuffer });
            text = value;
          } else if (type === "text/plain") {
            text = await file.text();
          }
        }

        newFiles.push({
          id: `${Date.now()}-${i}`,
          name,
          dataUri,
          text,
          geminiFileUri,
          isLargeFile,
          size,
          selected: true,
        });

      } catch (error) {
        console.error(`Error reading file ${name}:`, error);
        toast({
          title: "Error Reading File",
          description: `Failed to process ${name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          variant: "destructive",
        });
      }
    }

    if (newFiles.length > 0) {
      dispatch({ type: "ADD_FILES", payload: newFiles });
      
      // If this is the first file, also set it as the primary file
      if (!workspaceState.file.name && newFiles.length === 1) {
        const firstFile = newFiles[0];
        onFileSelect({
          name: firstFile.name,
          dataUri: firstFile.dataUri || "",
          text: firstFile.text || "",
          geminiFileUri: firstFile.geminiFileUri,
          isLargeFile: firstFile.isLargeFile,
        });
      }

      toast({
        title: "Files Loaded",
        description: `${newFiles.length} file(s) ready for processing.`,
      });
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileToggle = (fileId: string) => {
    dispatch({ type: "TOGGLE_FILE_SELECTION", payload: fileId });
  };

  const handleFileRemove = (fileId: string) => {
    dispatch({ type: "REMOVE_FILE", payload: fileId });
  };

  const onSummarize = async () => {
    const selectedFiles = workspaceState.files.filter(f => f.selected);
    
    if (selectedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please upload and select at least one document.",
        variant: "destructive",
      });
      return;
    }

    dispatch({ type: "SET_IS_SUMMARIZING", payload: true });
    dispatch({ type: "SET_SUMMARY_STATE", payload: { result: undefined, errors: undefined } });

    const formData = new FormData();
    
    // For multiple files, use Gemini File URIs or data URIs
    const fileUris = selectedFiles.map(file => 
      file.geminiFileUri || file.dataUri || `data:text/plain;base64,${btoa(unescape(encodeURIComponent(file.text || '')))}`
    );
    
    // Use the first file's URI as primary (for backward compatibility)
    formData.append("documentDataUri", fileUris[0]);
    
    // Add additional file URIs if multiple files
    if (fileUris.length > 1) {
      formData.append("additionalFileUris", JSON.stringify(fileUris.slice(1)));
    }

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
        description: `Successfully summarized ${selectedFiles.length} document(s) using Gemini's vision capabilities.`,
      });
    }
  };

  const selectedCount = workspaceState.files.filter(f => f.selected).length;
  const totalSize = workspaceState.files
    .filter(f => f.selected)
    .reduce((sum, f) => sum + f.size, 0);
  const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(1);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Case Files</CardTitle>
        <CardDescription>Upload PDFs up to 20MB (native vision) or 50MB (File API)</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <Input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,.docx,.txt"
          onChange={handleFileChange}
          multiple
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="mr-2 h-5 w-5" />
          Upload Documents
        </Button>

        {workspaceState.files.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{selectedCount} of {workspaceState.files.length} selected</span>
              {selectedCount > 0 && <span>{totalSizeMB} MB</span>}
            </div>
            <ScrollArea className="h-[200px] rounded-md border p-2">
              <div className="space-y-2">
                {workspaceState.files.map((file) => (
                  <div
                    key={file.id}
                    className={`flex items-center gap-2 p-2 rounded-md border transition-colors ${
                      file.selected ? 'bg-primary/10 border-primary' : 'bg-muted/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={file.selected}
                      onChange={() => handleFileToggle(file.id)}
                      className="h-4 w-4 cursor-pointer"
                    />
                    <FileText className="h-4 w-4 flex-shrink-0 text-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {(file.size / (1024 * 1024)).toFixed(1)} MB
                        </span>
                        {file.isLargeFile && (
                          <Badge variant="outline" className="text-xs">File API</Badge>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFileRemove(file.id)}
                      className="h-6 w-6 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={onSummarize}
          disabled={selectedCount === 0 || isSummarizing}
          className="w-full"
        >
          {isSummarizing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Summarize {selectedCount > 1 ? `${selectedCount} Documents` : 'Document'}
        </Button>
      </CardFooter>
    </Card>
  );
}
