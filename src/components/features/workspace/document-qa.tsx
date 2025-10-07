"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { useActionState } from "react";
import { type WorkspaceState } from "./workspace-layout";
import { handleDocumentQa, type DocumentQaMessage, type DocumentQaState } from "@/app/workspace/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, User, Bot, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

const initialState: DocumentQaState = {
  messages: [],
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
      <span className="sr-only">Send message</span>
    </Button>
  );
}

export function DocumentQa({ workspaceState, dispatch }: { workspaceState: WorkspaceState, dispatch: React.Dispatch<any> }) {
  const { file, qa } = workspaceState;
  const [state, formAction] = useActionState(handleDocumentQa, qa);
  const formRef = React.useRef<HTMLFormElement>(null);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  // State for the question input and loading status
  const [question, setQuestion] = React.useState("");
  const [isAsking, setIsAsking] = React.useState(false);

  React.useEffect(() => {
    dispatch({ type: "SET_QA_STATE", payload: state });
  }, [state, dispatch]);

  React.useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [qa.messages]);

  if (!file.name && workspaceState.files.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Please upload a document to start a Q&A session.</p>
      </div>
    );
  }

  const dataUri = file.dataUri || `data:text/plain;base64,${btoa(unescape(encodeURIComponent(file.text)))}`;

  // Function to handle submitting a question
  const onSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userMessage: DocumentQaMessage = {
      role: 'user',
      content: question,
    };

    dispatch({
      type: 'SET_QA_STATE',
      payload: {
        ...workspaceState.qa,
        messages: [...workspaceState.qa.messages, userMessage],
      },
    });

    setQuestion('');
    setIsAsking(true);

    const formData = new FormData();

    // Get all selected files
    const selectedFiles = workspaceState.files.filter(f => f.selected);
    const fileUris = selectedFiles.map(file => 
      file.geminiFileUri || file.dataUri || `data:text/plain;base64,${btoa(unescape(encodeURIComponent(file.text || '')))}`
    );

    // Use the first file as primary, rest as additional
    formData.append('documentDataUri', fileUris[0] || dataUri || '');
    if (fileUris.length > 1) {
      formData.append('additionalFileUris', JSON.stringify(fileUris.slice(1)));
    }
    formData.append('question', question);

    const result = await handleDocumentQa(workspaceState.qa, formData);

    setIsAsking(false);

    dispatch({
      type: 'SET_QA_STATE',
      payload: result,
    });

    if (result.errors) {
      toast({
        title: 'Error',
        description: typeof result.errors === 'string' ? result.errors : 'Failed to get answer',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="h-full flex flex-col">
      <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
        <div className="space-y-6">
          {qa.messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex items-start gap-4",
                message.role === "user" ? "justify-end" : ""
              )}
            >
              {message.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Bot className="h-5 w-5" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[80%] rounded-lg p-3 text-sm",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                )}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
               {message.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="mt-4">
        <form onSubmit={onSubmitQuestion} className="flex items-center gap-2">
          <Textarea
            name="question"
            placeholder="Ask a question about the document..."
            className="min-h-0 flex-1 resize-none"
            rows={1}
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={isAsking}
          />
          <SubmitButton />
        </form>
      </div>
    </div>
  );
}