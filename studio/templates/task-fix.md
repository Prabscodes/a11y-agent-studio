# Task 02: Fix, round <N>

Status: TODO
Assigned to: fixer (Claude Code)
From: coordinator
Role file: roles/fixer.md

## Inputs
- Findings: `output/findings.md`
- Reviewer feedback to address (round 2+ only): `output/review-round-<N-1>.md`. Every REJECT item is mandatory.
- Working copy to edit: `work/site/`
- Do-not-break hooks and brand: `CLIENT-BRIEF.md`

## Deliverables
- Edits in `work/site/` only
- `output/fix-notes-round-<N>.md`

## Done when
All Critical and Serious findings (and all REJECT items) are addressed, `node tools/smoke.js work/site` shows 10/10, notes are written, and Status above is DONE.
