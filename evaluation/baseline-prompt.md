# Single-prompt baseline

One AI gets one prompt, in a folder that contains only `client-site/`, `tools/`, `CLIENT-BRIEF.md`, empty `work/site/` and `output/` folders, and short tool notes in `AGENTS.md`. It does not get `roles/`, `templates/` or `evaluation/`.

`scripts/baseline.sh` sets this up in `runs/baseline/` and runs it (`scripts/run-demo.sh` starts it automatically next to the team). Then `evaluation/compare.js` grades both.

## The prompt

The request sentence is defined once, as `BOSS_REQUEST` in `scripts/config.sh`, and both sides receive it word for word:

> New client: Harbor & Pine Bakery. A customer couldn't place an order with her keyboard and screen reader. Audit their site for accessibility barriers, fix them, and give me a plain-English report for the owner.

- **Coordinator (team):** "You are the coordinator. Read roles/coordinator.md and CLIENT-BRIEF.md. *[request]* Run the whole workflow through the team."
- **Single AI (baseline):** "*[request]* Read CLIENT-BRIEF.md and AGENTS.md first. The original site is in client-site/ (do not edit it). Copy it to work/site/, fix the problems there, and write the report to output/report.md."

The only differences are the mechanics each side needs: the coordinator is pointed at its role file, and the single AI is told where the files go (the team gets that from its role files).

## Wording used in the 2026-12-08 rehearsal

The rehearsal ran before the request sentence was shared, so the two sides had the same task in slightly different words:

- Coordinator: "…New client: Harbor & Pine Bakery. A customer couldn't place an order with her keyboard and screen reader. Audit their site for accessibility barriers, get them fixed and independently reviewed, and give me the client report. Run the whole workflow through the team."
- Single AI: "Harbor & Pine Bakery wants their website audited for accessibility and fixed. Read CLIENT-BRIEF.md and AGENTS.md first. The original site is in client-site/ (do not edit it). Copy it to work/site/, fix the accessibility problems there, and write a plain-English report for the owner to output/report.md."

## Doing it by hand

```bash
rm -rf /tmp/baseline && mkdir -p /tmp/baseline/work/site /tmp/baseline/output
cp -R studio/client-site studio/tools studio/CLIENT-BRIEF.md /tmp/baseline/
ln -s "$PWD/node_modules" /tmp/baseline/node_modules
printf '# Folder notes\n- Tools: node tools/audit.js <siteDir>, node tools/smoke.js <siteDir>, node tools/keyboard-walk.js <siteDir> <page.html> [--mobile]\n- The client brief is CLIENT-BRIEF.md.\n' > /tmp/baseline/AGENTS.md
cd /tmp/baseline && claude      # paste the single-AI prompt above
node evaluation/grade.js /tmp/baseline/work/site      # from the repo root
```
