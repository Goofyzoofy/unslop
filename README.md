# unslop

A Claude Code skill that stops AI-made design from looking like AI slop. It lists 44 common tells, sets a budget (at most 2 distinct tells per page, none in the hero) and includes a checker script.

## Install

```bash
mkdir -p ~/.claude/skills && cp -R skills/unslop ~/.claude/skills/unslop
```

## Check a page

```bash
node ~/.claude/skills/unslop/scripts/slopcheck.mjs <file-or-folder>
```

Tells 1 to 20 come from a reel by jonahwest.ai. 21 to 44 were added here.
