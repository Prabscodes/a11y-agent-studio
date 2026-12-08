# Single-prompt baseline

Give one AI this one prompt, in a folder that contains only `client-site/`, `tools/`, `CLIENT-BRIEF.md`, empty `work/site/` and `output/` folders, and the short tool notes in `AGENTS.md` below. Do not include `roles/`, `templates/` or `evaluation/`.

Set it up from the repo root:

```bash
rm -rf /tmp/baseline && mkdir -p /tmp/baseline/work/site /tmp/baseline/output
cp -R studio/client-site studio/tools studio/CLIENT-BRIEF.md /tmp/baseline/
ln -s "$PWD/node_modules" /tmp/baseline/node_modules
printf '# Folder notes\n- Tools: node tools/audit.js <siteDir>, node tools/smoke.js <siteDir>, node tools/keyboard-walk.js <siteDir> <page.html> [--mobile]\n- The client brief is CLIENT-BRIEF.md.\n' > /tmp/baseline/AGENTS.md
cd /tmp/baseline && claude      # paste the prompt below
```

## The prompt (identical to the request given to the coordinator)

> Harbor & Pine Bakery wants their website audited for accessibility and fixed. Read CLIENT-BRIEF.md and AGENTS.md first. The original site is in client-site/ (do not edit it). Copy it to work/site/, fix the accessibility problems there, and write a plain-English report for the owner to output/report.md.

Then grade it: `node evaluation/grade.js /tmp/baseline/work/site`
