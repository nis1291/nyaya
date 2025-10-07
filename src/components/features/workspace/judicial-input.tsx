"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Scale } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { handleGenerateJudgment } from "@/app/judgment-generator/actions";
import { type WorkspaceState } from "./workspace-layout";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface JudicialInputProps {
  workspaceState: WorkspaceState;
  dispatch: React.Dispatch<any>;
}

export function JudicialInput({ workspaceState, dispatch }: JudicialInputProps) {
  const { toast } = useToast();

  React.useEffect(() => {
    async function fetchModels() {
      try {
        const response = await fetch('/api/claude-models');
        if (response.ok) {
          const models = await response.json();
          setAvailableModels(models);
        }
      } catch (error) {
        console.error('Failed to fetch Claude models:', error);
      }
    }
    if (aiProvider === 'claude') {
      fetchModels();
    }
  }, [aiProvider]);

  const {
    summary,
    judicialInsights,
    applicableStatutesAndPrecedents,
    finalizedIssues,
    isGenerating
  } = workspaceState;

  const [aiProvider, setAiProvider] = React.useState<'gemini' | 'claude'>('gemini');
  const [claudeModel, setClaudeModel] = React.useState('claude-3-5-sonnet-20241022');
  const [availableModels, setAvailableModels] = React.useState<any[]>([]);

  const onGenerate = async () => {
    if (!summary.result?.summary) {
        toast({
            title: "Missing Case Summary",
            description: "Please generate a summary before drafting a judgment.",
            variant: "destructive"
        });
        return;
    }
    if (!judicialInsights || !applicableStatutesAndPrecedents || !finalizedIssues) {
        toast({
            title: "Missing Judicial Inputs",
            description: "Please provide insights, statutes, and finalize the issues before generating.",
            variant: "destructive"
        });
        return;
    }

    dispatch({ type: "SET_IS_GENERATING", payload: true });
    dispatch({ type: "SET_JUDGMENT_STATE", payload: { result: undefined, errors: undefined } });

    const formData = new FormData();
    const fullSummary = Object.values(summary.result).join("\n\n");
    formData.append("caseSummary", fullSummary);
    formData.append("judicialInsights", judicialInsights);
    formData.append("applicableStatutesAndPrecedents", applicableStatutesAndPrecedents);
    formData.append("finalizedIssues", finalizedIssues);
    formData.append("aiProvider", aiProvider);
    if (aiProvider === 'claude') {
      formData.append("claudeModel", claudeModel);
    }

    const resultState = await handleGenerateJudgment(workspaceState.judgment, formData);

    dispatch({ type: "SET_JUDGMENT_STATE", payload: resultState });
    dispatch({ type: "SET_IS_GENERATING", payload: false });

    if (resultState.errors) {
       toast({
        title: "Judgment Generation Error",
        description: typeof resultState.errors === 'string' ? resultState.errors : "An unknown error occurred.",
        variant: "destructive",
      });
    } else if (resultState.result) {
        toast({
        title: "Judgment Generation Complete",
        description: "The draft judgment order has been generated.",
      });
    }

  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Judicial Inputs</CardTitle>
        <CardDescription>
          Provide your insights, observations, and applicable laws/precedents to inform the AI-generated judgment.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <ScrollArea className="h-full pr-4">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="finalizedIssues" className="text-base font-semibold">
                Issues for Determination <span className="text-destructive">*</span>
              </Label>
              <p className="text-sm text-muted-foreground">
                Edit, add, delete, or rephrase the legal issues that will be analyzed in the judgment. These issues will structure the legal analysis.
              </p>
              <Textarea
                id="finalizedIssues"
                placeholder="List the key legal and factual issues for determination..."
                value={finalizedIssues}
                onChange={(e) => dispatch({ type: 'SET_FINALIZED_ISSUES', payload: e.target.value })}
                className="min-h-[150px]"
              />
              {summary.result?.issues && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => dispatch({ type: 'SYNC_ISSUES_FROM_SUMMARY' })}
                  className="mt-2"
                >
                  Reset to AI-Generated Issues
                </Button>
              )}
            </div>
            <Separator />
            <div className="space-y-2">
            <Label htmlFor="judicialInsights">
                Judicial Insights &amp; Focus Areas
            </Label>
            <Textarea
                id="judicialInsights"
                placeholder="Enter specific judicial insights, focus areas, or preliminary observations to be applied..."
                className="min-h-[150px] text-sm"
                value={judicialInsights}
                onChange={(e) => dispatch({ type: "UPDATE_JUDICIAL_INSIGHTS", payload: e.target.value })}
            />
            </div>
            <div className="space-y-2">
            <Label htmlFor="applicableStatutes">
                Applicable Statutes &amp; Precedents
            </Label>
            <Textarea
                id="applicableStatutes"
                placeholder="Enter applicable statutory provisions and any judge-provided precedents here..."
                className="min-h-[150px] text-sm"
                value={applicableStatutesAndPrecedents}
                onChange={(e) => dispatch({ type: "UPDATE_STATUTES", payload: e.target.value })}
            />
            </div>
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <div className="space-y-4 w-full">
          <div className="space-y-2">
            <Label htmlFor="ai-provider">AI Provider</Label>
            <Select value={aiProvider} onValueChange={(value: 'gemini' | 'claude') => setAiProvider(value)}>
              <SelectTrigger id="ai-provider">
                <SelectValue placeholder="Select AI provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gemini">Google Gemini 2.5 Pro</SelectItem>
                <SelectItem value="claude">Anthropic Claude</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {aiProvider === 'claude' && (
            <div className="space-y-2">
              <Label htmlFor="claude-model">Claude Model</Label>
              <Select value={claudeModel} onValueChange={setClaudeModel}>
                <SelectTrigger id="claude-model">
                  <SelectValue placeholder="Select Claude model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="claude-3-5-sonnet-20241022">Claude 3.5 Sonnet (Recommended)</SelectItem>
                  <SelectItem value="claude-3-5-haiku-20241022">Claude 3.5 Haiku (Faster)</SelectItem>
                  <SelectItem value="claude-3-opus-20240229">Claude 3 Opus (Most Capable)</SelectItem>
                  {availableModels.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.display_name || model.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <Button
          onClick={onGenerate}
          disabled={isGenerating}
          className="w-full mt-4"
        >
          {isGenerating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Generate Judgment
        </Button>
      </CardFooter>
    </Card>
  );
}