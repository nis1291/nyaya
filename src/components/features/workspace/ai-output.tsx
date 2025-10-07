"use client";

import * as React from "react";
import { type WorkspaceState } from "./workspace-layout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ClipboardCopy, Loader2, Scale, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { DocumentQa } from "./document-qa";
import { handleRefineJudgment } from "@/app/workspace/actions";

interface AiOutputProps {
  workspaceState: WorkspaceState;
  dispatch: React.Dispatch<any>;
}

const SummarySkeleton = () => (
  <div className="space-y-4">
    <Skeleton className="h-8 w-1/3" />
    <Skeleton className="h-20 w-full" />
    <Skeleton className="h-8 w-1/3" />
    <Skeleton className="h-20 w-full" />
    <Skeleton className="h-8 w-1/3" />
    <Skeleton className="h-20 w-full" />
  </div>
)

const RefineSection = ({ workspaceState, dispatch }: AiOutputProps) => {
    const [instruction, setInstruction] = React.useState("");
    const { toast } = useToast();
    const { summary, judgment, judicialInsights, applicableStatutesAndPrecedents, isRefining } = workspaceState;

    const onRefine = async () => {
        if (!instruction) {
            toast({ title: "Instruction missing", description: "Please enter an instruction to refine the draft.", variant: "destructive" });
            return;
        }

        dispatch({ type: "SET_IS_REFINING", payload: true });

        try {
            const result = await handleRefineJudgment({
                caseSummary: Object.values(summary.result || {}).join("\n\n"),
                judicialInsights,
                applicableStatutesAndPrecedents,
                finalizedIssues: workspaceState.finalizedIssues,
                previousDraft: judgment.result?.draftJudgmentOrder || "",
                refinementInstruction: instruction,
            });
            dispatch({ type: 'SET_JUDGMENT_STATE', payload: { result: { draftJudgmentOrder: result.refinedDraftJudgmentOrder } } });
            setInstruction("");
        } catch (error) {
             toast({ title: "Refinement Error", description: error instanceof Error ? error.message : "An unknown error occurred.", variant: "destructive" });
        } finally {
            dispatch({ type: "SET_IS_REFINING", payload: false });
        }
    };

    return (
        <div className="mt-6 border-t pt-4">
            <h4 className="font-semibold text-md mb-2 flex items-center"><Sparkles className="mr-2 h-5 w-5 text-accent" /> Refine Draft</h4>
            <Textarea
                placeholder="e.g., 'Make the analysis of Issue #2 more elaborate.' or 'Rephrase the final order to be more direct.'"
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                className="mb-2"
                rows={3}
            />
            <Button onClick={onRefine} disabled={isRefining} size="sm">
                {isRefining ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Refine
            </Button>
        </div>
    )
}


export function AiOutput({ workspaceState, dispatch }: AiOutputProps) {
    const { summary, judgment, file, qa } = workspaceState;
    const { toast } = useToast();
    const isSummarizing = workspaceState.isSummarizing;
    
    const handleCopyToClipboard = (text: string, subject: string) => {
        if (text) {
          navigator.clipboard.writeText(text)
            .then(() => {
              toast({
                title: "Copied to Clipboard",
                description: `The ${subject} has been copied.`,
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
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>AI Output</CardTitle>
        <CardDescription>
            View AI-generated summaries, drafts, and answers here.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
         <Tabs defaultValue="summary" className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="judgment">Judgment</TabsTrigger>
                <TabsTrigger value="qa">Q&A</TabsTrigger>
            </TabsList>
            <TabsContent value="summary" className="flex-1 min-h-0 mt-4">
                <ScrollArea className="h-full pr-4">
                    { !file.name && (
                         <div className="text-center text-muted-foreground pt-16">
                            <p>Upload a document and click &quot;Summarize&quot; to see the AI summary here.</p>
                        </div>
                    )}
                    { isSummarizing && <SummarySkeleton /> }
                    { summary.errors && (
                        <div className="text-center text-destructive-foreground bg-destructive/80 p-4 rounded-md">
                            <p>An error occurred during summarization. Please try again.</p>
                            <p className="text-xs mt-2">{typeof summary.errors === 'string' && summary.errors}</p>
                        </div>
                    )}
                    { summary.result && (
                        <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
                            <AccordionItem value="item-1">
                                <AccordionTrigger>Overall Summary</AccordionTrigger>
                                <AccordionContent>
                                <Textarea value={summary.result.summary} readOnly className="mt-2 min-h-[120px] bg-muted/30"/>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-2">
                                <AccordionTrigger>Facts of the Case</AccordionTrigger>
                                <AccordionContent>
                                <Textarea value={summary.result.facts} readOnly className="mt-2 min-h-[120px] bg-muted/30"/>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-3">
                                <AccordionTrigger>Complainant&apos;s Submissions</AccordionTrigger>
                                <AccordionContent>
                                <Textarea value={summary.result.complainantSubmissions} readOnly className="mt-2 min-h-[120px] bg-muted/30"/>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-4">
                                <AccordionTrigger>Respondent&apos;s Submissions</AccordionTrigger>
                                <AccordionContent>
                                <Textarea value={summary.result.respondentSubmissions} readOnly className="mt-2 min-h-[120px] bg-muted/30"/>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-5">
                                <AccordionTrigger>Rejoinder</AccordionTrigger>
                                <AccordionContent>
                                <Textarea value={summary.result.rejoinder} readOnly className="mt-2 min-h-[100px] bg-muted/30"/>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-6">
                                <AccordionTrigger>Written Submissions</AccordionTrigger>
                                <AccordionContent>
                                <Textarea value={summary.result.writtenSubmissions} readOnly className="mt-2 min-h-[100px] bg-muted/30"/>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-7">
                                <AccordionTrigger>Annexures &amp; Evidence</AccordionTrigger>
                                <AccordionContent>
                                <Textarea value={summary.result.annexures} readOnly className="mt-2 min-h-[100px] bg-muted/30"/>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-8">
                                <AccordionTrigger>Issues for Determination</AccordionTrigger>
                                <AccordionContent>
                                <Textarea value={summary.result.issues} readOnly className="mt-2 min-h-[100px] bg-muted/30"/>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    )}
                </ScrollArea>
            </TabsContent>
            <TabsContent value="judgment" className="flex-1 min-h-0 mt-4">
                 <ScrollArea className="h-full pr-4">
                     { judgment.errors && (
                        <div className="text-center text-destructive-foreground bg-destructive/80 p-4 rounded-md">
                            <p>An error occurred during judgment generation.</p>
                             <p className="text-xs mt-2">{typeof judgment.errors === 'string' && judgment.errors}</p>
                        </div>
                    )}
                    { workspaceState.isGenerating && (
                        <div className="space-y-4">
                            <Skeleton className="h-8 w-1/3" />
                            <Skeleton className="h-64 w-full" />
                        </div>
                    )}
                    { judgment.result && !workspaceState.isGenerating ? (
                        <div className="space-y-4">
                             <div className="flex justify-between items-center">
                                <h3 className="text-lg font-semibold flex items-center"><Scale className="mr-2 h-5 w-5 text-accent"/> AI Generated Draft Judgment</h3>
                                <Button variant="outline" size="sm" onClick={() => handleCopyToClipboard(judgment.result?.draftJudgmentOrder || '', "draft judgment")}>
                                    <ClipboardCopy className="mr-2 h-4 w-4" />
                                    Copy
                                </Button>
                             </div>
                             <Textarea
                                id="draftJudgmentOrder"
                                value={judgment.result.draftJudgmentOrder}
                                readOnly
                                className="min-h-[calc(100vh-28rem)] bg-muted/30 text-sm leading-relaxed whitespace-pre-wrap"
                            />
                            <RefineSection workspaceState={workspaceState} dispatch={dispatch} />
                        </div>
                    ) : (
                        !workspaceState.isGenerating &&
                        <div className="text-center text-muted-foreground pt-16">
                            <p>Fill in the Judicial Inputs and click &quot;Generate Judgment&quot; to see the draft order here.</p>
                        </div>
                    )}
                 </ScrollArea>
            </TabsContent>
             <TabsContent value="qa" className="flex-1 min-h-0 mt-4">
                <DocumentQa workspaceState={workspaceState} dispatch={dispatch} />
            </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
