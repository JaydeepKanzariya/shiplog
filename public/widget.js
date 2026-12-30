// ShipLog widget: shows a product's latest updates on any website.
// <script src="https://your-shiplog/widget.js" data-product="slug" data-theme="auto" defer></script>
(function () {
  "use strict";

  // Saved first: currentScript is null after any await or callback.
  const script = document.currentScript;
  const PREFIX = "[ShipLog widget] ";
  const TIMEOUT_MS = 8000;
  const MAX_POSTS = 5;
  const TYPE_LABELS = {
    FEATURE: "Feature",
    IMPROVEMENT: "Improvement",
    FIX: "Fix",
    ANNOUNCEMENT: "Announcement",
  };

  // Colours copied from ShipLog's design tokens.
  const LIGHT =
    "color-scheme:light;--sl-surface:#FFFFFF;--sl-surface-2:#EBEDF2;--sl-border:#D8DBE3;" +
    "--sl-text:#15171C;--sl-muted:#50566A;--sl-accent:#2038D6;--sl-accent-soft:#E9ECFB;" +
    "--sl-success:#0F6E3A;--sl-success-soft:#E6F5EC;--sl-warning:#855000;--sl-warning-soft:#FBF3E2;";
  const DARK =
    "color-scheme:dark;--sl-surface:#181A1F;--sl-surface-2:#21242B;--sl-border:#30343E;" +
    "--sl-text:#F0F1F4;--sl-muted:#A3A9BA;--sl-accent:#93A2FF;--sl-accent-soft:#1E2547;" +
    "--sl-success:#4FD98B;--sl-success-soft:#133022;--sl-warning:#F5BA4A;--sl-warning-soft:#362912;";

  const CSS = `
    /* Inside a shadow tree, !important beats the page's own rules, even its !important ones. */
    :host {
      all: initial !important;
      display: block !important; /* must come after \`all\` */
      direction: ltr !important; /* \`all\` leaves it alone, and the widget's text is English */
    }
    :host::before, :host::after { content: none !important; }
    * { box-sizing: border-box; margin: 0; padding: 0; min-width: 0; }
    .widget { ${LIGHT} }
    .widget.dark { ${DARK} }
    @media (prefers-color-scheme: dark) { .widget.auto { ${DARK} } }
    .widget {
      max-width: 420px;
      padding: 16px;
      border: 1px solid var(--sl-border);
      border-radius: 16px;
      background: var(--sl-surface);
      color: var(--sl-text);
      font: 400 14px/1.5 system-ui, sans-serif;
      overflow-wrap: anywhere;
    }
    h2 { font-size: 18px; line-height: 1.3; }
    h3 { font-size: 16px; line-height: 1.4; }
    ul { list-style: none; }
    li { padding: 8px 0; border-bottom: 1px solid var(--sl-border); }
    p { color: var(--sl-muted); }
    .meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; padding-top: 4px; }
    .meta, .version { color: var(--sl-muted); font-size: 12px; }
    .version { font-family: ui-monospace, monospace; }
    .badge { padding: 0 8px; border-radius: 999px; font-weight: 500; }
    .FEATURE { background: var(--sl-accent-soft); color: var(--sl-accent); }
    .IMPROVEMENT { background: var(--sl-success-soft); color: var(--sl-success); }
    .FIX { background: var(--sl-warning-soft); color: var(--sl-warning); }
    .ANNOUNCEMENT { background: var(--sl-surface-2); color: var(--sl-text); }
    a { position: relative; display: flex; align-items: center; min-height: 44px; border-radius: 4px; }
    a { color: var(--sl-accent); text-decoration: underline; text-underline-offset: 3px; }
    h3 a { color: var(--sl-text); }
    a:focus-visible { outline: 2px solid var(--sl-accent); outline-offset: 2px; }
    .hidden-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  `;

  function warn(message) {
    console.warn(PREFIX + message);
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function isText(value) {
    return typeof value === "string" && value.trim() !== "";
  }

  function webAddress(value) {
    if (typeof value !== "string") return null;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
      // ES2017 needs the binding, used or not.
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      return null;
    }
  }

  function link(text, href) {
    const anchor = element("a", text);
    anchor.href = href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.appendChild(element("span", " (opens in a new tab)", "hidden-text"));
    return anchor;
  }

  // Matches lib/format.ts, which formats in UTC.
  function dateElement(value) {
    if (typeof value !== "string") return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const format = new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
    const node = element("time", format.format(date));
    node.dateTime = date.toISOString();
    return node;
  }

  function postItem(post) {
    const item = element("li");

    const meta = element("div", "", "meta");
    if (typeof post.type === "string" && Object.prototype.hasOwnProperty.call(TYPE_LABELS, post.type)) {
      meta.appendChild(element("span", TYPE_LABELS[post.type], "badge " + post.type));
    }
    if (isText(post.version)) meta.appendChild(element("span", post.version, "version"));
    const date = dateElement(post.publishedAt);
    if (date) meta.appendChild(date);
    if (meta.childNodes.length) item.appendChild(meta);

    const title = element("h3");
    const href = webAddress(post.url);
    if (href) title.appendChild(link(post.title, href));
    else title.textContent = post.title;
    item.appendChild(title);

    if (isText(post.summary)) item.appendChild(element("p", post.summary));
    return item;
  }

  function addStyles(root) {
    // A constructed stylesheet isn't blocked by a strict style-src policy.
    if ("adoptedStyleSheets" in root && typeof CSSStyleSheet.prototype.replaceSync === "function") {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [sheet];
    } else {
      root.appendChild(element("style", CSS));
    }
  }

  function buildWidget(name, changelogUrl, posts, theme) {
    const host = element("div");
    const root = host.attachShadow({ mode: "open" });
    addStyles(root);

    const section = element("section", "", "widget " + theme);
    const heading = element("h2", "What\u2019s new in " + name);
    heading.id = "heading";
    section.setAttribute("aria-labelledby", heading.id);

    const list = element("ul");
    posts.forEach(function (post) {
      list.appendChild(postItem(post));
    });

    section.append(heading, list, link("View all updates", changelogUrl));
    root.appendChild(section);
    return host;
  }

  async function fetchFeed(url) {
    const controller = new AbortController();
    // Covers reading the body too, so it is cleared only after that.
    const timer = setTimeout(function () {
      controller.abort(new Error("The feed took too long to answer"));
    }, TIMEOUT_MS);
    try {
      // No custom headers, so the browser needs no preflight request.
      const response = await fetch(url, { credentials: "omit", signal: controller.signal });
      if (!response.ok) throw new Error("The feed answered with status " + response.status);
      const body = await response.json();
      if (!body || body.success !== true || !body.data || !Array.isArray(body.data.posts)) {
        throw new Error("The feed has an unexpected shape");
      }
      return body.data;
    } finally {
      clearTimeout(timer);
    }
  }

  async function start() {
    try {
      if (!script) {
        warn("Load widget.js with a plain script tag, not as a module.");
        return;
      }
      const origin = new URL(script.src).origin;
      const slug = (script.getAttribute("data-product") || "").trim();
      if (!slug) {
        warn("The script tag needs a data-product attribute.");
        return;
      }
      const requested = script.getAttribute("data-theme");
      const theme = requested === "light" || requested === "dark" ? requested : "auto";

      const data = await fetchFeed(origin + "/api/v1/widget/" + encodeURIComponent(slug));
      const posts = data.posts
        .filter(function (post) {
          return post && typeof post === "object" && isText(post.title);
        })
        .slice(0, MAX_POSTS);
      if (!posts.length) {
        if (data.posts.length) warn("The feed has no post that can be shown.");
        return;
      }

      const inBody = () => Boolean(document.body) && document.body.contains(script);
      // Wait for the whole page, or later content would be added below the widget.
      if (!inBody() && document.readyState === "loading") {
        await new Promise(function (resolve) {
          document.addEventListener("DOMContentLoaded", resolve, { once: true });
        });
      }
      if (!script.isConnected) return;

      const name = data.product && isText(data.product.name) ? data.product.name : slug;
      const changelogUrl = origin + "/changelog/" + encodeURIComponent(slug);
      const widget = buildWidget(name, changelogUrl, posts, theme);
      if (inBody()) {
        script.parentNode.insertBefore(widget, script.nextSibling);
      } else {
        warn("The script tag isn\u2019t in the page body, so the widget was added at the end of it.");
        document.body.appendChild(widget);
      }
    } catch (error) {
      warn("Couldn\u2019t show updates. " + (error && error.message ? error.message : ""));
    }
  }

  start();
})();
