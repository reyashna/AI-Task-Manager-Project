import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Bot, MessagesSquare, RotateCcw, Send, Square, User } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-header";
import { ResponsibleAiNotice } from "@/components/responsible-ai";
import { useAiStream } from "@/lib/use-ai-stream";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Atlas Chat — AI Workplace Assistant" },
      {
        name: "description",
        content:
          "Chat with Atlas, an AI workplace assistant that helps you draft, plan, summarise and think through work problems.",
      },
      { property: "og:title", content: "Atlas Chat — AI Workplace Assistant" },
      {
        property: "og:description",
        content: "An interactive AI assistant for everyday workplace questions and drafting.",
      },
    ],
  }),
  component: ChatPage,
});

type Msg = { role: "user" | "assistant"; content: string };

const KEY = "atlas-chat";

const SUGGESTIONS = [
  "Help me push back politely on an unrealistic deadline",
  "How do I structure a 30-minute project kickoff?",
  "Turn these bullet points into a status update",
  "What questions should I ask in a vendor review?",
];

function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState("");
  const { loading, error, run, stop } = useAiStream();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setMessages(JSON.parse(raw) as Msg[]);
    } catch {
      /* ignore */
    }
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const persist = (next: Msg[]) => {
    setMessages(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: trimmed }];
    persist(next);
    setInput("");
    setStreaming("");
    const full = await run({ mode: "chat", messages: next }, (partial) => setStreaming(partial));
    setStreaming("");
    if (full) persist([...next, { role: "assistant", content: full }]);
    inputRef.current?.focus();
  };

  const reset = () => {
    persist([]);
    setStreaming("");
    inputRef.current?.focus();
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="AI Tool"
        title="Atlas Chat"
        description="An interactive workplace assistant for drafting, planning and thinking out loud. Your conversation stays in this browser."
        icon={<MessagesSquare className="size-5" />}
      />
      <ResponsibleAiNotice context="Chat replies are generated and may be confidently wrong." />

      <section className="surface-panel flex h-[62vh] min-h-[440px] flex-col">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-4 py-3">
          <p className="truncate text-sm font-semibold">Conversation</p>
          <Button variant="ghost" size="sm" onClick={reset} disabled={!messages.length}>
            <RotateCcw className="size-4" /> New conversation
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {!messages.length && !streaming && (
            <div className="mx-auto max-w-md space-y-4 py-8 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
                <Bot className="size-6" />
              </div>
              <p className="text-sm text-muted-foreground">
                Ask Atlas anything about your work day. Try one of these:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-border bg-secondary px-3 py-1.5 text-xs text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <MessageRow key={i} role={m.role} content={m.content} />
          ))}
          {loading && <MessageRow role="assistant" content={streaming || "_Thinking…_"} />}
          {error && (
            <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-border p-3">
          <div className="flex items-end gap-2">
            <Textarea
              ref={inputRef}
              rows={2}
              value={input}
              placeholder="Message Atlas…  (Enter to send, Shift+Enter for a new line)"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              className="min-h-[52px] resize-none"
            />
            {loading ? (
              <Button variant="outline" size="icon" onClick={stop} aria-label="Stop">
                <Square className="size-4" />
              </Button>
            ) : (
              <Button
                size="icon"
                onClick={() => void send(input)}
                disabled={!input.trim()}
                aria-label="Send message"
              >
                <Send className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}

function MessageRow({ role, content }: Msg) {
  const isUser = role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : ""}`}>
      {!isUser && (
        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
          <Bot className="size-4" />
        </div>
      )}
      <div className={`min-w-0 max-w-[85%] ${isUser ? "order-first" : ""}`}>
        {isUser ? (
          <p className="whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
            {content}
          </p>
        ) : (
          <div className="ai-prose">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
      {isUser && (
        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
          <User className="size-4" />
        </div>
      )}
    </div>
  );
}
