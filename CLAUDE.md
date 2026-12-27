# CLAUDE.md

The rules for this repository are in AGENTS.md, shared by every AI tool. Claude Code loads them from here:

@AGENTS.md

## Only for Claude Code
- **Plan first** when a task touches more than one layer: write the steps as a to-do list, then work through them and keep it current.
- **Read before you write.** `src/components/dashboard/referral/` is the reference for structure, `celebrations/` a small recent example: page client, hook, service, types, constants.
- **Next.js here is newer than you know.** Read the guide in `node_modules/next/dist/docs/` before you use one of its features.
- **Look at the result** in the browser, not only at a passing build. A local backend must run on port 8080 for real data.
- **Two repositories**: API changes start in `../webtrak1.0`. Read its AGENTS.md before you edit there.
- **Ask first** before you push, or do anything that sends a real message or email. Never print a value from `.env`.
- Personal preferences belong in `CLAUDE.local.md`, which is not committed.
