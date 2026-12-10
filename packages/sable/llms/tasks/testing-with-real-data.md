# Task: test a surface with the data it will really get

Sample data is chosen, usually without anyone noticing, to make a design look
good: names that fit one line, counts that never need a separator, every
optional field filled in. A surface that has only met that data has not been
tested. This pass swaps in the realistic worst case for every value the surface
renders and looks at what breaks. Run it during the finish checklist for any
surface that renders data it does not own (people, files, messages, orders,
amounts, dates), and in an audit before judging layout.

Two ways to do it badly. Nonsense values (`aaaaaaaaaaaaaaaa`, a 5,000-character
name) prove nothing, and the user will rightly say that never happens. And
stopping at long text misses the breaks that ship: the two-letter name, the
missing avatar, the count of exactly one, the empty list, the translated badge.

## 1. List what the surface renders

Write one row per rendered value: the field, where it comes from, its type, its
limit, and whether it can be missing. Include the ones people forget: counts in
headings, relative timestamps, badge and status text, labels that come from
data, tooltips, images, and the list's own length.

| Field | Source | Limit | Can be missing |
|---|---|---|---|
| name | `member.name` | 255 (`schema.ts`) | no |
| email | `member.email` | none found | no |
| role | `member.title` | 120 | yes |
| status | enum: active, invited, expired | n/a | no |
| member count | `workspace.memberCount` | n/a | no |

Read the limit from the validation schema, the database column, the API type or
the input's `maxLength`. "No limit found" is a finding, not a blank. So is a
form that accepts 50 characters saving to a column that holds 255: the longer
value will arrive through an import or the API.

## 2. Build one worst-case dataset

Shape it exactly like the sample data and let it enter the same way: the
fixture, the mock, the props, the API stub. Never edit markup or CSS to produce
a break; that tests the edit. Spread the failures across the first few rows, as
real data does, instead of stacking them all on row one. Use `example.com` or
`.test` addresses.

| Kind of value | Try | What it tends to break |
|---|---|---|
| Names | `Aleksandra Wiśniewska-Kowalczyk`, `Christopher Alexander Montgomery III`, `Jo`, `王秀英`, `Đặng Thị Ngọc Hân`, `نور الهدى عبد الرحمن`, `🦊 Fox`, a missing name | One-line rows, initials, clipped diacritics, right-to-left order |
| Emails, URLs, IDs, filenames | `bartholomew.fitzgerald@northwind-industries-holdings.example.com`, `a@b.test`, a UUID, `Q3 Board Deck FINAL (revised) v12.pdf` | Strings with no break point push siblings off the row; end truncation hides the part that differs |
| Labels from data | `Invitation expired 12 days ago` as a badge, `Benachrichtigungseinstellungen` as a label, twelve tags on one item, an empty title | Wrapped badges, fixed-width buttons, tag walls, collapsed headings |
| Numbers | `0`, `1`, `1284`, `1000000`, `12345678.9` as money, `-42.5`, `142%`, a missing value | "1 members", missing separators, a meter past its bounds, `NaN` on screen |
| Collections | 0 items, 1 item, exactly a page, a page plus one, 1,000 or more, two items with the same name | No empty state, a grid that looks broken with one card, an empty second page, slow scrolling |
| Time | now, 12 days ago, 11 months ago, a future date, a zero timestamp, 23:30 in another time zone | "0 seconds ago", "340 days ago", the wrong day |
| Images | a URL that 404s, no image, a 4000×200 panorama, a 200×4000 strip, a transparent logo on the dark surface | A broken-image glyph, distortion, a card blown out to the image's height |
| States | loading, an API error, partly filled rows, every status at once, a read-only viewer, the signed-in user's own row | Skeletons that don't match, a raw error string, misaligned rows, actions that should not apply to yourself |

Empty, one and huge are their own runs, not rows of the worst case. Do all three.

## 3. Look at it where it lives

Render the worst case at the surface's real container width (a sidebar list is
not a full-page list), then at 320px and at the widest layout it supports.
Repeat with the root font size doubled, in every colour mode the app ships, and
under `dir="rtl"` when the product supports it. Flip between sample and worst
case through a dev-only switch at the data boundary (a `?data=worst` parameter
read where the fixture is chosen), so the same route shows both. It never ships.

Measure where a number settles the question: `scrollWidth` greater than
`clientWidth`, an avatar whose box is no longer square, a trailing action whose
right edge is past its container. Then look at the screenshots. Say which
findings you saw rendered and which you inferred from source.

## 4. Fix with the part that already handles it

Most breaks are a part used without its option, or a hand-built row.

