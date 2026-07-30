import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Sparkles, Square } from "lucide-react";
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

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — Atlas" },
      {
        name: "description",
        content:
          "Generate professional workplace emails in a formal, friendly or persuasive tone, then edit before sending.",
      },
      { property: "og:title", content: "Smart Email Generator — Atlas" },
      {
        property: "og:description",
        content: "Draft professional email in seconds with tone control and human review built in.",
      },
    ],
  }),
  component: EmailPage,
});

function EmailPage() {
  const { output, setOutput, loading, error, run, stop } = useAiStream();
  const [fields, setFields] = useState({
    recipient: "",
    relationship: "Colleague",
    tone: "Formal",
    length: "Concise",
    purpose: "",
  });

  const set = (k: string, v: string) => setFields((f) => ({ ...f, [k]: v }));

  return (
    <PageShell>
      <PageHeader
        eyebrow="AI Tool"
        title="Smart Email Generator"
        description="Turn a rough intention into a polished, on-tone business email — with a clear ask and no filler."
        icon={<Mail className="size-5" />}
      />
      <ResponsibleAiNotice context="Email drafts may misstate commitments, dates or names." />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-panel space-y-4 p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Brief</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="recipient">Recipient</Label>
              <Input
                id="recipient"
                placeholder="e.g. Priya, Head of Ops"
                value={fields.recipient}
                onChange={(e) => set("recipient", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="relationship">Relationship</Label>
              <Input
                id="relationship"
                value={fields.relationship}
                onChange={(e) => set("relationship", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Tone</Label>
              <Select value={fields.tone} onValueChange={(v) => set("tone", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Formal", "Friendly", "Persuasive", "Apologetic", "Direct"].map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Length</Label>
              <Select value={fields.length} onValueChange={(v) => set("length", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Very short", "Concise", "Detailed"].map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="purpose">What do you need to say?</Label>
            <Textarea
              id="purpose"
              rows={7}
              placeholder="Ask the ops team to move the launch review to next Thursday because QA needs two extra days."
              value={fields.purpose}
              onChange={(e) => set("purpose", e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => run({ mode: "email", fields })}
              disabled={loading || !fields.purpose.trim()}
            >
              <Sparkles className="size-4" />
              {output ? "Regenerate" : "Generate email"}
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
          filename="atlas-email.md"
          emptyHint="Fill in the brief and generate a draft. You can edit the result inline before copying it into your mail client."
        />
      </div>
    </PageShell>
  );
}
