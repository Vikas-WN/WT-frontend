# WebTrak 2.0: audit, screens and checklist

State on 28 Dec 2026. The brief is in [WORKSPACE_TRANSFORMATION.md](WORKSPACE_TRANSFORMATION.md), the rules are in
[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), and what was tested is in [REDESIGN_REPORT.md](REDESIGN_REPORT.md).

## What the audit found
1. **Every page was the same grid of cards**, whether the person came to approve, look something up or fill in a form.
2. **Lists could hardly be compared.** Records were cards, and the action sat far from the facts.
3. **Three looks side by side.** Status colours, corners, shadows and text sizes were chosen page by page.
4. **The sidebar did four jobs** (navigation, role switch, account, collapse), so fewer than half of the pages were in view.
5. **Records opened in pop-ups over pop-ups**, and the list was lost.
6. **States were uneven.** Some pages were blank without access, and some failures looked like an empty list.

| Counted in `src/` | Before | Now |
| --- | --- | --- |
| Corners of 16px and more | 288 | 6 |
| Gradients | 26 | 1 |
| Glass effects | 28 | 1 |
| Shadows | 253 | 50 |
| Colours picked by hand for a status | 1325 | 0 |
| Text sizes outside the scale | 375 | 5 |
| Pill shapes | 296 | 86 |
| Hand-made buttons | 207 | 150 |
| Hand-made inputs | 70 | 45 |
| Old button styles | 6 | 0 |

What is left on purpose: round shapes are avatars, dots, switches and progress bars. Hand-made buttons are whole rows,
calendar days and chips, where the shared button would be wrong.

## Checklist for a screen
"Done" below means all of this holds:

- Composed for its job, as one of the nine archetypes.
- Shared tokens and parts only; one page title, one main action.
- Loading, empty, no results, failed with a retry, no access, and saved.
- Looked at in a browser in light and dark, on a phone and on a wide screen, without sideways scrolling of the page.
- No finding from the automatic accessibility check (WCAG 2.2 A and AA rules of axe-core).
- Same endpoints, roles, rules and address as before.

## Routes
"For" is who the page is made for. The backend decides what each person gets.

### Home and overview
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/dashboard` | - | redirect to Home | Done |
| `/dashboard/home` | everyone | Command centre | Done |
| `/dashboard/overview` | HR, Admin, managers | Command centre | Done |
| `/dashboard/profile` | everyone | Record detail | Done |

### Leave and time
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/dashboard/leave` | everyone | Form with live balance | Done |
| `/dashboard/leave/team` | managers, DM, HR, Admin | Approval inbox | Done |
| `/dashboard/wfh` | everyone | Form and own requests | Done |
| `/dashboard/comp-off` | - | redirect to a tab of Leave | Done |
| `/dashboard/comp-off/team` | - | redirect to Team requests | Done |
| `/dashboard/timelog` | everyone | Calendar and day form | Done |
| `/dashboard/timelog/team` | managers, DM, AM, HR, Admin | Approval inbox | Done |
| `/dashboard/timelog/projects` | by role | Data workspace | Done |
| `/dashboard/timelog/employees` | - | redirect to Projects | Done |
| `/dashboard/whos-out` | managers, DM, HR, Admin | Calendar | Done |
| `/dashboard/annual-calendar` | everyone | Calendar | Done |
| `/dashboard/holiday-calendars` | HR, Admin | Settings | Done |

### People
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/dashboard/employee` | HR, Admin | Data workspace and forms | Done |
| `/dashboard/employee/assign-account-manager` | HR, Admin | Data workspace | Done |
| `/dashboard/employee-directory` | HR, Admin | Data workspace | Done |
| `/dashboard/employee-directory/[empId]` | HR, Admin | Record detail | Done |
| `/dashboard/colleague/[empId]` | project colleagues | Record detail | Done |
| `/dashboard/background-verification` | HR, Admin | Data workspace | Done |
| `/dashboard/compliance` | HR, Admin | Data workspace | Done |
| `/dashboard/offboarding` | HR | Data workspace | Done |
| `/dashboard/exit-interview` | employees who are leaving | Form | Done |
| `/dashboard/exit-interview/submissions` | - | redirect to Offboarding | Done |
| `/dashboard/exit-interview/submissions/[empId]` | HR, Admin | Record detail | Done |

### Work
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/dashboard/allocation` | HR, Admin | Data workspace | Done |
| `/dashboard/allocation/talent-pool` | HR | Data workspace | Done |
| `/dashboard/allocation-extension` | managers, DM, AM, HR, Admin | Approval inbox | Done |
| `/dashboard/my-allocations` | everyone | Record detail | Done |
| `/dashboard/clients` | HR, Admin | Data workspace | Done |
| `/dashboard/skills-matrix` | managers, DM, AM, HR, Admin | Data workspace | Done |
| `/dashboard/resumes` | AM | Data workspace | Done |

