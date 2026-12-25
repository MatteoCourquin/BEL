# 6. Use one type scale and gold as an accent

Date: 2026-12-25

## Status

Proposed

## Context

An interface review of the nine page types found the same causes behind most defects:

- Gold carried everything on some blocks (frame, title and text of the value cards), so nothing stood out.
- `* { color: black }` set a colour on every element. A parent's colour or opacity never reached its children, which made the footer icons black on black and called for `!important` on about 30 utilities.
- Heading sizes were written twice (element defaults and classes), with a line height of 1.0. Lists, tables and figures fell back to the system font.
- Field borders and placeholders measured 1.31:1 on white, error messages 3.81:1 and hovered footer links 2.72:1, below WCAG AA.

The brand (logo, gold, Inter and Michroma, ruler, round badges) and the page structure had to stay.

## Decision

We will keep the identity and use gold as an accent only, on top of one type scale and one secondary text colour.

- Text colour is set on `html` and inherited.
- `h1` to `h4` and `title` are defined once in `src/styles/utilities.css`; the element defaults apply those classes.
- Secondary text uses `text-muted`, black at 70% opacity. It is the floor: lower values fail 4.5:1 on the light surfaces.
- Cards sit on `--color-surface` without a frame. Every icon sits in an `icon-frame`.
- Buttons and form fields share the `button` and `field` classes.

## Options considered

### Option A — Refine the existing identity through shared tokens (chosen)
- Pros: clients still recognise the site; one change to a token reaches every page; contrast can be tested.
- Cons: the pages keep their current structure, with its limits.

### Option B — Redesign the site from a new direction
- Pros: a bigger visual change.
- Cons: rejected by the site owner, who asked for an improvement of what exists.

### Option C — Fix each component where it fails
- Pros: smallest diff per fix.
- Cons: the same values stay duplicated, and the next page drifts again.

## Consequences

### Positive
- `tests/contrast.test.js` fails when a colour token drops below WCAG AA.
- Components no longer need `!important` to set a text colour.

### Negative
- An element that needs black text inside a coloured parent must now say so.
- `--color-gold` (#a7904a) is for decoration only: it reaches 3.12:1 on white, too little for text.
