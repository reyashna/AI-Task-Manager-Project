import { createFileRoute } from "@tanstack/react-router";
import { buildPrompt, type AiRequest } from "@/lib/ai-prompts";

const MODEL = "openai/gpt-5.6-sol";

export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as AiRequest;
        if (!body?.mode) return new Response("Missing mode", { status: 400 });

        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const { system, user } = buildPrompt(body);
        const input: { role: string; content: string }[] = [{ role: "system", content: system }];
        if (body.mode === "chat") {
          for (const m of body.messages ?? []) input.push({ role: m.role, content: m.content });
        } else {
          input.push({ role: "user", content: user });
        }

        const upstream = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Lovable-API-Key": apiKey,
            "X-Lovable-AIG-SDK": "fetch",
          },
          body: JSON.stringify({
            model: MODEL,
            input,
            stream: true,
            reasoning: { effort: "low", summary: "auto" },
          }),
        });

        console.log("[ai] upstream status", upstream.status);
        if (!upstream.ok || !upstream.body) {
          const detail = await upstream.text().catch(() => "");
          const message =
            upstream.status === 429
              ? "Rate limit reached — please wait a moment and try again."
              : upstream.status === 402
                ? "AI credits exhausted. Add credits in your workspace settings to continue."
                : `AI request failed (${upstream.status}). ${detail.slice(0, 300)}`;
          return new Response(message, { status: upstream.status || 500 });
        }

        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        const reader = upstream.body.getReader();
        let buffer = "";

        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              for (;;) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";
                for (const line of lines) {
                  const trimmed = line.trim();
                  if (!trimmed.startsWith("data:")) continue;
                  const data = trimmed.slice(5).trim();
                  if (!data || data === "[DONE]") continue;
                  try {
                    const event = JSON.parse(data);
                    if (event.type === "response.output_text.delta" && event.delta) {
                      controller.enqueue(encoder.encode(event.delta as string));
                    }
                  } catch {
                    /* ignore partial frames */
                  }
                }
              }
              controller.close();
            } catch (e) {
              controller.error(e);
            }
          },
          cancel(reason) {
            return reader.cancel(reason);
          },
        });


        return new Response(stream, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-cache",
          },
        });
      },
    },
  },
});
