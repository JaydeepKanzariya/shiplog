---
name: ShipLog
version: 0.1.0
direction: "Depth: releases as layers you move through"
---

## Build status (2026-12-30)
This document is the design intent. Where the build differs:

| Planned | Now |
|---|---|
| Release stack moves through versions on scroll | Pointer tilt only |
| Smooth scrolling with Lenis | Not built |
| Pointer spotlight on feature cards | Not built |
| Sticky scroll section for publish, vote and ship | A static three-step list with scroll reveal |
| Live widget preview on `/` | Built: the real widget runs beside the code snippet |
| Scroll reveal on `/about` | On `/` only |
| Button spinner while a form is pending | The button label changes |
| Flat dashboard with no gradients or glows | The overview has a status donut in its own `--chart-*` colours and gradient vote bars, both interactive; slices, legend rows and bars open the filtered feedback list |
| Toast for success and error on all forms | Status messages; toasts for some errors |

## Overview
ShipLog shows what a team has shipped and what comes next. The audience is developers and their users. The feel is deep, precise and responsive.

**The one memorable thing:** the *release stack*. Product updates are real HTML cards standing in 3D space, newest in front. It tilts with the pointer and moves back through versions as you scroll. Everything around it stays quiet.

| Area | Visual intensity |
|---|---|
| `/` | Full: release stack, scroll depth, smooth scroll |
| `/about`, changelog, roadmap, feedback | Medium: layered cards, hover lift, page transitions |
| Docs, dashboard | Low: fast and flat, so reading and editing stay easy |

## Logo
Three stacked layers, newest in front: the release stack as a mark.

| File | Use |
|---|---|
| `components/logo.tsx` | Header, beside the name. White over the home hero, `--accent` elsewhere |
| `app/icon.svg`, `app/favicon.ico` | Browser tab: white layers on an ultramarine rounded square |
| `app/apple-icon.png` | Phone home screen, square corners |

## Footer
One slim row: logo, name and year on the left, the header’s links on the right. It stacks on narrow screens.

## Colour tokens
Roles, not hue names. Components use only these.

```css
:root {
  --bg: #F5F6F8;  --surface: #FFFFFF;  --surface-2: #EBEDF2;  --border: #D8DBE3;
  --text: #15171C;  --muted: #50566A;
  --accent: #2038D6;  --on-accent: #FFFFFF;
  --signal: #B9400F;  /* votes only */
  --accent-hover: #182CB0;  --accent-soft: #E9ECFB;  --signal-soft: #FCECE6;
  --success-soft: #E6F5EC;  --warning-soft: #FBF3E2;  --danger-soft: #FBE8EE;
  --success: #0F6E3A;  --warning: #855000;  --danger: #B0123F;
  --hero: #1F35C7;  --on-hero: #FFFFFF;  --hero-muted: #D3D8FF;
}
.dark {
  --bg: #0F1013;  --surface: #181A1F;  --surface-2: #21242B;  --border: #30343E;
  --text: #F0F1F4;  --muted: #A3A9BA;
  --accent: #93A2FF;  --on-accent: #0F1013;
  --signal: #FF8552;
  --accent-hover: #ABB7FF;  --accent-soft: #1E2547;  --signal-soft: #3A211B;
  --success-soft: #133022;  --warning-soft: #362912;  --danger-soft: #3B1824;
  --success: #4FD98B;  --warning: #F5BA4A;  --danger: #FF7A9C;
  --hero: #17268F;  --on-hero: #FFFFFF;  --hero-muted: #C3CAFA;
}
@theme inline {
  --color-bg: var(--bg);  --color-surface: var(--surface);  --color-surface-2: var(--surface-2);
  --color-border: var(--border);  --color-text: var(--text);  --color-muted: var(--muted);
  --color-accent: var(--accent);  --color-on-accent: var(--on-accent);  --color-signal: var(--signal);
  --color-accent-hover: var(--accent-hover);  --color-accent-soft: var(--accent-soft);  --color-signal-soft: var(--signal-soft);
  --color-success-soft: var(--success-soft);  --color-warning-soft: var(--warning-soft);  --color-danger-soft: var(--danger-soft);
  --color-hero: var(--hero);  --color-on-hero: var(--on-hero);  --color-hero-muted: var(--hero-muted);
  --color-success: var(--success);  --color-warning: var(--warning);  --color-danger: var(--danger);
}
@custom-variant dark (&:where(.dark, .dark *));
```

Badges and status pills use the semantic colour as text on its `-soft` background. Badges: Feature = accent, Improvement = success, Fix = warning, Announcement = neutral, Draft = muted with a dashed border. Open and Closed = muted, Planned = accent, In progress = warning, Shipped = success. Always show the text label too.

