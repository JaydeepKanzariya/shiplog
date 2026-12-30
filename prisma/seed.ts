/**
 * Sample data. Safe to re-run: it ERASES all products, posts, feedback and votes
 * in the database that DATABASE_URL points to, then recreates them.
 */
import "dotenv/config";
import { db } from "../lib/db";
import { slugify } from "../lib/slug";
import type { FeedbackStatus, PostStatus, PostType } from "../generated/prisma/client";

/** `ago` is in days, so the dates always look recent. */
type SeedPost = [
  ago: number,
  type: PostType,
  version: string | null,
  title: string,
  summary: string,
  body: string[],
  status?: PostStatus,
];
type SeedFeedback = [ago: number, status: FeedbackStatus, votes: number, title: string, description: string, author: string];

const products: { name: string; slug: string; description: string; posts: SeedPost[]; feedback: SeedFeedback[] }[] = [
  {
    name: "Pulse Analytics",
    slug: "pulse",
    description: "Product analytics dashboards for small teams.",
    posts: [
      [2, "FEATURE", "v2.4.0", "Saved views", "Keep your favourite filters one click away.", [
        "You can now save any combination of filters, date range and grouping as a view, and reopen it from the sidebar.",
        "Views can be private or shared with your workspace. A shared view always shows live data, so the whole team reads the same numbers in the Monday meeting.",
        "To create one, set up a chart the way you like it and choose Save view.",
      ]],
      [12, "FEATURE", "v2.3.0", "Dark mode is here", "Every screen now follows your system theme.", [
        "Pulse now has a dark theme. It follows your system setting, and you can override it from your profile menu.",
        "We redrew the chart colours for dark backgrounds, so series stay easy to tell apart at night and on projectors.",
      ]],
      [23, "IMPROVEMENT", "v2.2.0", "Faster exports", "Large reports now download in seconds.", [
        "Exports are now built in the background and streamed to you as they are written.",
        "A report with one million rows used to take about two minutes. It now takes under fifteen seconds, and you can keep working while it runs.",
      ]],
      [31, "FIX", "v2.1.4", "Time zones corrected", "Charts now match your local time.", [
        "Daily charts grouped events by UTC, so late evening activity could appear on the next day.",
        "Charts and exports now use the time zone set on your workspace. Historical data is recalculated automatically, with nothing for you to do.",
      ]],
      [44, "IMPROVEMENT", "v2.1.0", "Clearer onboarding checklist", "New workspaces reach their first chart sooner.", [
        "The setup checklist now shows the next step only, with a copy button for your tracking snippet.",
        "It also tells you when the first event arrives, so you no longer need to refresh and wonder.",
      ]],
      [58, "FEATURE", "v2.0.0", "A new dashboard builder", "Drag, resize and arrange charts your way.", [
        "Dashboards are now a flexible grid. Drag a chart to move it, or pull its corner to resize it.",
        "Your existing dashboards were moved over with the same charts in the same order.",
        "This is our biggest release of the year. Thank you to the forty teams who tested it early.",
      ]],
      [71, "FIX", "v1.9.2", "Email report delivery", "Scheduled emails no longer arrive twice.", [
        "Some workspaces received their weekly report twice after changing the delivery day.",
        "We removed the duplicate schedule and added a check so that it can't be created again.",
      ]],
      [96, "ANNOUNCEMENT", null, "Pulse turns one", "A look back at our first year.", [
        "A year ago Pulse had one chart type and eleven users. Today it answers questions for teams in thirty countries.",
        "Most of what we shipped started as a request on our feedback board. Please keep them coming.",
      ]],
      [1, "FEATURE", "v2.5.0", "Funnel reports", "See where people drop off.", [
        "Pick the steps of a journey and Pulse shows how many people make it through each one.",
        "Still to do before release: compare two date ranges and export the funnel.",
      ], "DRAFT"],
    ],
    feedback: [
      [40, "PLANNED", 42, "Slack notifications", "Post each new release and each alert to a channel we choose, so nobody has to check the dashboard.", "Priya Sharma"],
      [52, "IN_PROGRESS", 31, "CSV import", "We have two years of event data in spreadsheets and want to bring it across before we switch fully.", "Marco Rossi"],
      [70, "SHIPPED", 38, "Dark mode", "The dashboard is very bright when I check numbers at night.", "Lena Fischer"],
      [9, "OPEN", 24, "Weekly email digest", "A Monday summary of key numbers, sent to people who never log in.", "Sam Okafor"],
      [33, "PLANNED", 19, "Role based permissions", "Contractors should see dashboards but not export raw data.", "Hannah Lee"],
      [61, "SHIPPED", 22, "Saved filters", "I rebuild the same five filters every morning.", "Arjun Mehta"],
      [6, "OPEN", 11, "Public share links", "Send a read only chart to our investors without creating accounts for them.", "Chloe Martin"],
      [3, "OPEN", 5, "Annotations on charts", "Mark a launch date on a chart so the spike makes sense later.", "Diego Alvarez"],
      [1, "OPEN", 0, "Currency formatting", "Show revenue in rupees for our India workspace.", "Neha Patel"],
      [88, "CLOSED", 2, "Fax reports", "Send charts by fax to our head office.", "Alex Turner"],
    ],
  },
  {
    name: "Nimbus CLI",
    slug: "nimbus",
    description: "Deploy and manage cloud projects from your terminal.",
    posts: [
      [5, "FEATURE", "v1.8.0", "Preview deployments", "Every branch gets its own URL.", [
        "Run nimbus deploy on any branch and you get a unique address that reviewers can open.",
        "Previews are removed automatically seven days after the branch is merged.",
      ]],
      [17, "IMPROVEMENT", "v1.7.0", "Quicker startup", "Commands now start in under 200ms.", [
        "We now load each command only when you run it.",
        "On a typical laptop, nimbus help went from about a second to under 200ms.",
      ]],
      [28, "FIX", "v1.6.2", "Windows path fix", "Deploys work from folders with spaces.", [
        "Deploys failed when the project folder had a space in its name, which is common under Windows user folders.",
        "Paths are now quoted correctly on every platform.",
      ]],
      [39, "FEATURE", "v1.6.0", "Live log streaming", "Watch production logs in your terminal.", [
        "Use nimbus logs to follow a running service, with filtering by level and by request id.",
        "Add --since 1h to look back over the last hour before following new lines.",
      ]],
      [55, "IMPROVEMENT", "v1.5.0", "Friendlier error messages", "Failures now tell you what to try next.", [
        "Errors now name the file and setting that caused them, and suggest the next command to run.",
        "Stack traces are hidden unless you pass --verbose.",
      ]],
      [83, "ANNOUNCEMENT", null, "Node 18 support ends", "Upgrade to Node 22 or later.", [
        "Node 18 no longer receives security updates, so new releases of the CLI require Node 22.",
        "Version 1.4 keeps working, but it will not get new features.",
      ]],
      [2, "FEATURE", "v1.9.0", "Secrets command", "Manage environment variables from the CLI.", [
        "Add, list and remove environment variables without opening the web console.",
        "Still to do before release: hide values in shell history.",
      ], "DRAFT"],
    ],
    feedback: [
      [30, "PLANNED", 27, "Shell autocomplete", "Tab completion for commands and flags in zsh, bash and PowerShell.", "Noor Haddad"],
      [11, "OPEN", 21, "JSON output", "A --json flag on every command so our scripts can read the result.", "Ivan Petrov"],
      [64, "SHIPPED", 33, "Preview URLs", "Let us share a branch with the designer before merging.", "Grace Kim"],
      [26, "IN_PROGRESS", 18, "Rollback command", "Return to the previous deploy in one step when something breaks.", "Tom Becker"],
      [48, "SHIPPED", 14, "Streaming logs", "Opening the web console just to read logs slows us down.", "Fatima Noor"],
      [19, "PLANNED", 12, "Monorepo support", "Deploy only the services that changed in our monorepo.", "Lucas Silva"],
      [7, "OPEN", 8, "Deploy notifications", "Tell the team in chat when a production deploy finishes.", "Aisha Bello"],
      [2, "OPEN", 0, "Config file support", "Read defaults from nimbus.json so we stop repeating flags.", "Mei Tanaka"],
      [75, "CLOSED", 3, "Graphical installer", "A click through installer for people who avoid terminals.", "Peter Novak"],
    ],
  },
  {
    name: "Orbit Mobile",
    slug: "orbit",
    description: "A task planner for iOS and Android.",
    posts: [
      [8, "FEATURE", "v4.0.0", "Offline mode", "Plan your day without a connection.", [
        "Orbit now works with no signal. Add, edit and complete tasks on the train or on a flight.",
        "Changes sync when you are back online. If two devices edit the same task, you choose which to keep.",
      ]],
      [20, "IMPROVEMENT", "v3.9.0", "Smoother calendar", "Scrolling months is now fluid.", [
        "We rebuilt the month view so it only draws the weeks on screen.",
        "Older Android phones benefit the most.",
      ]],
      [34, "FIX", "v3.8.3", "Reminder timing", "Notifications arrive on time again.", [
        "Battery saving on some phones delayed reminders by up to an hour.",
        "Reminders are now scheduled with the system alarm service.",
      ]],
      [47, "FEATURE", "v3.8.0", "Home screen widgets", "Today's tasks at a glance.", [
        "Add a small or large widget to see what is due today and tick tasks off without opening the app.",
      ]],
      [66, "IMPROVEMENT", "v3.7.0", "Quick add with natural dates", "Type tomorrow at 5pm and Orbit sets the date.", [
        "The quick add box understands phrases such as next Friday, in two weeks and every Monday.",
        "You can still pick a date from the calendar if you prefer.",
      ]],
      [90, "ANNOUNCEMENT", null, "Orbit reaches 50,000 planners", "Thank you for planning with us.", [
        "Fifty thousand people now use Orbit each month.",
        "To celebrate, custom app icons are free for everyone until the end of the year.",
      ]],
      [3, "ANNOUNCEMENT", null, "Tablet app preview", "Join the early test group.", [
        "A two column layout for tablets is nearly ready.",
        "Still to do before we invite testers: keyboard shortcuts and split screen.",
      ], "DRAFT"],
    ],
    feedback: [
      [57, "SHIPPED", 46, "Offline support", "I need my tasks on the train, where there is no signal.", "Ravi Kumar"],
      [24, "PLANNED", 23, "Recurring subtasks", "Repeat a whole checklist every week, not only the parent task.", "Sofia Marin"],
      [36, "IN_PROGRESS", 29, "Watch app", "Tick off tasks from my wrist while cooking or at the gym.", "Ken Watanabe"],
      [13, "OPEN", 9, "Custom colours", "Colour code my projects so work and home are easy to tell apart.", "Ada Nwosu"],
      [5, "OPEN", 16, "Calendar sync", "Show my tasks in my work calendar next to meetings.", "Jon Eriksen"],
      [72, "SHIPPED", 20, "Home screen widget", "I want to see today without opening the app.", "Emily Clark"],
      [15, "PLANNED", 13, "Shared family lists", "A grocery list my partner and I can both edit.", "Omar Farouk"],
      [4, "OPEN", 1, "Location reminders", "Remind me to buy milk when I am near the shop.", "Julia Santos"],
      [95, "CLOSED", 2, "Built in games", "Something to play when all tasks are done.", "Max Weber"],
    ],
  },
];

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY);

async function main() {
  await db.product.deleteMany(); // posts, feedback and votes cascade

  for (const { posts, feedback, ...product } of products) {
    await db.product.create({
      data: {
        ...product,
        posts: {
          create: posts.map(([ago, type, version, title, summary, body, status = "PUBLISHED"]) => ({
            type,
            version,
            title,
            summary,
            status,
            slug: slugify(title),
            content: body.join("\n\n"),
            publishedAt: status === "PUBLISHED" ? daysAgo(ago) : null,
            createdAt: daysAgo(ago),
          })),
        },
        feedback: {
          create: feedback.map(([ago, status, votes, title, description, authorName]) => ({
            status,
            title,
            description,
            authorName,
            createdAt: daysAgo(ago),
            upvoteCount: votes,
            votes: { createMany: { data: Array.from({ length: votes }, (_, i) => ({ voterId: `seed-voter-${i + 1}` })) } },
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
