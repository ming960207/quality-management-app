"use client";

import { useState } from "react";
import { useFlow } from "@genkit-ai/next/client";
import { reportGenerator } from "@/ai/flows/report";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "./ui/label";
import { Loader2 } from "lucide-react";

export default function ReporterClient() {
  const [topic, setTopic] = useState("Product Model X-45");
  const [report, setReport] = useState("");
  const { flow, running } = useFlow(reportGenerator, {
    onSuccess: (output) => {
      setReport(output);
      const outputElement = document.getElementById("report-output");
      if (outputElement) {
        outputElement.innerHTML = output.replace(/\\n/g, '<br />');
      }
    },
    onError: (err) => {
       const outputElement = document.getElementById("report-output");
      if (outputElement) {
        outputElement.innerHTML = `<p class="text-destructive">An error occurred: ${err.message}</p>`;
      }
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const outputElement = document.getElementById("report-output");
    if (outputElement) {
      outputElement.innerHTML = `<div class="flex items-center gap-2 text-muted-foreground"><svg class="animate-spin h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg> Generating...</div>`;
    }
    await flow({ topic });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="report-topic">Report Topic</Label>
        <Textarea
          id="report-topic"
          placeholder="e.g. Product Model X-45"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          disabled={running}
        />
        <p className="text-xs text-muted-foreground">
          Enter the subject for the report generation.
        </p>
      </div>
      <Button type="submit" disabled={running || !topic} className="w-full">
        {running ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {running ? "Generating..." : "Generate Report"}
      </Button>
    </form>
  );
}
