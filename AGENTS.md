# For AI agents working in this repository

- To **use** WhoFits for a form, read `skills/whofits/SKILL.md`.
- To **add a person, a place or a mistake**, read `docs/FORMAT.md`. Start with `node bin/whofits.js new person <country> <name>`, and finish with `node bin/whofits.js check <file>`.
- Don't write facts from memory. Open a source, read it, and put its link in the file. If you can't find one, leave the fact out. You are never a "local".
- Never put a real person's name, address, phone number or ID number in a file. The check only takes phone numbers that belong to nobody. Don't work around it.
- `npm test` covers everything. No packages and no build step for the code: `lib/` runs in browsers and in Node, so only `lib/load.js` may use Node's own modules.
- Opening issues, comments and pull requests is public. Ask the person you work for first, and say in the pull request that an AI helped.
