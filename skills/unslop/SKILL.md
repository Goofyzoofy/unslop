---
name: unslop
description: Stop Claude's web and UI output from looking like AI slop. Use whenever building, redesigning, reviewing or writing copy for a website, landing page, app screen, deck or any visual design, and when the user says it looks generic, templated, "AI-made" or "slop". Gives a tell list, a no-stacking rule, a checker script and a fix routine.
---

# Unslop

Most "AI slop" tells are fine on their own. A cream background is fine. An eyebrow label is fine. A card is fine. The slop is the **pile-up**: five or six of them on one page, because the model reached for the same defaults every time. This skill makes you use them rarely, never together, and with a reason.

## The rule

1. **Budget:** a page may show at most **2 distinct tells** from `references/tells.md`, and never both in the same section. The hero gets **zero**.
2. **Reason:** keep a tell only if you can say why this brief needs it (the client asked for it, or the idea cannot work without it). "It looks nice" is not a reason.
3. **Swap, do not delete:** when you cut a tell, replace it with a decision, not with a blank (see "Instead" in the tells file).
4. **Check the pile, not the item:** after building, count the tells on the page, not in a single component.

## Routine

1. **Before building.** Read `references/tells.md`. Write one line: the idea of the page, the one typeface pairing, the 1-2 colours that carry it, and which (at most 2) tells you are allowing and why.
2. **While building.** Reach for the specific thing the brief gives you: its images, its words, its place, its people. Generic structure (hero, three cards, logo wall, FAQ, footer of four columns) is a prompt to ask what *this* brand would show instead.
3. **After building.** Run the checker, then read the page as a visitor would:
   ```
   node ~/.claude/skills/unslop/scripts/slopcheck.mjs <file-or-folder> [--json]
   ```
   Exit code 0 = fine, 1 = pile-up (3 or more distinct tells, or any tell in the hero), 2 = usage error. Fix by removing tells in this order: hero first, then those that sit together, then the rest.
4. **Report** in two lines: which tells remain and why, and what you replaced the others with. Never claim "no slop" from the script alone: it is a regex pass, it misses layout and copy problems.

## Copy rules

- No two-word sentences used as punch ("Built different.", "Simply better."). Vary length; say the thing.
- No filler words: quiet, quietly, real, truly, seamless, effortless, elevate, unlock, supercharge, empower, revolutionize, next-gen, cutting-edge, game-changing, world-class.
- No invented numbers, customers, testimonials, logos or awards. If the brief has none, leave the slot out or ask.
- Em dashes: at most one per page. Prefer a period.
- Headings say what the thing is or does. A heading that could sit on any company's page is wrong.
- Buttons name the action ("Book a visit"), not "Get started" / "Learn more" unless that is truly the action.

## Visual rules

- One typeface family with at most two weights, or two families with a clear job each. A default Inter / system stack is a decision to justify, not a default.
- Colour: one ground, one text colour, one accent that does a job. A purple-to-blue gradient is never the answer.
- Imagery: the user's own photos, real screenshots, or a clearly marked gap to fill. No stock look, no 3D blobs, no abstract gradients standing in for content.
- Layout: let one idea take the whole screen. Vary section rhythm (full-bleed image, two-column text, big quote, table) rather than repeating one container.
- Motion: purposeful and sparse. No scroll-fade on every section, no hover-scale on every card.
- Edges: pick one radius and one shadow level for the whole page, or use none. Borders and rules can replace cards.

## When the brief asks for a tell

If the client or the user explicitly asks for something on the list (for example "a numbered list", "mono labels"), do it. Count it against the budget, keep the rest of the page clean, and do not add a second tell next to it.

## Extending the list

When the user points out a new tell, add it to `references/tells.md` (name, why it reads as slop, what to do instead, a regex if it can be detected) and, if detectable, to `scripts/slopcheck.mjs`.
