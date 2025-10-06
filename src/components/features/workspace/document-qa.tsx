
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

  if (!file.name) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Please upload a document to start a Q&A session.</p>
      </div>
    );
  }

  const dataUri = file.dataUri || `data:text/plain;base64,${btoa(unescape(encodeURIComponent(file.text)))}`;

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
        <form
          ref={formRef}
          action={(formData) => {
            formAction(formData);
            formRef.current?.reset();
          }}
          className="flex items-center gap-2"
        >
          <input type="hidden" name="documentDataUri" value={dataUri} />
          <Textarea
            name="question"
            placeholder="Ask a question about the document..."
            className="min-h-0 flex-1 resize-none"
            rows={1}
            required
          />
          <SubmitButton />
        </form>
      </div>
    </div>
  );
}
