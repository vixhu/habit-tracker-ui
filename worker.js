export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. API Route Handler (Database and Backend logic goes here)
    if (url.pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ error: "Not implemented yet" }), {
        status: 501,
        headers: { "content-type": "application/json" }
      });
    }

    // 2. Serve Static Assets (Next.js out directory)
    try {
      // First, attempt to fetch the exact asset requested
      let response = await env.ASSETS.fetch(request);
      
      // If not found, and it's a clean URL without an extension (like /register)
      // Next.js static export generates .html files, so we try appending .html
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

      if (response.status === 404 && !url.pathname.includes('.')) {
        let cleanPath = url.pathname;
        if (cleanPath.endsWith('/')) {
          cleanPath += 'index.html';
        } else {
          cleanPath += '.html';
        }
        
        const htmlReq = new Request(new URL(cleanPath, url.origin), request);
        response = await env.ASSETS.fetch(htmlReq);
      }

      // If STILL not found, serve Next.js 404 page if it exists
      if (response.status === 404) {
        const notFoundReq = new Request(new URL("/404.html", url.origin), request);
        const notFoundResponse = await env.ASSETS.fetch(notFoundReq);
        if (notFoundResponse.status === 200) {
          return new Response(notFoundResponse.body, { 
            ...notFoundResponse, 
            status: 404 
          });
        }
      }

      return response;
    } catch (e) {
      return new Response("Error serving asset: " + e.message, { status: 500 });
    }
  }
};
