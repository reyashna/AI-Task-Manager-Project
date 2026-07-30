import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarClock, Sparkles, Square, ListPlus } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-header";
import { ResponsibleAiNotice } from "@/components/responsible-ai";
import { AiOutput } from "@/components/ai-output";
import { useAiStream } from "@/lib/use-ai-stream";
import { useTasks } from "@/lib/tasks";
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

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Task Planner — Atlas" },
      {
        name: "description",
        content:
          "Prioritise your task list and get a realistic, time-boxed daily or weekly schedule.",
      },
      { property: "og:title", content: "AI Task Planner — Atlas" },
      {
        property: "og:description",
        content: "Eisenhower-style prioritisation and time-boxed planning for busy professionals.",
      },
    ],
  }),
  component: PlannerPage,
});

function PlannerPage() {
  const { output, setOutput, loading, error, run, stop } = useAiStream();
  const { tasks } = useTasks();
  const [fields, setFields] = useState({
    horizon: "Today",
    hours: "09:00–17:00",
    constraints: "",
    tasks: "",
  });
  const set = (k: string, v: string) => setFields((f) => ({ ...f, [k]: v }));

  const importTasks = () => {
    const open = tasks
      .filter((t) => !t.done)
      .map((t) => `- ${t.title} (${t.category}, ${t.priority} priority${t.due ? `, due ${t.due}` : ""})`)
      .join("\n");
    set("tasks", open || "");
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="AI Tool"
        title="AI Task Planner"
        description="Turn a messy backlog into a prioritised, time-boxed plan that fits the hours you actually have."
        icon={<CalendarClock className="size-5" />}
      />
      <ResponsibleAiNotice context="Estimated durations are suggestions, not commitments." />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-panel space-y-4 p-4 sm:p-5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <h2 className="truncate text-sm font-semibold">Planning input</h2>
            <Button variant="outline" size="sm" onClick={importTasks}>
              <ListPlus className="size-4" /> Import my tasks
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Horizon</Label>
              <Select value={fields.horizon} onValueChange={(v) => set("horizon", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Today", "Tomorrow", "This week"].map((h) => (
                    <SelectItem key={h} value={h}>
                      {h}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hours">Working hours</Label>
              <Input id="hours" value={fields.hours} onChange={(e) => set("hours", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="constraints">Constraints & energy pattern</Label>
            <Input
              id="constraints"
              placeholder="Standup at 09:30, sharpest before noon, hard stop 16:30"
              value={fields.constraints}
              onChange={(e) => set("constraints", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tasks">Tasks</Label>
            <Textarea
              id="tasks"
              rows={10}
              placeholder={"- Finish budget deck\n- Review 3 PRs\n- Call supplier about delay"}
              value={fields.tasks}
              onChange={(e) => set("tasks", e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => run({ mode: "planner", fields })}
              disabled={loading || !fields.tasks.trim()}
            >
              <Sparkles className="size-4" />
              {output ? "Re-plan" : "Build my plan"}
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
          filename="atlas-plan.md"
          emptyHint="Add tasks (or import them from your task board) to get a prioritised schedule with time blocks."
        />
      </div>
    </PageShell>
  );
}
