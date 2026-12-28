# WebTrak 2.0: test report, limits and open points

State on 28 Dec 2026, on a local copy with invented people. Screens are listed in [SCREEN_INVENTORY.md](SCREEN_INVENTORY.md),
decisions in [09-decision-records.md](09-decision-records.md) (ADR-016 to ADR-019).

## Automatic checks
| Check | Result |
| --- | --- |
| `pnpm exec tsc --noEmit` | No errors |
| `pnpm lint` | 0 errors, 85 warnings, nearly all the known `react-hooks/set-state-in-effect` |
| `pnpm test:unit` | 421 of 421 pass |
| `pnpm test:e2e:whats-new` | 27 of 27 pass in Chrome |
| `pnpm build` | Passes. Its signed-out pages were opened; it refuses a backend on localhost by design, so signed-in pages were checked on the development server |

## Screens in the browser
A script signs in as a role, opens each route, takes a picture, and reports page overflow, script errors, failed calls
and axe-core findings (WCAG 2.0 to 2.2, A and AA).

| Pages | Seen as |
| --- | --- |
| Home, time, people, work, reports, workplace | Admin 1440 dark, delivery manager and HR 1280, manager 1024, HR 768, employee 390 |
| Learning, Pulse, administration, guide, developer portal | Admin 1440 light, manager 1280, HR 768 dark, employee 390 dark |
| Every signed-in page | Admin 390 light, all 83 routes |
| Sign in, shared links, 404 | Signed out, 1440 light and 390 dark |
| Blank page check | Finance, account manager, office, employee, manager, delivery manager on all 83 routes |

No page scrolls sideways, and axe-core has no finding on a WebTrak page. It has some on the generated documentation site,
which has its own theme.

## Tasks done with real clicks
| Task | Result |
| --- | --- |
| Employee books a room, answers an event, saves a time log draft, changes settings | Saved |
| Employee saves time without a manager | Refused, with the missing field named |
| Manager approves a request | Saved |
| Manager opens an HR page | Sent to Home |
| Admin creates a training; starts to replace an app key, then cancels | Saved; nothing sent |
| HR opens a page for admins only | "You can't open this page" |

Faults these checks found, now fixed: "Book a room" suggested a time that had passed, which the backend refuses; saving one
privacy box in Settings threw away other unsaved edits; a KPI search showed wrong totals for a set; Offboarding was blank
for people without access; Holiday setup offered them an upload the backend refuses.

## Not tested
- Anything that sends an email or a chat message, and a real decision link from an email.
- Google sign-in itself, a valid key-share link, and the WK Business sync.
- Uploads and imports with a real file, the holiday file in object storage, the PDF of the guide.
- The dialogs for an idle session and signing out by timeout, and the error page of a crashed screen.
- Saving a full employee record: the invented data doesn't pass the backend's checks.
- A screen reader used by a person, and phones other than an emulated one.
- Speed under real load. No before and after timing was made.

## What the backend would have to add
| Missing | Effect on the screen |
| --- | --- |
| Policies have no acknowledgement | No "I have read this" |
| Imports keep no history | Bulk imports shows only the current file |
| Verification list has no employee ID; two sets of status words | People are matched by name; both sets are translated |
| No engagement figures | The report says that it isn't connected |
| Project list has no head count | Count shown only inside a project |
| Holiday years stop at the current year | Next year can't be chosen early |
| Employees may not read the project list | The comp-off form offers only allocated projects |
| Admins may not read bench ageing | That part of the report is for HR |

Referral and background verification keep saying "Not available yet", as before.

## Changed behaviour to know about
- An app key is replaced, and training marks are published, only after a confirmation.
- Approving no longer fires confetti, and a sent request no longer flies across the page.
- Allocation pages ask for a billing status when a record has none, instead of assuming one.
- Overview no longer lists leave records or HR's unread notifications; both have their own pages.
- The switch that showed the raw API answer on Resumes is gone.
- Training pages reload their data with the refresh button.

## Open choices, left as they were
- The exit survey's scales start at 1. Starting empty and required would give truer answers.
- Choosing a leaving status starts offboarding before the other fields are checked.
- Saving a score sheet completes everyone, because "Mark completed" is ticked from the start.
- Leaving a chat channel asks for no confirmation.
