import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutTemplate, Scale } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl">
          Welcome to NyayaMitra
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">
          Your AI-Powered Legal Assistant for RERA Cases.
        </p>
        <p className="mt-2 text-md text-muted-foreground">
          An integrated workspace for intelligent case summarization and judgment drafting.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-2">
        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-semibold text-primary">
              Case Workspace
            </CardTitle>
            <LayoutTemplate className="h-6 w-6 text-accent" />
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-4">
              Upload a case file to generate summaries, draft judgments, and interact with your document in a single, unified view.
            </CardDescription>
            <Link href="/workspace" passHref>
              <Button className="w-full" variant="default">
                Go to Workspace
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-semibold text-primary">
              Legacy Tools
            </CardTitle>
            <Scale className="h-6 w-6 text-accent" />
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-4">
              Access the original, separate summarizer and judgment generator pages. These are now deprecated.
            </CardDescription>
            <div className="flex gap-4">
              <Link href="/summarizer" passHref className="flex-1">
                <Button className="w-full" variant="outline">
                  Old Summarizer
                </Button>
              </Link>
              <Link href="/judgment-generator" passHref className="flex-1">
                <Button className="w-full" variant="outline">
                  Old Generator
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-10 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">About Secure Document Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            NyayaMitra is designed with data security in mind. While this demonstration focuses on AI capabilities, a production version would include robust, secure document storage and handling mechanisms to protect sensitive case information, ensuring compliance with data privacy regulations. For this version, documents are processed in memory for summarization and not stored persistently.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
