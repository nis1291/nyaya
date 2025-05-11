
"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { useActionState } from "react";
import { handleGenerateJudgment, type GenerateJudgmentFormState } from "@/app/judgment-generator/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertCircle, CheckCircle, Scale, ClipboardCopy, BookOpenCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const initialState: GenerateJudgmentFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      Generate Judgment Order
    </Button>
  );
}

export function JudgmentGeneratorForm() {
  const [state, formAction] = useActionState(handleGenerateJudgment, initialState);
  const { toast } = useToast();
  
  React.useEffect(() => {
    if (state.errors && typeof state.errors === 'string') {
      toast({
        title: "Generation Error",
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
        title: "Generation Successful",
        description: "The draft judgment order has been generated.",
        variant: "default",
      });
    }
  }, [state, toast]);

  const handleCopyToClipboard = () => {
    if (state.result?.draftJudgmentOrder) {
      navigator.clipboard.writeText(state.result.draftJudgmentOrder)
        .then(() => {
          toast({
            title: "Copied to Clipboard",
            description: "The draft judgment order has been copied.",
          });
        })
        .catch(err => {
          console.error("Failed to copy text: ", err);
          toast({
            title: "Copy Failed",
            description: "Could not copy the text to clipboard.",
            variant: "destructive",
          });
        });
    }
  };

  return (
    <form action={formAction} className="space-y-6">
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl">Input Case Details</CardTitle>
          <CardDescription>
            Provide the validated case summary, judicial insights, and applicable legal provisions for the AI to consider.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="caseSummary" className="text-lg font-medium">Validated Case Summary</Label>
            <Textarea
              id="caseSummary"
              name="caseSummary"
              placeholder="Paste the validated case summary here..."
              className="mt-2 min-h-[150px] text-sm leading-relaxed border-input focus:ring-primary"
              required
              defaultValue={state.formData?.caseSummary || ""}
            />
            {state.errors && typeof state.errors === 'object' && state.errors.caseSummary && (
              <p className="text-sm text-destructive mt-1">{state.errors.caseSummary.join(', ')}</p>
            )}
          </div>
          <div>
            <Label htmlFor="judicialInsights" className="text-lg font-medium">Judicial Insights, Focus Areas &amp; Preliminary Observations</Label>
            <Textarea
              id="judicialInsights"
              name="judicialInsights"
              placeholder="Enter any specific judicial insights, focus areas, or preliminary observations to be applied..."
              className="mt-2 min-h-[150px] text-sm leading-relaxed border-input focus:ring-primary"
              required
              defaultValue={state.formData?.judicialInsights || ""}
            />
             {state.errors && typeof state.errors === 'object' && state.errors.judicialInsights && (
              <p className="text-sm text-destructive mt-1">{state.errors.judicialInsights.join(', ')}</p>
            )}
          </div>
          <div>
            <Label htmlFor="applicableStatutesAndPrecedents" className="text-lg font-medium">
              <BookOpenCheck className="inline-block mr-2 h-5 w-5 text-primary" />
              Applicable Statutory Provisions &amp; Judge-Provided Precedents
            </Label>
            <Textarea
              id="applicableStatutesAndPrecedents"
              name="applicableStatutesAndPrecedents"
              placeholder="Enter applicable statutory provisions and any judge-provided precedents here (exclusive legal basis)..."
              className="mt-2 min-h-[150px] text-sm leading-relaxed border-input focus:ring-primary"
              required
              defaultValue={state.formData?.applicableStatutesAndPrecedents || ""}
            />
             {state.errors && typeof state.errors === 'object' && state.errors.applicableStatutesAndPrecedents && (
              <p className="text-sm text-destructive mt-1">{state.errors.applicableStatutesAndPrecedents.join(', ')}</p>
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
             <Scale className="mr-2 h-6 w-6 text-accent" /> AI Generated Draft Judgment Order
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="draftJudgmentOrder" className="text-lg font-medium">Draft Judgment Order</Label>
              <Textarea
                id="draftJudgmentOrder"
                value={state.result.draftJudgmentOrder}
                readOnly
                className="mt-2 min-h-[300px] bg-muted/30 text-sm leading-relaxed whitespace-pre-wrap"
              />
            </div>
          </CardContent>
           <CardFooter className="flex justify-end">
            <Button variant="outline" onClick={handleCopyToClipboard}>
              <ClipboardCopy className="mr-2 h-4 w-4" />
              Copy to Clipboard
            </Button>
          </CardFooter>
        </Card>
      )}
    </form>
  );
}
