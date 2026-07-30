import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/ping")({
  server: {
    handlers: {
      GET: async () => {
        const started = Date.now();
        const res = await fetch("https://example.com", { method: "GET" });
        return new Response(`status=${res.status} ms=${Date.now() - started}`);
      },
    },
  },
});
