import { AlertTriangle } from "lucide-react";

export function ResponsibleAiNotice({ context }: { context?: string }) {
  return (
    <div className="flex gap-3 rounded-xl border border-border bg-muted/50 p-4 text-xs leading-relaxed text-muted-foreground">
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
      <p>
        <span className="font-semibold text-foreground">Responsible AI notice.</span>{" "}
        {context ??
          "Atlas produces AI-generated drafts that can be incomplete or wrong."}{" "}
        Always review, edit and fact-check output before sending it, making a decision, or sharing
        it externally. Do not enter confidential, personal or regulated data you are not permitted
        to process. Anything marked <code>[confirm: …]</code> needs a human to verify it. Atlas
        supports your judgement — it does not replace it.
      </p>
    </div>
  );
}
