import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  FileText,
  LayoutDashboard,
  Mail,
  MessagesSquare,
  Timer,
} from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-header";
import { ResponsibleAiNotice } from "@/components/responsible-ai";
import { useTasks } from "@/lib/tasks";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Atlas Dashboard — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "One workspace for AI-assisted email, meeting summaries, task planning, research and chat — with your task board built in.",
      },
      { property: "og:title", content: "Atlas — AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content: "Automate everyday workplace writing, planning and research with reviewable AI drafts.",
      },
    ],
  }),
  component: Dashboard,
});

const TOOLS = [
  {
    to: "/email",
    icon: Mail,
    title: "Smart Email Generator",
    body: "Formal, friendly or persuasive drafts with a single clear ask.",
  },
  {
    to: "/summarizer",
    icon: FileText,
    title: "Meeting Notes Summariser",
    body: "Decisions, owners, deadlines and risks pulled out of raw notes.",
  },
  {
    to: "/planner",
    icon: CalendarClock,
    title: "AI Task Planner",
    body: "Prioritised, time-boxed schedules built from your task board.",
  },
  {
    to: "/research",
    icon: Compass,
    title: "AI Research Assistant",
    body: "Decision-ready briefings with a what-to-verify checklist.",
  },
  {
    to: "/chat",
    icon: MessagesSquare,
    title: "Atlas Chat",
    body: "An interactive assistant for anything else in your work day.",
  },
] as const;

function Dashboard() {
  const { tasks, toggleTask } = useTasks();
  const open = tasks.filter((t) => !t.done);
  const completed = tasks.length - open.length;
  const highPriority = open.filter((t) => t.priority === "High").length;
  const pct = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <PageShell>
      <PageHeader
        eyebrow="AI Workplace Productivity Assistant"
        title="Good to see you — here's your workspace"
        description="Atlas automates the repetitive writing, planning and summarising around your real work, and always hands the final decision back to you."
        icon={<LayoutDashboard className="size-5" />}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Timer className="size-4" />} label="Open tasks" value={String(open.length)} />
        <StatCard
          icon={<CheckCircle2 className="size-4" />}
          label="Completed"
          value={`${completed} (${pct}%)`}
        />
        <StatCard
          icon={<ArrowRight className="size-4" />}
          label="High priority"
          value={String(highPriority)}
        />
      </div>

      <section className="surface-panel p-4 sm:p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold">Today's focus</h2>
            <p className="truncate text-xs text-muted-foreground">
              Your next open tasks — tick them off as you go
            </p>
          </div>
          <Link
            to="/tasks"
            className="shrink-0 text-xs font-medium text-primary hover:underline"
          >
            View all tasks
          </Link>
        </div>
        <Progress value={pct} className="my-4" />
        <ul className="space-y-2">
          {open.slice(0, 4).map((t) => (
            <li
              key={t.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border px-3 py-2.5"
            >
              <Checkbox checked={false} onCheckedChange={() => toggleTask(t.id)} aria-label="Complete task" />
              <span className="truncate text-sm">{t.title}</span>
              <Badge variant={t.priority === "High" ? "destructive" : "secondary"} className="text-[10px]">
                {t.priority}
              </Badge>
            </li>
          ))}
          {!open.length && (
            <li className="py-6 text-center text-sm text-muted-foreground">
              Nothing open — add tasks on the task board.
            </li>
          )}
        </ul>
      </section>

      <div>
        <h2 className="mb-3 text-sm font-semibold">AI tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {TOOLS.map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="surface-panel group flex flex-col gap-3 p-5 transition-colors hover:border-primary/50"
            >
              <div className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <tool.icon className="size-5" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold">{tool.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{tool.body}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary">
                Open <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      <ResponsibleAiNotice />
    </PageShell>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="surface-panel grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-4">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-display text-xl font-bold">{value}</p>
      </div>
    </div>
  );
}