| What you see | Usual cause | Fix in Sable |
|---|---|---|
| Avatar or icon squashed into an oval | A fixed-size box allowed to shrink in a flex row | `Avatar`, `IconTile` and `Entity`'s leading slot hold their size. A hand-built row needs `shrink-0` on the box |
| Text runs past its box | A flex or grid child keeps its content width | `min-w-0` on the text column (`minmax(0,1fr)` in a grid); `Entity` already truncates its title and subtitle |
| An email or URL pushes the row wide | No break point in the string | `truncate` with the full value reachable, `MiddleTruncate` when the end differs, or `wrap-anywhere` where it must be read in full |
| The trailing menu is pushed off or clipped | The middle took all the space | `min-w-0` on the middle, `shrink-0` on the action |
| A badge wraps to two lines | The badge may shrink | `shrink-0 whitespace-nowrap` on the badge, and decide what yields instead |
| An avatar centred against three lines of text looks adrift | `items-center` on rows of varying height | Top-align the row once its text can wrap |
| Wrong initials | `name.split(" ")[0][0]` | Build `Avatar`'s `fallback` from whole characters (`Intl.Segmenter`), first and last word, skipping suffixes such as Jr or III; a glyph when there is no name |
| An orphaned dash or an empty line | A placeholder for a missing optional field | Leave the line out, or reserve its height on purpose |
| "1 members", "0 member" | A hardcoded plural | `Intl.PluralRules`, or one whole string per form so it can be translated |
| `1284`, `0.30000000000000004`, `NaN` | A raw number | `NumberTicker` with `format`, or `Intl.NumberFormat`; guard missing values |
| Digits jitter or columns misalign | Proportional figures | `tabular-nums`, or `text-ui-num` in tool chrome |
| "340 days ago" | Relative time with no ceiling | `RelativeTime` for recent activity; an absolute date past about a week |
| A broken-image glyph | No fallback | `Avatar` and `MediaImage` track the load and fall back |
| A stretched or squashed image | No box | `AspectBox` around `MediaImage` |
| Text cut off with no way to read it | `truncate` and nothing else | A tooltip or a detail view with the full value; `ShowMore` for long prose |
| A long translated label overflows a button | A fixed width | Width from content; never a fixed `w-*` on a control with a label |
| 1,000 rows stutter | Every row is rendered | Paginate with `Pagination`, or virtualise, and say which |

Every long string is one of four choices, made per field:

- **Wrap** what identifies the thing: a name, a title in a detail view.
- **Truncate at the end** secondary text whose start carries the meaning, and
  give the full value somewhere.
- **Truncate in the middle** values that differ at the end: filenames, paths,
  hashes, emails sharing a long domain (`MiddleTruncate`).
- **Clamp** multi-line previews in cards so heights stay predictable
  (`line-clamp-2`, or `ShowMore` when the rest should be reachable in place).

Never truncate a number, an amount or a date someone compares.

When a Sable part itself breaks on realistic data, that is a library defect:
record it with `sable gap`, or patch it (`sable docs patching-a-component`).
Do not restyle the part from outside to hide it.

## 5. Report it so the user can decide

Some breaks are design decisions: truncate or wrap, what an empty role shows,
whether a long list paginates. Report before fixing unless the request already
asked for fixes.

| # | Severity | Field | Worst-case value | What happens | Fix |
|---|---|---|---|---|---|
| 1 | Broken | email | `bartholomew.fitzgerald@…example.com` | Pushes the row menu out of reach at 400px | `min-w-0` on the text column, `shrink-0` on the menu (`MemberRow.tsx:31`) |
| 2 | Ugly | member count | 1 | "1 members" | `Intl.PluralRules` (`MembersHeader.tsx:12`) |
| 3 | Fragile | name | n/a | No maximum in the form or the schema | Add the same limit to both |

**Broken** means content is unreadable, an action is unreachable or wrong data
shows. **Ugly** is readable but visibly wrong. **Fragile** is fine today and
one realistic step from breaking. Follow the table with two short lists:
**Decisions for you** (each with a recommendation) and **What held up**, the
worst cases the surface already handles. The second list shows the test was
real and tells the next person what not to touch.

After a fix, flip through every state again, sample data included: a fix for the
worst case must not spoil the ordinary one. Keep the worst-case fixture beside
the sample data. It is the regression test for the next change.

Reference: [Emil Kowalski's break-ui guidance](https://github.com/emilkowalski/skills/tree/main/skills/break-ui),
adapted as reference material, never installed or invoked. See
[third-party notices](../../THIRD_PARTY_NOTICES.md).
