import { JudgmentGeneratorForm } from "@/components/features/judgment-generator-form";
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function JudgmentGeneratorPage() {
  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Judgment Order Generator</h1>
        <p className="text-muted-foreground mt-1">
          Utilize AI to draft complex judgment orders by incorporating case summaries, judicial insights, and applicable legal provisions.
        </p>
      </div>
      
      <JudgmentGeneratorForm />

      <Card className="bg-accent/10 border-accent/30">
        <CardHeader>
          <CardTitle className="text-accent">Drafting Assistance</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-accent-foreground/80">
            1. Input a validated case summary that contains all key details and arguments.
            <br />
            2. Provide any additional judicial insights, focus areas, or specific legal frameworks to guide the AI.
            <br />
            3. Enter the applicable statutory provisions and any judge-provided precedents. This forms the exclusive legal basis.
            <br />
            4. Click &quot;Generate Judgment Order&quot;.
            <br />
            5. The AI will produce a draft judgment. Review and modify it as necessary. The generated text can be copied.
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
