/**
 * Dev-only: tries the framing rules in Chrome against the built site. Not a deploy gate
 * (scripts/check-frame-headers.mjs is the part that runs on every deploy).
 *
 *   node scripts/audit-frame.mjs      needs out/ (npm run build) and Chrome
 *
 * SM Supports' Projects page (https://smsupports.com) shows the live site in a sandboxed
 * iframe, and no other site may frame it. The site is served by `wrangler pages dev`,
 * because only that applies public/_headers and runs functions/ the way Pages does; on
 * this Mac it 404s /products/* and /services/* (CLAUDE.md), so the test stays off them.
 *
 * 1. Headers. Public pages, the 404 included, send the frame-ancestors policy and no
 *    X-Frame-Options. Files (text, XML, scripts, images, video) and everything under /api
 *    are closed to every frame: for /api, the Function's own answers and the 404 an
 *    unknown path falls through to.
 * 2. Framing. A page holding SM Supports' iframe, sandbox attribute and all, is opened at
 *    three addresses. At https://smsupports.com the site loads in it. At
 *    https://www.smsupports.com and at a real second local server it is refused. /api and
 *    files are refused at all of them. The two smsupports.com pages are answered here and
 *    never fetched, so the browser sees the real origin with nothing set up on this machine.
 * 3. A framed visit isn't counted. Inside the allowed frame, after a tap, a scroll, a key
 *    and a press on a Call link: no gtag stub, no dataLayer, no Tawk, no request to any
 *    other host, and no Live chat row in the phone menu. The same page opened normally
 *    does ask for gtag.js and Tawk, does queue phone_click and does show the row, which
 *    is what proves the test would notice.
 * 4. Contact actions leave the frame (FrameGuard). Inside the allowed frame, at phone and
 *    desktop width with the form scrolled into view, WhatsApp, Call and email links and the
 *    contact form's Send each open the page on the real site in a new tab, a link to a file
 *    opens that file, nothing is sent to /api/contact, Turnstile doesn't load, and the frame
 *    stays where it was. A link to another page still opens in the frame. window.open is
 *    replaced by a recorder there, so no tab really opens.
 *
 * Nothing leaves this machine: every request to another host is recorded and aborted.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import { launchBrowser, newPage } from "./lib/browser.mjs";

const ALLOWED = "https://smsupports.com";
const NOT_ALLOWED = "https://www.smsupports.com";
const FRAME_POLICY = `frame-ancestors 'self' ${ALLOWED}`;
/** The Projects page's iframe, as SM Supports writes it. */
const SANDBOX = "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox";
const TRACKERS = /googletagmanager|google-analytics|doubleclick|googleadservices|tawk\.to/;
/** What Chrome reports when frame-ancestors or X-Frame-Options stopped the frame. */
const REFUSED_BY_HEADERS = "net::ERR_BLOCKED_BY_RESPONSE";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let failures = 0;
function expect(ok, label, detail = "") {
  if (!ok) failures += 1;
  console.log(`${ok ? "ok  " : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
}

if (!fs.existsSync("out/index.html")) {
  console.error("audit-frame: out/ is missing. Run npm run build first.");
  process.exit(1);
}

/** One file of a type from out/, as a URL path. */
const firstIn = (dir, pattern) => {
  const name = fs.readdirSync(`out/${dir}`).find((file) => pattern.test(file));
  return name ? `/${dir}/${encodeURIComponent(name)}` : null;
};
const FILES = [
  "/robots.txt",
  "/llms.txt",
  "/sitemap.xml",
  "/sw.js",
  "/About%20Al%20Arabia%20Carpets.webp",
  firstIn("_next/static/chunks", /\.js$/),
  firstIn("video", /\.mp4$/),
  firstIn("icons", /\.svg$/),
].filter(Boolean);

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

// --- The site, as Pages serves it --------------------------------------------------
const port = await freePort();
const site = `http://127.0.0.1:${port}`;
const wrangler = spawn(
  "node_modules/.bin/wrangler",
  ["pages", "dev", "out", "--ip", "127.0.0.1", "--port", String(port), "--inspector-port", String(await freePort())],
  { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" } }
);
let wranglerLog = "";
wrangler.stdout.on("data", (chunk) => (wranglerLog += chunk));
wrangler.stderr.on("data", (chunk) => (wranglerLog += chunk));

let browser;
let otherServer;
async function cleanUp() {
  await browser?.close().catch(() => {});
  otherServer?.closeAllConnections();
  otherServer?.close();
  wrangler.kill("SIGTERM");
}

try {
  let up = false;
  for (let i = 0; i < 120 && !up && wrangler.exitCode === null; i += 1) {
    up = await fetch(site).then((r) => r.ok, () => false);
    if (!up) await sleep(500);
  }
  if (!up) throw new Error(`wrangler pages dev didn't start:\n${wranglerLog}`);

  // --- 1. Headers ------------------------------------------------------------------
  const head = async (path, init) => {
    const response = await fetch(site + path, { redirect: "manual", ...init });
    await response.arrayBuffer();
    return response;
  };
  for (const path of ["/", "/contact", "/ar", "/about", "/no-such-page"]) {
    const response = await head(path);
    const status = path === "/no-such-page" ? 404 : 200;
    const policy = response.headers.get("content-security-policy");
    const legacy = response.headers.get("x-frame-options");
    expect(
      response.status === status && policy === FRAME_POLICY && legacy === null,
      `public ${path}: ${status}, the frame policy, no X-Frame-Options`,
      `${response.status}, CSP ${policy}, XFO ${legacy}`
    );
  }
  const closedCases = [
    ["OPTIONS /api/contact (the Function)", "/api/contact", { method: "OPTIONS" }, 204],
    // No token, so the Function answers 400 before it would verify or send anything.
    ["POST /api/contact (the Function)", "/api/contact", { method: "POST", body: "{}", headers: { "Content-Type": "application/json" } }, 400],
    ["GET /api/contact (falls through to the 404 page)", "/api/contact", {}, 404],
    ["GET /api/unknown (falls through to the 404 page)", "/api/unknown", {}, 404],
  ];
  for (const [label, path, init, status] of closedCases) {
    const response = await head(path, init);
    const policy = response.headers.get("content-security-policy");
    const legacy = response.headers.get("x-frame-options");
    expect(
      response.status === status && policy === "frame-ancestors 'none'" && legacy === "DENY",
      `closed ${label}: ${status}, frame-ancestors 'none', DENY`,
      `${response.status}, CSP ${policy}, XFO ${legacy}`
    );
  }
  for (const path of FILES) {
    const response = await head(path);
    const policies = (response.headers.get("content-security-policy") ?? "").split(",").map((one) => one.trim());
    const legacy = response.headers.get("x-frame-options");
    expect(
      response.status === 200 && policies.includes("frame-ancestors 'none'") && legacy === "DENY",
      `closed file ${decodeURIComponent(path)}: 200, frame-ancestors 'none', DENY`,
      `${response.status}, CSP ${policies.join(" + ")}, XFO ${legacy}`
    );
  }
  const post = await head("/api/contact", { method: "POST", body: "{}", headers: { "Content-Type": "application/json" } });
  expect(
    post.headers.get("access-control-allow-origin") === "https://alarabiacarpets.com" &&
      post.headers.get("content-type") === "application/json",
    "the Function's own headers survive the middleware"
  );

  // --- 2 and 3. In Chrome --------------------------------------------------------------
  const parentHtml = (src, width) =>
    `<!doctype html><title>Frame test</title><body style="margin:0">` +
    `<iframe src="${src}" sandbox="${SANDBOX}" width="${width}" height="800" style="border:0"></iframe>`;

  // A real second local origin: a framer that isn't the allowed one.
  otherServer = http.createServer((request, response) => {
    const query = new URL(request.url, "http://x").searchParams;
    response.writeHead(200, { "Content-Type": "text/html" });
    response.end(parentHtml(query.get("src"), query.get("width")));
  });
  await new Promise((resolve) => otherServer.listen(0, "127.0.0.1", resolve));
  const otherLocal = `http://127.0.0.1:${otherServer.address().port}`;

  // Chrome refuses a public page that frames an address on this machine (Local Network
  // Access), before it ever reads our headers. In production both sites are public, so
  // that check is off here, and a refusal only counts when the response caused it.
  browser = await launchBrowser({ args: ["--disable-features=LocalNetworkAccessChecks"] });

  /** Opens a tab whose every request is watched: other hosts are recorded and aborted. */
  async function watchedPage(width) {
    const page = await newPage(browser, { width: Math.max(width, 400) + 40, height: 900 });
    const otherHosts = new Set();
    const blocked = [];
    const apiCalls = [];
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      const url = new URL(request.url());
      const reply = () => {
        if (url.protocol === "data:" || url.protocol === "blob:") return request.continue();
        if (url.origin === site && url.pathname.startsWith("/api/")) apiCalls.push(`${request.method()} ${url.pathname}`);
        if (url.origin === site || url.origin === otherLocal) return request.continue();
        if (url.origin === ALLOWED || url.origin === NOT_ALLOWED) {
          return request.respond({
            status: 200,
            contentType: "text/html",
            body: parentHtml(url.searchParams.get("src"), url.searchParams.get("width")),
          });
        }
        otherHosts.add(url.hostname);
        return request.abort("blockedbyclient");
      };
      reply().catch(() => {});
    });
    page.on("requestfailed", (request) => {
      if (new URL(request.url()).origin === site && request.resourceType() === "document") {
        blocked.push(request.failure()?.errorText);
      }
    });
    return { page, otherHosts, blocked, apiCalls };
  }

  const hydrated = (target) =>
    target
      .waitForFunction(
        () => Object.keys(document.querySelector("main") ?? document.body).some((key) => key.startsWith("__reactFiber$")),
        { timeout: 10000, polling: 50 }
      )
      .then(() => true, () => false);

  /**
   * What a visitor does that would start gtag.js and Tawk, then time for them to load,
   * then a press on a Call link, which sends phone_click (CallLink). The press is stopped
   * from dialling; React has run the link's handler by then.
   */
  async function interact(target) {
    await sleep(600);
    await target.evaluate(() => {
      for (const name of ["pointerdown", "scroll", "keydown"]) window.dispatchEvent(new Event(name));
    });
    await sleep(3500);
    return target.evaluate(() => {
      const call = document.querySelector('a[href^="tel:"]');
      if (!call) return false;
      // Inside the frame FrameGuard would open a real tab, which nothing here watches.
      window.open = () => null;
      window.addEventListener("click", (event) => event.preventDefault(), { once: true });
      call.click();
      return true;
    });
  }

  const globals = (target) =>
    target.evaluate(() => ({
      framed: window.self !== window.top,
      gtag: typeof window.gtag,
      dataLayer: typeof window.dataLayer,
      tawk: typeof window.Tawk_API,
      events: (window.dataLayer ?? []).filter((entry) => entry?.[0] === "event").map((entry) => entry[1]),
      title: document.title,
      h1: document.querySelector("h1")?.textContent?.trim() ?? null,
    }));

  /** Opens the phone menu and says whether it has links and the Live chat row. */
  async function menuRows(target) {
    await target.click("button.nav-burger");
    await sleep(500);
    return target.evaluate(() => {
      const panel = document.querySelector('[role="dialog"]');
      return {
        links: panel?.querySelectorAll("ul a").length ?? 0,
        chatRow: Boolean(panel?.querySelector('[aria-describedby="menu-chat-status"]')),
      };
    });
  }

  async function openFramed(parentOrigin, path, width) {
    const watched = await watchedPage(width);
    const url = `${parentOrigin}/frame-test?width=${width}&src=${encodeURIComponent(site + path)}`;
    await watched.page.goto(url, { waitUntil: "load" });
    const frame = watched.page.frames().find((candidate) => candidate !== watched.page.mainFrame());
    const loaded = Boolean(frame) && frame.url().startsWith(site);
    return { ...watched, frame, loaded };
  }

  // 2. Who may frame what.
  for (const [parentOrigin, path, mayLoad] of [
    [ALLOWED, "/", true],
    [ALLOWED, "/ar", true],
    [ALLOWED, "/contact", true],
    [NOT_ALLOWED, "/", false],
    [otherLocal, "/", false],
    [ALLOWED, "/api/contact", false],
    [otherLocal, "/api/contact", false],
    [ALLOWED, "/robots.txt", false],
    [ALLOWED, "/About%20Al%20Arabia%20Carpets.webp", false],
  ]) {
    const { page, frame, loaded, blocked } = await openFramed(parentOrigin, path, 390);
    const inside = loaded ? await globals(frame).catch(() => null) : null;
    expect(
      mayLoad ? loaded && Boolean(inside?.h1) && inside.framed : !loaded && blocked.includes(REFUSED_BY_HEADERS),
      `${parentOrigin} framing ${path}: ${mayLoad ? "loads" : "refused by its headers"}`,
      `frame at ${frame?.url()}, ` + (loaded ? `h1 "${inside?.h1}"` : blocked.join(", ") || "no block reported")
    );
    await page.close();
  }

  // 3. A framed visit isn't counted: phone width, then desktop width (where Tawk loads by itself).
  for (const width of [390, 1280]) {
    const framed = await openFramed(ALLOWED, "/", width);
    expect(framed.loaded && (await hydrated(framed.frame)), `framed at ${width}: the page hydrates`);
    const pressed = await interact(framed.frame);
    const inside = await globals(framed.frame);
    expect(
      pressed && inside.gtag === "undefined" && inside.dataLayer === "undefined" && inside.tawk === "undefined",
      `framed at ${width}: no gtag stub, no dataLayer and no Tawk, after a Call press too`,
      `Call pressed ${pressed}, gtag ${inside.gtag}, dataLayer ${inside.dataLayer}, Tawk_API ${inside.tawk}`
    );
    expect(framed.otherHosts.size === 0, `framed at ${width}: no request to any other host`, [...framed.otherHosts].join(", "));
    if (width < 768 && framed.loaded) {
      const rows = await menuRows(framed.frame);
      expect(rows.links >= 4 && !rows.chatRow, `framed at ${width}: the menu opens without the Live chat row`, JSON.stringify(rows));
    }
    await framed.page.close();

    const top = await watchedPage(width);
    await top.page.setViewport({ width, height: 900, isMobile: width < 768, hasTouch: width < 768 });
    await top.page.goto(site + "/", { waitUntil: "load" });
    await hydrated(top.page);
    const pressedTop = await interact(top.page);
    const outside = await globals(top.page);
    const asked = [...top.otherHosts].filter((host) => TRACKERS.test(host));
    expect(
      !outside.framed && outside.gtag === "function" && asked.includes("www.googletagmanager.com"),
      `not framed at ${width}: gtag still loads`,
      `gtag ${outside.gtag}, asked for ${asked.join(", ") || "nothing"}`
    );
    expect(
      pressedTop && outside.events.includes("phone_click"),
      `not framed at ${width}: a Call press still sends phone_click`,
      `Call pressed ${pressedTop}, events ${outside.events.join(", ") || "none"}`
    );
    if (width < 768) {
      const rows = await menuRows(top.page);
      expect(rows.chatRow, `not framed at ${width}: the menu has the Live chat row`, JSON.stringify(rows));
    } else {
      expect(asked.includes("embed.tawk.to"), `not framed at ${width}: Tawk still loads`, asked.join(", "));
    }
    await top.page.close();
  }

  // 4. Contact actions leave the frame; browsing stays in it. At phone width, and at
  // desktop width, where Turnstile would also load once the form scrolls into view.
  for (const width of [390, 1280]) {
    const framed = await openFramed(ALLOWED, "/", width);
    expect(framed.loaded && (await hydrated(framed.frame)), `actions at ${width}: the framed page hydrates`);
    await framed.frame.evaluate(() => document.querySelector("#contact-form")?.scrollIntoView());
    await sleep(2500);
    await framed.frame.evaluate(() => {
      window.__opened = [];
      window.open = (...args) => {
        window.__opened.push(args);
        return null;
      };
    });
    /** Runs `act` in the frame; says what window.open got and where the frame is. */
    const attempt = async (act, arg) => {
      await framed.frame.evaluate(() => (window.__opened = []));
      const acted = await framed.frame.evaluate(act, arg);
      await sleep(400);
      const opened = await framed.frame.evaluate(() => window.__opened);
      return { acted, opened, at: framed.frame.url() };
    };
    const clickFirst = (selector) => {
      const link = document.querySelector(selector);
      link?.click();
      return Boolean(link);
    };
    const home = `${site}/`;
    for (const [label, selector, want] of [
      ["a WhatsApp link", 'a[href^="https://wa.me/"]', home],
      ["a Call link", 'a[href^="tel:"]', home],
      ["an email link", 'a[href^="mailto:"]', home],
    ]) {
      const { acted, opened, at } = await attempt(clickFirst, selector);
      expect(
        acted && opened.length === 1 && opened[0][0] === want && opened[0][1] === "_blank" && at === home,
        `framed at ${width}: ${label} opens ${want} in a new tab, and the frame stays`,
        `found ${acted}, opened ${JSON.stringify(opened)}, frame at ${at}`
      );
    }
    const file = await attempt(() => {
      const link = Object.assign(document.createElement("a"), { href: "/llms.txt", textContent: "llms" });
      document.body.append(link);
      link.click();
      link.remove();
      return true;
    });
    expect(
      file.opened.length === 1 && file.opened[0][0] === `${site}/llms.txt` && file.at === home,
      `framed at ${width}: a link to a file opens it in a new tab`,
      `opened ${JSON.stringify(file.opened)}, frame at ${file.at}`
    );
    const send = await attempt(() => {
      const form = document.querySelector("#contact form");
      const name = form?.querySelector("input");
      name?.focus();
      form?.requestSubmit(form.querySelector("#contact-send"));
      return Boolean(form);
    });
    expect(
      send.acted && send.opened.length === 1 && send.opened[0][0] === `${home}#contact-form` && send.at === home,
      `framed at ${width}: Send on the contact form opens the form on the real site in a new tab`,
      `form ${send.acted}, opened ${JSON.stringify(send.opened)}, frame at ${send.at}`
    );
    await sleep(1500);
    expect(framed.apiCalls.length === 0, `framed at ${width}: nothing is sent to /api`, framed.apiCalls.join(", "));
    expect(
      framed.otherHosts.size === 0,
      `framed at ${width}: no request to any other host, Turnstile included, with the form in view`,
      [...framed.otherHosts].join(", ")
    );
    const browse = await attempt(clickFirst, 'main a[href="/about"], footer a[href="/about"]');
    await framed.frame.waitForFunction(() => location.pathname === "/about", { timeout: 10000 }).catch(() => {});
    expect(
      browse.acted && browse.opened.length === 0 && framed.frame.url().startsWith(`${site}/about`),
      `framed at ${width}: a link to another page opens in the frame`,
      `found ${browse.acted}, opened ${JSON.stringify(browse.opened)}, frame at ${framed.frame.url()}`
    );
    await framed.page.close();
  }
} catch (error) {
  failures += 1;
  console.error(error);
} finally {
  await cleanUp();
}

console.log(`audit-frame: ${failures} problem(s)`);
process.exit(failures ? 1 : 0);