**Colour use:** neutrals carry most of each page. The home hero is one solid ultramarine field with white cards on it. Burnt orange appears only on votes, so it stays distinct from the crimson used for delete and errors. No gradients or glows.

Preview: [preview/home.html](preview/home.html).

## Theme
Light, dark and system, using `next-themes` with `attribute="class"`, `defaultTheme="system"` and `suppressHydrationWarning` on `<html>`. The toggle is in every navbar.

## Typography
| Role | Font (`next/font/google`) | Use |
|---|---|---|
| Display | Bricolage Grotesque, 600–700 | Headings, large numbers |
| Body | Geist, 400–600 | Text and controls |
| Mono | Geist Mono | Version numbers and code only |

Bricolage keeps its default width, with `letter-spacing: -0.02em` on h1 and h2. Vote counts and stats use `tabular-nums` so they don't shift as they change.

Scale: 14, 16, 20, 25, 31, 39, then `clamp(2.75rem, 6vw, 4.5rem)` for the hero. Body line height 1.6, measure at most 70 characters.

## Depth and shape
| Level | Use | Treatment |
|---|---|---|
| 0 | Page | `--bg` |
| 1 | Cards | 1px border, small tinted shadow |
| 2 | Hovered card | `translateY(-4px)`, larger shadow |
| 3 | Navbar, dialogs, toasts | Translucent surface with `backdrop-filter: blur(12px)` |

In dark mode, raise levels with lighter surfaces as well as shadows. Radius: 8px controls, 16px cards, 24px stack cards, full for badges. An inset box uses the outer radius minus the padding, and at least 8px.

The release stack shows depth before any movement: the second and third cards scale to 0.96 and 0.92 and use `--surface-2`. In dark mode, stack cards get a `rgb(255 255 255 / .14)` border and a deep navy shadow so they separate from the hero.

## Layout
- **Home:** headline and actions left, release stack right; stacked on mobile. Then a sticky scroll section showing publish, vote and ship, and a live widget preview.
- **Changelog:** timeline with a sticky date rail. **Roadmap:** four columns, one per status. **Docs and dashboard:** sidebar and content.

```
| navbar (glass)                         theme |
| Headline                    ┌──────┐         |
| Short line                ┌─┤v2.3  │         |
| [Changelog] [Docs]      ┌─┤ └──────┘         |
|                         │ └──────┘  depth    |
```

## Motion and interaction
Tokens: `--fast: 150ms`, `--base: 250ms`, `--slow: 600ms`, `--ease-out: cubic-bezier(.16,1,.3,1)`. Animate only `transform` and `opacity`.

| Effect | Where | How |
|---|---|---|
| Release stack tilt and scroll depth | `/` | CSS `perspective`, `translateZ` + Motion `useScroll`, `useSpring`; tilt at most 8° |
| Smooth scrolling | `/` only | Lenis |
| Pointer spotlight | Feature cards on `/` | Lights only the 1px border near the pointer; no background glow |
| Navbar change on scroll | `/` | Transparent with hero colours on the hero; glass with page colours after it (`IntersectionObserver`) |
| Card lift | Public cards | CSS |
| Scroll reveal | `/` and `/about` | CSS `animation-timeline: view()` behind `@supports` |
| Page transitions | Public pages | View Transitions; progressive enhancement |
| Vote pop | Upvote button | CSS keyframes, `--signal` |
| Pending, success, error | All forms | Button spinner and toast |

## Libraries
| Package | For |
|---|---|
| `next-themes` | Theme switching |

Motion uses CSS, React `ViewTransition`, a small pointer handler for the tilt and an `IntersectionObserver` for the navbar. `motion` and `lenis` were planned but not added.

No `three` or React Three Fiber. CSS 3D keeps the text real, selectable and indexable, keeps `/` static, and adds far less JavaScript.

## Performance and accessibility (required)
- The headline renders on the server and is the largest paint. Nothing hides it while JavaScript loads.
- `prefers-reduced-motion`: no tilt, smooth scroll or reveals; the stack shows as a still layout.
- Touch and narrow screens: no tilt, a flat stack.
- Text contrast at least 4.5:1, visible focus rings, 44px touch targets, everything usable by keyboard.
- Lighthouse on `/`: performance and accessibility 90 or higher.

## Copy
Plain verbs and sentence case. The same word through a flow: "Publish" shows "Published". Empty states say what to do next.

## Don'ts
Decorative gradient blobs, emoji as icons, scroll hijacking, motion on every element, glass behind long text, animation in data tables.

## Build order
Tokens, theme and fonts first; then components; the release stack after all pages work.
