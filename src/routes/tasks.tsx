import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ListChecks, Plus, Trash2 } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-header";
import { CATEGORIES, useTasks, type Task } from "@/lib/tasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Task Board — Atlas" },
      {
        name: "description",
        content:
          "Capture, categorise and complete your work tasks, then hand them to the AI planner for a time-boxed schedule.",
      },
      { property: "og:title", content: "Task Board — Atlas" },
      {
        property: "og:description",
        content: "A clean task board with categories, priorities and completion tracking.",
      },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  const { tasks, hydrated, addTask, toggleTask, removeTask } = useTasks();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("Work");
  const [priority, setPriority] = useState<Task["priority"]>("Medium");
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState("All");

  const filtered = useMemo(
    () => tasks.filter((t) => filter === "All" || t.category === filter),
    [tasks, filter],
  );
  const open = filtered.filter((t) => !t.done);
  const done = filtered.filter((t) => t.done);

  const submit = () => {
    if (!title.trim()) return;
    addTask({ title: title.trim(), category, priority, due: due || undefined });
    setTitle("");
    setDue("");
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Workspace"
        title="Task Board"
        description="Capture work as it lands, organise it by category and priority, then send it to the AI planner."
        icon={<ListChecks className="size-5" />}
      />

      <section className="surface-panel space-y-4 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto] sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="task">New task</Label>
            <Input
              id="task"
              value={title}
              placeholder="What needs doing?"
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as Task["priority"])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["High", "Medium", "Low"].map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="due">Due</Label>
            <Input id="due" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
          <Button onClick={submit} disabled={!title.trim()}>
            <Plus className="size-4" /> Add
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {["All", ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === c
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <TaskList
          heading={`Open (${open.length})`}
          tasks={open}
          empty={hydrated ? "Nothing open in this category." : "Loading…"}
          onToggle={toggleTask}
          onRemove={removeTask}
        />
        <TaskList
          heading={`Completed (${done.length})`}
          tasks={done}
          empty="No completed tasks yet."
          onToggle={toggleTask}
          onRemove={removeTask}
        />
      </div>
    </PageShell>
  );
}

function TaskList({
  heading,
  tasks,
  empty,
  onToggle,
  onRemove,
}: {
  heading: string;
  tasks: Task[];
  empty: string;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <section className="surface-panel p-4 sm:p-5">
      <h2 className="mb-3 text-sm font-semibold">{heading}</h2>
      {!tasks.length && <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>}
      <ul className="space-y-2">
        {tasks.map((t) => (
          <li
            key={t.id}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-2.5"
          >
            <Checkbox checked={t.done} onCheckedChange={() => onToggle(t.id)} aria-label="Toggle task" />
            <div className="min-w-0">
              <p
                className={`truncate text-sm font-medium ${t.done ? "text-muted-foreground line-through" : "text-foreground"}`}
              >
                {t.title}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary" className="text-[10px]">
                  {t.category}
                </Badge>
                <Badge
                  variant={t.priority === "High" ? "destructive" : "outline"}
                  className="text-[10px]"
                >
                  {t.priority}
                </Badge>
                {t.due && <span className="text-[11px] text-muted-foreground">Due {t.due}</span>}
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onRemove(t.id)} aria-label="Delete task">
              <Trash2 className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
