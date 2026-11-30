const DEFAULT_UPSTREAM = "https://habit-tracker-api-iota.vercel.app";

function upstreamBase(env) {
  const raw = env?.API_UPSTREAM || DEFAULT_UPSTREAM;
  return raw.replace(/\/+$/, "");
}

async function proxyToApi(request, env) {
  const url = new URL(request.url);
  const apiPath = url.pathname.slice("/__api".length) || "/";
  const target = `${upstreamBase(env)}${apiPath}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");

  const init = {
    method: request.method,
    headers,
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  const upstreamResponse = await fetch(target, init);
  const outHeaders = new Headers(upstreamResponse.headers);
  outHeaders.delete("access-control-allow-origin");
  outHeaders.delete("access-control-allow-credentials");
  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: outHeaders,
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/__api" || url.pathname.startsWith("/__api/")) {
      try {
        return await proxyToApi(request, env);
      } catch (e) {
        return new Response(
          JSON.stringify({ detail: `API proxy error: ${e?.message || "unknown"}` }),
          { status: 502, headers: { "content-type": "application/json" } },
        );
      }
    }

    try {
      if (url.pathname === "/" || url.pathname === "/index.html") {
        return await env.ASSETS.fetch(new Request(new URL("/heytick.html", url.origin), request));
      }

      let response = await env.ASSETS.fetch(request);

      const habitEdit = url.pathname.match(/^\/habits\/\d+\/edit\/?$/);
      const habitDetail = url.pathname.match(/^\/habits\/\d+\/?$/);
      if ((habitEdit || habitDetail) && response.status === 404) {
        const candidates = habitEdit
          ? ["/habits/_/edit.html", "/habits/_/edit/index.html"]
          : ["/habits/_.html", "/habits/_/index.html"];
        for (const candidate of candidates) {
          const rewritten = await env.ASSETS.fetch(new Request(new URL(candidate, url.origin), request));
          if (rewritten.status === 200) {
            response = rewritten;
            break;
          }
        }
      }

      if (response.status === 404 && !url.pathname.includes(".")) {
        let cleanPath = url.pathname;
        if (cleanPath.endsWith("/")) {
          cleanPath += "index.html";
        } else {
          cleanPath += ".html";
        }

        const htmlReq = new Request(new URL(cleanPath, url.origin), request);
        response = await env.ASSETS.fetch(htmlReq);
      }

      if (response.status === 404) {
        const notFoundReq = new Request(new URL("/404.html", url.origin), request);
        const notFoundResponse = await env.ASSETS.fetch(notFoundReq);
        if (notFoundResponse.status === 200) {
          return new Response(notFoundResponse.body, {
            ...notFoundResponse,
            status: 404,
          });
        }
      }

      return response;
    } catch (e) {
      return new Response("Error serving asset: " + e.message, { status: 500 });
    }
  },
};
