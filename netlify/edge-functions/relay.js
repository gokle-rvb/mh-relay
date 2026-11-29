const ORIGIN = "https://mhyqpro.z94e.com";

export default async (request) => {
  const url = new URL(request.url);
  const target = ORIGIN + url.pathname + url.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("x-forwarded-for");
  headers.delete("x-real-ip");
  headers.delete("x-nf-client-connection-ip");

  let body = null;
  if (request.method !== "GET" && request.method !== "HEAD") {
    body = await request.arrayBuffer();
  }

  const resp = await fetch(target, {
    method: request.method,
    headers,
    body,
    redirect: "manual",
  });

  const out = new Headers(resp.headers);

  let cookies = [];
  if (typeof resp.headers.getSetCookie === "function") {
    cookies = resp.headers.getSetCookie();
  } else {
    const sc = resp.headers.get("set-cookie");
    if (sc) cookies = [sc];
  }

  if (cookies.length > 0) {
    out.delete("set-cookie");
    for (const c of cookies) {
      out.append("set-cookie", c.replace(/;\s*domain=[^;]+/gi, ""));
    }
  }

  out.set("cache-control", "no-store");
  return new Response(resp.body, { status: resp.status, headers: out });
};

export const config = { path: "/api/v1/*" };
