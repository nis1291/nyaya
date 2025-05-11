
"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { useActionState } from "react";
import { handleSummarize, type SummarizeFormState } from "@/app/summarizer/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UploadCloud, ClipboardPaste, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const initialState: SummarizeFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      Summarize Document
    </Button>
  );
}

export function CaseSummarizerForm() {
  const [state, formAction] = useActionState(handleSummarize, initialState);
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [documentText, setDocumentText] = React.useState<string>("");

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === "text/plain") {
        try {
          const text = await file.text();
          setDocumentText(text);
          setFileName(file.name);
          toast({
            title: "File Loaded",
            description: `${file.name} has been loaded successfully.`,
            variant: "default",
          });
        } catch (error) {
          console.error("Error reading file:", error);
          toast({
            title: "Error Reading File",
            description: "Could not read the selected file.",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Invalid File Type",
          description: "Please upload a .txt file.",
          variant: "destructive",
        });
      }
      // Reset file input to allow re-uploading the same file
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setDocumentText(text);
      setFileName(null); // Clear file name if pasting
      toast({
        title: "Text Pasted",
        description: "Content pasted from clipboard.",
        variant: "default",
      });
    } catch (error) {
      console.error("Error pasting text:", error);
      toast({
        title: "Paste Error",
        description: "Could not paste text from clipboard.",
        variant: "destructive",
      });
    }
  };
  
  React.useEffect(() => {
    if (state.errors && typeof state.errors === 'string') {
      toast({
        title: "Summarization Error",
        description: state.errors,
        variant: "destructive",
      });
    } else if (state.errors && typeof state.errors === 'object') {
      // Handle field specific errors if any, though current action only returns general error string
       const errorMessages = Object.values(state.errors).flat().join("\n");
       if (errorMessages) {
        toast({
          title: "Validation Error",
          description: errorMessages,
          variant: "destructive",
        });
       }
    }
    if (state.result) {
       toast({
        title: "Summarization Successful",
        description: "The document has been summarized.",
        variant: "default", // 'default' often has a checkmark or similar positive indication
      });
    }
  }, [state, toast]);


  return (
    <form action={formAction} className="space-y-6">
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl">Upload or Paste Document</CardTitle>
          <CardDescription>
            Upload a .txt file or paste the text content of your case document below.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:flex-1"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloud className="mr-2 h-5 w-5" />
              Upload .txt File
            </Button>
            <Input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".txt"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="outline"
              className="w-full sm:flex-1"
              onClick={handlePaste}
            >
              <ClipboardPaste className="mr-2 h-5 w-5" />
              Paste Text
            </Button>
          </div>
          {fileName && (
            <p className="text-sm text-muted-foreground">Loaded file: {fileName}</p>
          )}
          <div>
            <Label htmlFor="documentText" className="text-lg font-medium">Document Text</Label>
            <Textarea
              id="documentText"
              name="documentText"
              value={documentText}
              onChange={(e) => setDocumentText(e.target.value)}
              placeholder="Paste your document text here or upload a file..."
              className="mt-2 min-h-[200px] text-sm leading-relaxed border-input focus:ring-primary"
              required
            />
             {state.errors && typeof state.errors === 'object' && state.errors.documentText && (
              <p className="text-sm text-destructive mt-1">{state.errors.documentText.join(', ')}</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <SubmitButton />
        </CardFooter>
      </Card>

      {state.errors && typeof state.errors === 'string' && (
        <Alert variant="destructive" className="mt-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.errors}</AlertDescription>
        </Alert>
      )}

      {state.result && (
        <Card className="mt-6 shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center text-primary">
              <CheckCircle className="mr-2 h-6 w-6 text-accent" /> AI Generated Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="summaryResult" className="text-lg font-medium">Case Summary</Label>
              <Textarea
                id="summaryResult"
                value={state.result.summary}
                readOnly
                className="mt-2 min-h-[150px] bg-muted/30 text-sm leading-relaxed"
              />
            </div>
            <div>
              <Label htmlFor="keyDetailsResult" className="text-lg font-medium">Key RERA Details</Label>
              <Textarea
                id="keyDetailsResult"
                value={state.result.keyDetails}
                readOnly
                className="mt-2 min-h-[150px] bg-muted/30 text-sm leading-relaxed"
              />
            </div>
          </CardContent>
        </Card>
      )}
    </form>
  );
}

