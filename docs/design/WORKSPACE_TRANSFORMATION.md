# WebTrak 2.0: the brief

The request behind the workspace redesign, kept so that later work can be judged against it. How it was carried out is in
[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) and [SCREEN_INVENTORY.md](SCREEN_INVENTORY.md).

## Goal
Turn WebTrak into one coherent, mature workspace for a company's people operations. The whole product experience changes,
in working code: not a new palette, not a proposal.

> The most important instruction: redesign screens according to their business purpose, not according to a generic
> dashboard template.

## Direction
| Area | What we aim for |
| --- | --- |
| Workspace architecture | Structured navigation, compact headers, operational dashboards |
| Data management | Information-rich tables, contextual actions, organised filters |
| Record management | Structured detail views, contextual tabs, activity history |
| Workflow experience | Purposeful forms, logical field grouping, clear actions |

Zoho Books is a reference for maturity and usability. WebTrak keeps its own identity; nothing is copied.

## Principles
Clarity over decoration. Function over gimmicks. Hierarchy over empty space. Consistency. Productivity over animation.
Reuse. Accessibility. Real workflows over dashboard patterns.

**Avoid:** heavy gradients, glass effects, oversized rounded cards, needless pills, heavy shadows, illustrations without a
job, oversized headings, random accents, space that kills density, the same card grid everywhere, needless motion,
placeholder data and controls that do nothing.

## Starting specification
| Item | Value |
| --- | --- |
| Primary / text / canvas / surface / border | `#2563EB` / `#0F172A` / `#F8FAFC` / `#FFFFFF` / `#E2E8F0` |
| Type | Inter; body 13–14px; page headings 22–26px |
| Sidebar | 224–240px, 56–64px collapsed |
| Header | 52–56px |
| Table rows | 44–48px |
| Buttons | 32–36px |
| Radius | 4–8px |
| Icons | Lucide |
| Motion | 120–200ms, only when it explains something |
| Density | Medium to high |

## Work, in order
1. **Discovery:** audit every screen, component and journey; keep pictures of the starting point.
2. **Direction:** write the design down.
3. **Design system:** one set of semantic tokens and reusable parts, with every state.
4. **Shell:** compact role-aware sidebar, restrained header, search, quick actions, notifications, account.
5. **Every existing screen**, composed for its purpose. No invented modules.
6. **Quality:** workflows, permissions, widths of 1440, 1280, 1024, 768 and 390 pixels, themes, WCAG 2.2 AA, speed.
7. **Refinement:** remove leftovers.

## What must not change
APIs, sign-in, roles and permissions, business rules, validation, workflow behaviour and routes. If the backend lacks
something, write the dependency down instead of faking it.

## Every screen handles
First load, background refresh, empty, no results, partial data, API failure, no permission, failed validation, success,
disabled, long content, large data, lost network, expired session. Never a blank screen, never made-up data.

## Done
Every route reviewed, every applicable screen on the one design system, workflows and roles still working, widths and
accessibility checked in a browser, and `tsc`, `lint`, `test:unit` and `build` passing or their failures written down.
