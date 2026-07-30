import { useCallback, useRef, useState } from "react";
import type { AiRequest } from "./ai-prompts";

export function useAiStream() {
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setLoading(false);
  }, []);

  const run = useCallback(async (req: AiRequest, onDelta?: (full: string) => void) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setError(null);
    setOutput("");

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const message = await res.text().catch(() => "");
        throw new Error(message || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setOutput(full);
        onDelta?.(full);
      }
      if (!full.trim()) {
        setError("The assistant returned an empty response. Try rephrasing your input.");
      }
      return full;
    } catch (e) {
      if ((e as Error).name === "AbortError") return "";
      setError((e as Error).message || "Something went wrong.");
      return "";
    } finally {
      setLoading(false);
      controllerRef.current = null;
    }
  }, []);

  return { output, setOutput, loading, error, run, stop };
}
