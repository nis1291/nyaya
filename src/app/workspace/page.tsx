import { WorkspaceLayout } from "@/components/features/workspace/workspace-layout";

export default function WorkspacePage() {
  return (
     <div>
        <div className="mb-4">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Case Workspace</h1>
            <p className="text-muted-foreground mt-1">
                A unified interface to upload, summarize, and draft judgments for your case files.
            </p>
        </div>
        <WorkspaceLayout />
    </div>
  );
}
