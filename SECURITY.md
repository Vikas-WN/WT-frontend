# Security

WebTrak holds people's leave, pay-related hours, documents and reviews. If you find a way to see or change something you shouldn't, please tell us before anyone else.

## Tell us privately

**Never** describe it in an issue, a pull request or a shared chat.

1. **At Webknot:** send a direct message to a [code owner](.github/CODEOWNERS) of this repository, or to the DevOps team.
2. **From outside:** use **Security → Report a vulnerability** on [this repository's GitHub page](https://github.com/gowebknot/WT-frontend/security). If that button isn't there, open an issue that only says you have a security report and how to reach you, with no details.

Helpful to know: what you did step by step, what you saw, which address or version, and what someone could do with it. Use your own account and test data. Don't look at other people's records, and don't try to slow the service down.

## What happens then

We aim to answer within 2 working days and to say what we will do within 5. How fast a fix comes depends on the harm:

| Harm | Example | Goal for the fix |
| --- | --- | --- |
| Critical | Anyone can sign in as someone else, or read many people's data | 1 day |
| High | An employee can see or change a colleague's private data | 7 days |
| Medium | It needs unusual steps or gives away little | 30 days |
| Low | Better protection, no direct harm | The next release |

These are goals, not a contract. We tell you when it is fixed and thank you by name if you like.

## Versions that get fixes

The newest version, the one in `prod`. Older ones are not repaired: move to the newest.

## A key or password got out

Replace it at the provider **first**, then remove it from the code. Deleting the commit isn't enough: it stays in the Git history and in copies.

## How this repository is protected

| When | What is checked |
| --- | --- |
| Every commit, on your computer | Passwords and keys |
| Every push and pull request | Passwords and keys, packages with known holes, workflow files, container settings |
| Every pull request | The finished container: no administrator rights, no private files, no serious hole with a fix; CodeQL reads the code |
| Every Monday | All of it again, and the whole Git history for passwords and keys |

How the website is protected: [AGENTS.md](AGENTS.md#security-and-privacy-always). Pages send security headers from [config/securityHeaders.ts](config/securityHeaders.ts).
