/**
 * Holds who may show the site inside a frame, run against out/ after a build. In
 * `npm run check` and scripts/deploy-pages.sh. Exits 1 on any problem.
 *
 * SM Supports' Projects page (https://smsupports.com) shows the live site in a frame, and
 * no other site may. A slip here is silent either way: the Projects page goes blank, or
 * any site can frame ours. So, applying the _headers file that gets deployed the way
 * Pages does (every matching rule, same-name headers joined) to every file in out/:
 *
 * 1. Every page, the 404 included, gets exactly FRAME_POLICY as its
 *    Content-Security-Policy and no X-Frame-Options. That header can't name a site, so a
 *    browser that reads it would refuse SM Supports' frame too.
 * 2. Every other file (images, video, scripts, text, XML) is closed to every frame:
 *    frame-ancestors 'none' among its policies, and X-Frame-Options: DENY.
 *
 * And for /api, which that file doesn't reach (a Function's response gets none of it):
 *
 * 3. functions/api/_middleware.ts still closes every response to every frame.
 *
 * scripts/audit-frame.mjs tries all of this in Chrome; this is the part cheap enough to
 * run on every deploy.
 */
import fs from "node:fs";
import path from "node:path";

const FRAME_POLICY = "frame-ancestors 'self' https://smsupports.com";
const CLOSED_POLICY = "frame-ancestors 'none'";
const OUT = "out";
const HEADERS_FILE = `${OUT}/_headers`;
const MIDDLEWARE = "functions/api/_middleware.ts";
/** In out/ but never served: Pages reads them as configuration. */
const NOT_SERVED = new Set(["_headers", "_redirects", "_routes.json"]);

const problems = [];

/** _headers as [{ pattern, test, headers: [[name, value]] }], in file order. */
function parseHeaders(text) {
  const rules = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      // Pages' * matches anything, "/" included; a :placeholder matches one segment.
      const source = line
        .split(/(\*|:[A-Za-z]\w*)/)
        .map((part) => (part === "*" ? ".*" : part.startsWith(":") ? "[^/]+" : part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")))
        .join("");
      rules.push({ pattern: line, test: new RegExp(`^${source}$`), headers: [] });
    } else if (rules.length) {
      const colon = line.indexOf(":");
      const name = (colon === -1 ? line : line.slice(0, colon)).trim().toLowerCase();
      rules.at(-1).headers.push([name, colon === -1 ? "" : line.slice(colon + 1).trim()]);
    }
  }
  return rules;
}

/** What Pages sends for `url`: { name: [values] }, a "! Name" line dropping earlier ones. */
function headersFor(rules, url) {
  const sent = {};
  for (const rule of rules) {
    if (!rule.test.test(url)) continue;
    for (const [name, value] of rule.headers) {
      if (name.startsWith("!")) delete sent[name.slice(1).trim()];
      else (sent[name] ??= []).push(value);
    }
  }
  return sent;
}

/** Every served file under out/, as the URL a visitor asks for and whether it is a page. */
function servedFiles(dir = OUT) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...servedFiles(full));
      continue;
    }
    const relative = path.relative(OUT, full).split(path.sep).join("/");
    if (NOT_SERVED.has(relative)) continue;
    if (relative.endsWith(".html")) {
      // Pages serves out/a/b.html at /a/b and out/index.html at /. out/404.html answers
      // unknown URLs at their own address, so /no-such-page stands in for it.
      const page = relative === "404.html" ? "no-such-page" : relative.replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "");
      found.push({ url: `/${page}`, page: true });
    } else {
      found.push({ url: `/${relative}`, page: false });
    }
  }
  return found;
}

if (!fs.existsSync(HEADERS_FILE)) {
  problems.push(`${HEADERS_FILE} is missing. Run npm run build first.`);
} else {
  const rules = parseHeaders(fs.readFileSync(HEADERS_FILE, "utf8"));
  const files = servedFiles();
  const wrong = { page: [], file: [] };
  for (const { url, page } of files) {
    const sent = headersFor(rules, url);
    const policies = (sent["content-security-policy"] ?? []).flatMap((value) => value.split(",").map((one) => one.trim()));
    const legacy = sent["x-frame-options"] ?? [];
    const ok = page
      ? policies.length === 1 && policies[0] === FRAME_POLICY && legacy.length === 0
      : policies.includes(CLOSED_POLICY) && legacy.length === 1 && legacy[0] === "DENY";
    if (!ok) wrong[page ? "page" : "file"].push(`${url} (CSP ${policies.join(" + ") || "none"}; X-Frame-Options ${legacy.join(", ") || "none"})`);
  }
  const pages = files.filter((file) => file.page).length;
  if (pages === 0) problems.push(`${OUT}/ has no pages. Run npm run build first.`);
  if (wrong.page.length) {
    problems.push(
      `${wrong.page.length} page(s) don't send exactly "${FRAME_POLICY}" and no X-Frame-Options, ` +
        `so SM Supports can't frame them or anyone can. ${wrong.page.slice(0, 5).join("; ")}`
    );
  }
  if (wrong.file.length) {
    problems.push(
      `${wrong.file.length} file(s) aren't closed to every frame: add a rule for their type to public/_headers. ` +
        wrong.file.slice(0, 5).join("; ")
    );
  }
  console.log(
    `check-frame-headers: ${pages - wrong.page.length} of ${pages} pages open to self and https://smsupports.com only, ` +
      `${files.length - pages - wrong.file.length} of ${files.length - pages} files closed to every frame`
  );
}

if (!fs.existsSync(MIDDLEWARE)) {
  problems.push(`${MIDDLEWARE} is missing, so /api can be framed`);
} else {
  const source = fs.readFileSync(MIDDLEWARE, "utf8");
  if (!/export async function onRequest\b/.test(source)) {
    problems.push(`${MIDDLEWARE}: must export onRequest, so it runs for every method`);
  }
  if (!source.includes(`"Content-Security-Policy", "${CLOSED_POLICY}"`)) {
    problems.push(`${MIDDLEWARE}: must set Content-Security-Policy to ${CLOSED_POLICY}`);
  }
  if (!source.includes(`"X-Frame-Options", "DENY"`)) {
    problems.push(`${MIDDLEWARE}: must set X-Frame-Options to DENY`);
  }
}

for (const problem of problems) console.log(problem);
console.log(`check-frame-headers: ${problems.length} problem(s)`);
process.exit(problems.length ? 1 : 0);
