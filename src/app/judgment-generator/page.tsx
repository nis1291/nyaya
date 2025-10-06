import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import Link from "next/link";

export default function OldJudgmentGeneratorPage() {
  return (
    <div className="space-y-8 flex flex-col items-center justify-center h-full">
      <Card className="max-w-xl text-center shadow-lg">
        <CardHeader>
          <div className="mx-auto bg-primary/10 p-3 rounded-full">
            <AlertCircle className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="mt-4 text-2xl">This Page is Deprecated</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-base">
            The Judgment Generator has been integrated into our new, unified Workspace to provide a more seamless workflow. Please use the Workspace for all new judgment drafting.
          </CardDescription>
        </CardContent>
        <CardContent>
           <Link href="/workspace" passHref>
              <Button>
                Go to Workspace
              </Button>
            </Link>
        </CardContent>
      </Card>
    </div>
  );
}
