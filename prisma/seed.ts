/**
 * Sample data. Safe to re-run: it ERASES all products, posts, feedback and votes
 * in the database that DATABASE_URL points to, then recreates them.
 */
import "dotenv/config";
import { db } from "../lib/db";
import { slugify } from "../lib/slug";
import type { FeedbackStatus, PostStatus, PostType } from "../generated/prisma/client";

type SeedPost = [type: PostType, version: string | null, title: string, summary: string, status?: PostStatus];
type SeedFeedback = [status: FeedbackStatus, votes: number, title: string, description: string, author: string];

const products: { name: string; slug: string; description: string; posts: SeedPost[]; feedback: SeedFeedback[] }[] = [
  {
    name: "Pulse Analytics",
    slug: "pulse",
    description: "Product analytics dashboards for small teams.",
    posts: [
      ["FEATURE", "v2.4.0", "Saved views", "Keep your favourite filters one click away."],
      ["FEATURE", "v2.3.0", "Dark mode is here", "Every screen now follows your system theme."],
      ["IMPROVEMENT", "v2.2.0", "Faster exports", "Large reports now download in seconds."],
      ["FIX", "v2.1.4", "Time zones corrected", "Charts now match your local time."],
      ["ANNOUNCEMENT", null, "Pulse turns one", "A look back at our first year."],
      ["FEATURE", "v2.5.0", "Funnel reports", "See where people drop off.", "DRAFT"],
    ],
    feedback: [
      ["PLANNED", 9, "Slack notifications", "Post each new release to a channel.", "Priya"],
      ["IN_PROGRESS", 7, "CSV import", "Bring old event data across.", "Marco"],
      ["SHIPPED", 8, "Dark mode", "The dashboard is very bright at night.", "Lena"],
      ["OPEN", 4, "Weekly email digest", "A Monday summary of key numbers.", "Sam"],
      ["CLOSED", 1, "Fax reports", "Send charts by fax.", "Alex"],
    ],
  },
  {
    name: "Nimbus CLI",
    slug: "nimbus",
    description: "Deploy and manage cloud projects from your terminal.",
    posts: [
      ["FEATURE", "v1.8.0", "Preview deployments", "Every branch gets its own URL."],
      ["IMPROVEMENT", "v1.7.0", "Quicker startup", "Commands now start in under 200ms."],
      ["FIX", "v1.6.2", "Windows path fix", "Deploys work from folders with spaces."],
      ["ANNOUNCEMENT", null, "Node 18 support ends", "Upgrade to Node 22 or later."],
      ["FEATURE", "v1.9.0", "Secrets command", "Manage environment variables from the CLI.", "DRAFT"],
    ],
    feedback: [
      ["PLANNED", 6, "Shell autocomplete", "Tab completion for commands and flags.", "Noor"],
      ["OPEN", 5, "JSON output", "A --json flag for use in scripts.", "Ivan"],
      ["SHIPPED", 7, "Preview URLs", "Share a branch before merging.", "Grace"],
      ["IN_PROGRESS", 3, "Rollback command", "Return to the previous deploy.", "Tom"],
      ["OPEN", 0, "Config file support", "Read defaults from nimbus.json.", "Mei"],
    ],
  },
  {
    name: "Orbit Mobile",
    slug: "orbit",
    description: "A task planner for iOS and Android.",
    posts: [
      ["FEATURE", "v4.0.0", "Offline mode", "Plan your day without a connection."],
      ["IMPROVEMENT", "v3.9.0", "Smoother calendar", "Scrolling months is now fluid."],
      ["FIX", "v3.8.3", "Reminder timing", "Notifications arrive on time again."],
      ["FEATURE", "v3.8.0", "Home screen widgets", "Today's tasks at a glance."],
      ["ANNOUNCEMENT", null, "Tablet app preview", "Join the early test group.", "DRAFT"],
    ],
    feedback: [
      ["SHIPPED", 9, "Offline support", "I need my tasks on the train.", "Ravi"],
      ["PLANNED", 5, "Recurring subtasks", "Repeat a checklist every week.", "Sofia"],
      ["IN_PROGRESS", 6, "Watch app", "Tick off tasks from my wrist.", "Ken"],
      ["OPEN", 2, "Custom colours", "Colour-code my projects.", "Ada"],
      ["OPEN", 3, "Calendar sync", "Show tasks in my work calendar.", "Jon"],
    ],
  },
];

const DAY = 24 * 60 * 60 * 1000;

async function main() {
  await db.product.deleteMany(); // posts, feedback and votes cascade

  for (const [productIndex, { posts, feedback, ...product }] of products.entries()) {
    await db.product.create({
      data: {
        ...product,
        posts: {
          // Newest first, with the products' dates interleaved.
          create: posts.map(([type, version, title, summary, status = "PUBLISHED"], postIndex) => ({
            type,
            version,
            title,
            summary,
            status,
            slug: slugify(title),
            content: `${summary}\n\nThis update is part of the ${product.name} sample data.`,
            publishedAt: status === "PUBLISHED" ? new Date(Date.now() - (1 + productIndex * 3 + postIndex * 9) * DAY) : null,
          })),
        },
        feedback: {
          create: feedback.map(([status, votes, title, description, authorName]) => ({
            status,
            title,
            description,
            authorName,
            upvoteCount: votes,
            votes: { create: Array.from({ length: votes }, (_, i) => ({ voterId: `seed-voter-${i + 1}` })) },
          })),
        },
      },
    });
    console.log(`Seeded ${product.name}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
