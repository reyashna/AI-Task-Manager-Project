import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy, Download, Loader2, Pencil, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function AiOutput({
  output,
  setOutput,
  loading,
  error,
  emptyHint,
  filename = "atlas-output.md",
}: {
  output: string;
  setOutput: (v: string) => void;
  loading: boolean;
  error: string | null;
  emptyHint: string;
  filename?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([output], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="surface-panel flex min-h-[420px] flex-col">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold">AI output</h2>
          <p className="truncate text-xs text-muted-foreground">Editable — refine before you use it</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {output && (
            <>
              <Button variant="ghost" size="icon" onClick={() => setEditing((e) => !e)} aria-label="Toggle edit">
                {editing ? <Eye className="size-4" /> : <Pencil className="size-4" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={copy} aria-label="Copy output">
                {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={download} aria-label="Download output">
                <Download className="size-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {error && (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        )}

        {!output && !error && (
          <div className="grid h-full min-h-[300px] place-items-center text-center">
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Atlas is thinking…
              </div>
            ) : (
              <p className="max-w-xs text-sm text-muted-foreground">{emptyHint}</p>
            )}
          </div>
        )}

        {output &&
          (editing ? (
            <Textarea
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              className="min-h-[380px] resize-y font-mono text-xs"
            />
          ) : (
            <div className="ai-prose">
              <ReactMarkdown>{output}</ReactMarkdown>
              {loading && <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-primary align-middle" />}
            </div>
          ))}
      </div>
    </section>
  );
}
