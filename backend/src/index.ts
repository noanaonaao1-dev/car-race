export interface Env {
  DB: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // Daily Seed
    if (path === "/api/seed") {
      const today = new Date().toISOString().split('T')[0];
      return new Response(JSON.stringify({ seed: today }), {
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    // Leaderboard
    if (path === "/api/leaderboard") {
      if (request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT name, score FROM leaderboard ORDER BY score DESC LIMIT 10"
        ).all();
        return new Response(JSON.stringify(results), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
        });
      }

      if (request.method === "POST") {
        const { name, score } = await request.json();
        await env.DB.prepare(
          "INSERT INTO leaderboard (name, score) VALUES (?, ?)"
        ).bind(name, score).run();
        return new Response("OK", {
          headers: { "Access-Control-Allow-Origin": "*" },
        });
      }
    }

    // CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    return new Response("Not Found", { status: 404 });
  },
};
