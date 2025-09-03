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
            1. Upload a plain text (.txt) or PDF file of your case document. Scanned PDFs are supported.
            <br />
            2. Click &quot;Summarize Document&quot;.
            <br />
            3. Our AI will process the document using OCR if needed.
            <br />
            4. Review the generated structured summary and extracted key details.
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
