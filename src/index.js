const ROOMS_CSV = [
  "name,capacity,available",
  "標準雙人房,2,2",
  "景觀雙人房,2,1",
  "家庭四人房,4,0"
].join("\n");

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/rooms.csv") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method Not Allowed", {
          status: 405,
          headers: { Allow: "GET, HEAD" }
        });
      }

      return new Response(request.method === "HEAD" ? null : ROOMS_CSV, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
