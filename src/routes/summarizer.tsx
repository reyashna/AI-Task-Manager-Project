import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FileText, Sparkles, Square } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-header";
import { ResponsibleAiNotice } from "@/components/responsible-ai";
import { AiOutput } from "@/components/ai-output";
import { useAiStream } from "@/lib/use-ai-stream";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/summarizer")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summariser — Atlas" },
      {
        name: "description",
        content:
          "Turn long meeting notes into an executive summary with decisions, owners, action items and deadlines.",
      },
      { property: "og:title", content: "Meeting Notes Summariser — Atlas" },
      {
        property: "og:description",
        content: "Extract decisions, action items and deadlines from raw meeting notes.",
      },
    ],
  }),
  component: SummarizerPage,
});

function SummarizerPage() {
  const { output, setOutput, loading, error, run, stop } = useAiStream();
  const [fields, setFields] = useState({ title: "", attendees: "", notes: "" });
  const set = (k: string, v: string) => setFields((f) => ({ ...f, [k]: v }));
  const words = fields.notes.trim() ? fields.notes.trim().split(/\s+/).length : 0;

  return (
    <PageShell>
      <PageHeader
        eyebrow="AI Tool"
        title="Meeting Notes Summariser"
        description="Paste messy notes or a transcript. Get an accountable record: decisions, owners, deadlines and open risks."
        icon={<FileText className="size-5" />}
      />
      <ResponsibleAiNotice context="Summaries can drop nuance or mis-attribute an owner." />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-panel space-y-4 p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Meeting input</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="title">Meeting name</Label>
              <Input
                id="title"
                placeholder="Weekly leadership sync"
                value={fields.title}
                onChange={(e) => set("title", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="attendees">Attendees</Label>
              <Input
                id="attendees"
                placeholder="Sam, Priya, Dan"
                value={fields.attendees}
                onChange={(e) => set("attendees", e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="notes">Raw notes or transcript</Label>
              <span className="text-xs text-muted-foreground">{words} words</span>
            </div>
            <Textarea
              id="notes"
              rows={14}
              placeholder="Paste your notes here…"
              value={fields.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => run({ mode: "summary", fields })}
              disabled={loading || fields.notes.trim().length < 30}
            >
              <Sparkles className="size-4" />
              {output ? "Re-summarise" : "Summarise notes"}
            </Button>
            {loading && (
              <Button variant="outline" onClick={stop}>
                <Square className="size-4" /> Stop
              </Button>
            )}
          </div>
        </section>

        <AiOutput
          output={output}
          setOutput={setOutput}
          loading={loading}
          error={error}
          filename="meeting-summary.md"
          emptyHint="Paste at least a few sentences of notes to generate a structured summary with an action-item table."
        />
      </div>
    </PageShell>
  );
}
