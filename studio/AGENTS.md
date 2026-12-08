# Studio rules (read by every agent)

This folder is a one-person accessibility audit-and-fix studio run by a team of AI agents in Herdr.

- If you were given a role name (coordinator, auditor, fixer, reviewer, reporter), read `roles/<role>.md` and follow it exactly. It defines your job, inputs, outputs and quality bar.
- Work only inside this `studio/` folder. Do not read or run anything in `../evaluation/` (it is the instructor-facing grader and must stay unseen).
- Never edit `client-site/`. It is the client's original. The team edits `work/site/`.
- Handoffs happen only through files: task files in `tasks/`, deliverables in `output/`. When you finish a task, set its `Status:` line to `DONE` and stop.
- Tools (Node 18+): `node tools/audit.js <siteDir>`, `node tools/smoke.js <siteDir>`, `node tools/keyboard-walk.js <siteDir> <page.html> [--mobile]`. If a browser cannot open a local port in your sandbox, prefix commands with `A11Y_FILE_MODE=1`.
- The client brief is `CLIENT-BRIEF.md`. Its honesty rule applies to every file you write.
