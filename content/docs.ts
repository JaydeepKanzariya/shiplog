import { APP_URL } from "@/lib/constants";
import { embedCode } from "@/lib/embed";

type Block =
  | { type: "text"; text: string }
  | { type: "heading"; text: string }
  | { type: "code"; code: string }
  | { type: "table"; head: string[]; rows: string[][] };

export type Doc = { slug: string; section: string; title: string; description: string; blocks: Block[] };

const text = (value: string): Block => ({ type: "text", text: value });
const heading = (value: string): Block => ({ type: "heading", text: value });
const code = (value: string): Block => ({ type: "code", code: value });
const table = (head: string[], rows: string[][]): Block => ({ type: "table", head, rows });

/** Docs live in code, not the database: they only change on deploy. Text in `backticks` renders as code. */
export const DOCS: Doc[] = [
  {
    slug: "getting-started",
    section: "Start here",
    title: "Getting started",
    description: "Make your first request to the ShipLog API.",
    blocks: [
      text("The API returns JSON and needs no key. Start by listing the products."),
      code(`curl ${APP_URL}/api/v1/products`),
      text("Use a product’s `slug` to filter updates and requests, and its `id` to create them."),
      heading("What you can build"),
      table(
        ["Goal", "Use"],
        [
          ["Show updates on your website", "The widget, or `GET /api/v1/widget/{product}`"],
          ["Publish from a release script", "`POST /api/v1/posts`"],
          ["Collect requests from your server", "`POST /api/v1/feedback`"],
        ],
      ),
    ],
  },
  {
    slug: "api/responses",
    section: "API",
    title: "Responses and errors",
    description: "Every endpoint answers in the same shape.",
    blocks: [
      heading("Success"),
      code(`{ "success": true, "data": { }, "message": "Post created" }`),
      heading("Error"),
      code(`{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [{ "field": "title", "message": "Title is required" }]
  }
}`),
      heading("Status codes"),
      table(
        ["Status", "Meaning"],
        [
          ["200", "The request worked"],
          ["201", "Something was created"],
          ["400", "The input or JSON is not valid"],
          ["404", "No record with that id or slug"],
          ["409", "It already exists"],
          ["500", "Something failed on our side"],
        ],
      ),
    ],
  },
  {
    slug: "api/updates",
    section: "API",
    title: "Updates",
    description: "List, create, change and delete changelog posts.",
    blocks: [
      heading("List updates"),
      text("`GET /api/v1/posts` returns published posts, newest first."),
      table(
        ["Query", "Value"],
        [
          ["`product`", "A product slug"],
          ["`type`", "`FEATURE`, `IMPROVEMENT`, `FIX` or `ANNOUNCEMENT`"],
          ["`q`", "Text to find in the title, summary or content"],
          ["`status`", "`PUBLISHED` (default), `DRAFT` or `all`"],
          ["`limit`", "1 to 100"],
        ],
      ),
      heading("Create an update"),
      text("New posts are drafts unless you send `\"status\": \"PUBLISHED\"`."),
      code(`curl -X POST ${APP_URL}/api/v1/posts \\
  -H "Content-Type: application/json" \\
  -d '{
    "productId": "PRODUCT_ID",
    "title": "Dark mode is here",
    "summary": "Every screen now follows your system theme.",
    "content": "Open Settings to choose a theme.",
    "type": "FEATURE",
    "version": "v2.3.0"
  }'`),
      heading("Change or delete an update"),
      table(
        ["Request", "What it does"],
        [
          ["`GET /api/v1/posts/{id}`", "Returns one post"],
          ["`PUT /api/v1/posts/{id}`", "Replaces every editable field, so send them all"],
          ["`PATCH /api/v1/posts/{id}`", "Changes only the fields you send"],
          ["`DELETE /api/v1/posts/{id}`", "Deletes the post"],
        ],
      ),
      text("A post keeps its web address when its title changes, so existing links still work."),
    ],
  },
  {
    slug: "api/feedback",
    section: "API",
    title: "Feedback",
    description: "Submit feature requests and move them through the roadmap.",
    blocks: [
      heading("List requests"),
      text("`GET /api/v1/feedback` returns requests with the most votes first. Filter with `product` and `status`."),
      heading("Submit a request"),
      code(`curl -X POST ${APP_URL}/api/v1/feedback \\
  -H "Content-Type: application/json" \\
  -d '{
    "productId": "PRODUCT_ID",
    "title": "Slack notifications",
    "description": "Post each new release to a channel.",
    "authorName": "Priya"
  }'`),
      heading("Change the status"),
      text("`PATCH /api/v1/feedback/{id}` accepts `OPEN`, `PLANNED`, `IN_PROGRESS`, `SHIPPED` or `CLOSED`."),
      code(`{ "status": "PLANNED" }`),
      text("`DELETE /api/v1/feedback/{id}` removes a request and its votes."),
    ],
  },
  {
    slug: "widget/install",
    section: "Widget",
    title: "Install the widget",
    description: "Show your latest updates on any website with one script tag.",
    blocks: [
      text("Paste this in the page body, where the updates should appear. Change `pulse` to your product’s slug."),
      code(embedCode("pulse")),
      text("Load the script from ShipLog, as above, rather than copying the file to your site. It finds your updates from its own address."),
      text("The widget shows the five most recent published updates and links each one to your changelog."),
      heading("How it works"),
      text("The script calls `GET /api/v1/widget/{product}`. That endpoint allows requests from any website and is cached for 60 seconds and can serve an older copy for up to 5 more minutes, so a new update can take a few minutes to appear."),
      heading("If nothing appears"),
      text("Check that the slug in `data-product` is right and that the product has a published update."),
      text("Then look for `[ShipLog widget]` in the browser console."),
      text(`If your site has a content security policy, allow \`${new URL(APP_URL).origin}\` in both \`script-src\` and \`connect-src\`.`),
    ],
  },
  {
    slug: "widget/customize",
    section: "Widget",
    title: "Customize the widget",
    description: "Choose a theme, or build your own from the feed.",
    blocks: [
      heading("Options"),
      table(
        ["Attribute", "Value"],
        [
          ["`data-product`", "Required. The product’s slug"],
          ["`data-theme`", "`light`, `dark` or `auto` (default), which follows the visitor’s device"],
        ],
      ),
      code(`<script src="${APP_URL}/widget.js" data-product="pulse" data-theme="dark" defer></script>`),
      heading("Build your own"),
      text("For full control, fetch the feed and draw it yourself."),
      code(`const response = await fetch("${APP_URL}/api/v1/widget/pulse");
const { data } = await response.json();

for (const post of data.posts) {
  console.log(post.version, post.title, post.url);
}`),
    ],
  },
];

export function getDoc(slug: string) {
  return DOCS.find((doc) => doc.slug === slug);
}

export function docSections() {
  return [...new Set(DOCS.map((doc) => doc.section))].map((section) => ({
    section,
    docs: DOCS.filter((doc) => doc.section === section),
  }));
}