### Reports
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/dashboard/reports/workforce` | HR, Admin | Report | Done |
| `/dashboard/reports/utilization` | HR, Admin | Report | Done |
| `/dashboard/reports/heatmap` | HR, Admin | Report | Done |
| `/dashboard/reports/bench` | HR | Report | Done |
| `/dashboard/reports/attrition` | HR, Admin | Report | Done |
| `/dashboard/reports/engagement` | HR, Admin | Report | Done |
| `/dashboard/reports/skills` | HR, Admin | Report | Done |
| `/dashboard/reports/compliance` | HR, Admin | Report | Done |
| `/dashboard/reports/bgv-dashboard` | HR, Admin | Report | Done |
| `/dashboard/reports/leave-year` | HR, Admin | Report | Done |
| `/dashboard/reports/lop` | HR, Admin | Report | Done |

### Workplace
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/dashboard/chat` | everyone | Master and detail | Done |
| `/dashboard/announcements` | everyone | Master and detail | Done |
| `/dashboard/events` | everyone | Data workspace | Done |
| `/dashboard/forms` | everyone | Data workspace | Done |
| `/dashboard/celebrations` | managers, DM, AM, HR, Admin | Data workspace and settings | Done |
| `/dashboard/policies` | everyone | Master and detail | Done |
| `/dashboard/meeting-rooms` | everyone | Timeline | Done |
| `/dashboard/assets` | HR, Admin, Office admin | Data workspace | Done |
| `/dashboard/my-assets` | everyone | Data workspace | Done |
| `/dashboard/expenses` | everyone; Finance pays | Data workspace, approval inbox | Done |
| `/dashboard/bug-reports` | everyone; HR and Admin decide | Data workspace | Done |
| `/dashboard/referral` | everyone | "Not available yet"; code tidied only | Tidied |

### Learning and Pulse
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/dashboard/learning-development` | everyone | Command centre | Done |
| `/dashboard/learning-development/trainings` | by role | Data workspace | Done |
| `/dashboard/learning-development/trainings/[trainingId]` | by role | Record detail | Done |
| `/dashboard/learning-development/analytics` | by role | redirect to the right page | Done |
| `/dashboard/learning-development/assessments` | by role | redirect to the right page | Done |
| `/dashboard/learning-development/attendance` | by role | redirect to the right page | Done |
| `/dashboard/learning-development/materials` | by role | redirect to the right page | Done |
| `/dashboard/learning-development/participants` | by role | redirect to the right page | Done |
| `/dashboard/learning-development/scores` | by role | redirect to the right page | Done |
| `/dashboard/learning-development/sessions` | by role | redirect to the right page | Done |
| `/dashboard/learning-development/trainers` | by role | redirect to the right page | Done |
| `/dashboard/pulse` | everyone | Form, approval inbox, report | Done |

### Administration
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/dashboard/masters` | HR, Admin | Settings | Done |
| `/dashboard/uploads` | HR, Admin | Form in steps | Done |
| `/dashboard/apps` | Admin | Data workspace | Done |
| `/dashboard/apps/[id]` | Admin | Record detail | Done |
| `/dashboard/settings` | everyone | Settings | Done |
| `/dashboard/google-connected` | everyone | Result page | Done |
| `/guide` | everyone | Document | Done |
| `/developers` | signed in; in the menu for Admin | Document | Done |
| `/developers/get-started` | signed in; in the menu for Admin | Document | Done |
| `/developers/reference` | signed in; in the menu for Admin | Document | Done |
| `/developers/reference/[endpoint]` | signed in; in the menu for Admin | Document | Done |
| `/developers/errors` | signed in; in the menu for Admin | Document | Done |
| `/developers/security` | signed in; in the menu for Admin | Document | Done |
| `/developers/status` | signed in; in the menu for Admin | Document | Done |
| `/developers/sync` | signed in; in the menu for Admin | Document | Done |
| `/developers/webtrak` | signed in; in the menu for Admin | Document | Done |

### Public
| Route | For | Composed as | State |
| --- | --- | --- | --- |
| `/` | - | redirect to the dashboard | Done |
| `/login` | signed out | Form | Done |
| `/key-share` | with a link | Form | Done |
| `/exit-survey/[token]` | with a link | Form | Done |
| `/quick-action/[token]` | with a link | Form | Done |
| `/integrations-api` | - | Document | Done |
| `/documentation` | - | redirect to the generated site | Done |

Pulse screens can be switched off for everyone in `src/constants/pulseFeature.ts`. They are on.
