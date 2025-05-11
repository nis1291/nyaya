import { CaseSummarizerForm } from "@/components/features/case-summarizer-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SummarizerPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Case File Summarizer</h1>
        <p className="text-muted-foreground mt-1">
          Leverage AI to quickly summarize your case documents and extract key information relevant to RERA.
        </p>
      </div>
      
      <CaseSummarizerForm />

      <Card className="bg-accent/10 border-accent/30">
        <CardHeader>
          <CardTitle className="text-accent">How it Works</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-accent-foreground/80">
            1. Upload a plain text (.txt) file of your case document or paste the text directly into the editor.
            <br />
            2. Click &quot;Summarize Document&quot;.
            <br />
            3. Our AI, trained on RERA-specific contexts, will process the document.
            <br />
            4. Review the generated summary and extracted key details.
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}

