// Poster wing: poster.madindz.eu.org opens Poster inside MADINDZ.
// No separate product, no external publishing from here.
export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405, headers: { allow: "GET, HEAD" } });
    }
    return Response.redirect("https://madindz.eu.org/#poster", 302);
  },
};
