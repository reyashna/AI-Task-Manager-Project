import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/ping")({
  server: {
    handlers: {
      GET: async () => {
        const started = Date.now();
        const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Lovable-API-Key": process.env.LOVABLE_API_KEY ?? "",
          },
          body: JSON.stringify({
            model: "openai/gpt-5.6-sol",
            input: [{ role: "user", content: "hi" }],
            stream: true,
          }),
        });
        const text = await res.text();
        return new Response(`status=${res.status} ms=${Date.now() - started} len=${text.length}\n${text.slice(0, 300)}`);
      },
    },
  },
});
