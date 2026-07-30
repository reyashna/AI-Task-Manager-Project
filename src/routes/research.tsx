import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Compass, Sparkles, Square } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-header";
import { ResponsibleAiNotice } from "@/components/responsible-ai";
import { AiOutput } from "@/components/ai-output";
import { useAiStream } from "@/lib/use-ai-stream";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant — Atlas" },
      {
        name: "description",
        content:
          "Summarise topics or pasted articles into decision-ready briefings with insights, recommendations and facts to verify.",
      },
      { property: "og:title", content: "AI Research Assistant — Atlas" },
      {
        property: "og:description",
        content: "Decision-ready briefings with clear separation of sourced facts and background knowledge.",
      },
    ],
  }),
  component: ResearchPage,
});

function ResearchPage() {
  const { output, setOutput, loading, error, run, stop } = useAiStream();
  const [fields, setFields] = useState({
    topic: "",
    audience: "Internal leadership team",
    depth: "Standard brief",
    source: "",
  });
  const set = (k: string, v: string) => setFields((f) => ({ ...f, [k]: v }));

  return (
    <PageShell>
      <PageHeader
        eyebrow="AI Tool"
        title="AI Research Assistant"
        description="Summarise a topic or a pasted article into a briefing with insights, recommendations and a verification checklist."
        icon={<Compass className="size-5" />}
      />
      <ResponsibleAiNotice context="Atlas has no live web access and can be out of date — treat every claim as unverified." />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-panel space-y-4 p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Research brief</h2>
          <div className="space-y-1.5">
            <Label htmlFor="topic">Topic or question</Label>
            <Input
              id="topic"
              placeholder="What should we consider before adopting a 4-day week?"
              value={fields.topic}
              onChange={(e) => set("topic", e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="audience">Audience</Label>
              <Input
                id="audience"
                value={fields.audience}
                onChange={(e) => set("audience", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Depth</Label>
              <Select value={fields.depth} onValueChange={(v) => set("depth", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Quick scan", "Standard brief", "Deep dive"].map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="source">Source material (optional)</Label>
            <Textarea
              id="source"
              rows={10}
              placeholder="Paste an article, report extract or internal document…"
              value={fields.source}
              onChange={(e) => set("source", e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => run({ mode: "research", fields })}
              disabled={loading || !fields.topic.trim()}
            >
              <Sparkles className="size-4" />
              {output ? "Re-run research" : "Build briefing"}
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
          filename="research-brief.md"
          emptyHint="Enter a topic, optionally paste source material, and Atlas will produce a structured briefing."
        />
      </div>
    </PageShell>
  );
}
