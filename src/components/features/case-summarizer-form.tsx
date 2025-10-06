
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
import { UploadCloud, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import * as pdfjsLib from "pdfjs-dist";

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
  const [documentDataUri, setDocumentDataUri] = React.useState<string>("");

    React.useEffect(() => {
    try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.js`;
    } catch (error) {
      console.error("Error setting pdf.js worker source:", error);
    }
  }, []);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === "text/plain" || file.type === "application/pdf") {
        try {
          const reader = new FileReader();
          reader.onload = (loadEvent) => {
            const dataUri = loadEvent.target?.result as string;
            setDocumentDataUri(dataUri);
            setFileName(file.name);
            toast({
              title: "File Loaded",
              description: `${file.name} has been loaded successfully.`,
              variant: "default",
            });
          };
          reader.readAsDataURL(file);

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
          description: "Please upload a .txt or .pdf file.",
          variant: "destructive",
        });
      }
      // Reset file input to allow re-uploading the same file
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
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
        variant: "default",
      });
    }
  }, [state, toast]);


  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="documentDataUri" value={documentDataUri} />
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl">Upload Document</CardTitle>
          <CardDescription>
            Upload a .txt or .pdf file. Scanned PDFs are supported via OCR.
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
              Upload .txt or .pdf File
            </Button>
            <Input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".txt,.pdf"
              onChange={handleFileChange}
            />
          </div>
          {fileName && (
            <p className="text-sm text-muted-foreground">Loaded file: {fileName}</p>
          )}
           {state.errors && typeof state.errors === 'object' && state.errors.documentDataUri && (
              <p className="text-sm text-destructive mt-1">{state.errors.documentDataUri.join(', ')}</p>
            )}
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
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>Overall Summary</AccordionTrigger>
                <AccordionContent>
                  <Textarea
                    value={state.result.summary}
                    readOnly
                    className="mt-2 min-h-[150px] bg-muted/30 text-sm leading-relaxed"
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Facts of the Case</AccordionTrigger>
                <AccordionContent>
                  <Textarea
                    value={state.result.facts}
                    readOnly
                    className="mt-2 min-h-[150px] bg-muted/30 text-sm leading-relaxed"
                  />
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="item-3">
                <AccordionTrigger>Complainant&apos;s Submissions</AccordionTrigger>
                <AccordionContent>
                  <Textarea
                    value={state.result.complainantSubmissions}
                    readOnly
                    className="mt-2 min-h-[150px] bg-muted/30 text-sm leading-relaxed"
                  />
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="item-4">
                <AccordionTrigger>Respondent&apos;s Submissions</AccordionTrigger>
                <AccordionContent>
                  <Textarea
                    value={state.result.respondentSubmissions}
                    readOnly
                    className="mt-2 min-h-[150px] bg-muted/30 text-sm leading-relaxed"
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-5">
                <AccordionTrigger>Rejoinder</AccordionTrigger>
                <AccordionContent>
                  <Textarea
                    value={state.result.rejoinder}
                    readOnly
                    className="mt-2 min-h-[100px] bg-muted/30 text-sm leading-relaxed"
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-6">
                <AccordionTrigger>Written Submissions</AccordionTrigger>
                <AccordionContent>
                  <Textarea
                    value={state.result.writtenSubmissions}
                    readOnly
                    className="mt-2 min-h-[100px] bg-muted/30 text-sm leading-relaxed"
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-7">
                <AccordionTrigger>Annexures & Evidence</AccordionTrigger>
                <AccordionContent>
                  <Textarea
                    value={state.result.annexures}
                    readOnly
                    className="mt-2 min-h-[100px] bg-muted/30 text-sm leading-relaxed"
                  />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-8">
                <AccordionTrigger>Issues for Determination</AccordionTrigger>
                <AccordionContent>
                  <Textarea
                    value={state.result.issues}
                    readOnly
                    className="mt-2 min-h-[100px] bg-muted/30 text-sm leading-relaxed"
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      )}
    </form>
  );
}
