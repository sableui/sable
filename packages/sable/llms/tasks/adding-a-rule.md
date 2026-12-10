# Task: adding a foundation rule

Contributing *to the library*: turning something learned (an article, an audit,
a build review, a correction a user keeps making) into a rule every Sable build
follows. One edit to one object does it; the docs page, `sable docs <slug>`,
`registry.json` and the review checklist are generated from it.

## 1. Check it is not already there

```bash
pnpm exec sable docs typography        # or color, spacing, shape, surfaces, motion, scrolling, accessibility
pnpm exec sable lint --rules
pnpm exec sable inspect --list
```

Most of what a source teaches is already a rule, a lint rule or a component's
behaviour. Record what is covered and stop there for those. A source that
contradicts a rule is worth more than one that agrees: decide which is right
and say why in the rule's `why`.

## 2. Test that it is craft, not a look

A foundation rule holds in every bundled theme and for every product: a line
length, a contrast floor, an alignment, where colour sits. Ask of the rule:

- Would it be right in all six bundled themes, and in a preset with a different
  font, palette and radius?
- Does it stay right for a dense tool and for a marketing page, or does it need
  an `appliesWhen`?

A rule that passes both is a foundation rule. One that depends on the product
or the surface is a **lesson** (`sable learn`, with `appliesWhen` and
`avoidWhen`). One that describes a look (a serif headline, a warm palette) is a
**preset**. Putting a look in a foundation makes every build resemble it.

## 3. Write it in the foundation

`src/foundations/<slug>.ts`. A rule is a sentence someone can obey without the
rationale, and a `why` for when it seems wrong. A `noGo` names the mistake and
what to do instead. Add a `detail` (before/after code) when the fix is not
obvious from the sentence.

## 4. Attach the strongest check that fits

| Check | Field | Use when |
|---|---|---|
| Lint rule | `enforcedBy: "sable-lint: <id>"` | The mistake is visible in source and has no legitimate use (`scripts/lint-rules.mjs`). Fails the check. |
| Test or build gate | `enforcedBy: "<file>.test.ts"` | The rule is about the library's own values: a token pair, a derived colour. |
| Rendered check | `inspect: ["<id>"]` | The mistake is only visible on a rendered page and a brief could ask for it (`scripts/design-inspect.mjs` → `INSPECT_CHECKS` and `probe`). Reports a suggestion; never fails. |
| None | neither | It needs eyes. It appears under "Judged on the rendered screen" in `sable docs craft-review`. |

Prefer a check to a sentence, and a suggestion to a failure whenever a user
could reasonably want the opposite. A new `sable inspect` check must be precise
enough to act on: run it on the docs site's patterns and blocks first, and
either fix what it finds there or narrow the check until what it reports is
real. The registry build fails when a rule names a check that does not exist,
or a check belongs to no rule.

## 5. Make the library follow it

A rule the library's own patterns and blocks break teaches agents the opposite.
Fix them, or add what they need (a utility, a variant, a prop) so following the
rule is the easy path. If a rule keeps being broken, it needs a component or a
utility more than stricter wording.

## 6. Build, and say what changed

```bash
pnpm build:registry      # regenerates llms/, registry.json and craft-review
pnpm test
```

Add a `CHANGELOG.md` entry: what the rule is, how it is checked, and what an
existing app will see (a new lint failure, a new suggestion, nothing).
