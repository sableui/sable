# Finishing a design

A direction gives a screen its point of view. Finish is what makes it read as the
work of someone with ten years behind them and not two. It is a separate pass,
done on the rendered screen after the design holds together and before the
[design critique](./design-critique.md).

The difference is rarely the big structure. In builds measured against Linear,
Vercel, Stripe, Mercury, Attio and Notion, the ideas were sound and the screens
still read as junior because **small decisions did not agree with each other**:
one kind of gap in five sizes, two labels side by side 14px apart in height.

So finishing is mostly making things agree. Work from captures and measured
values, at desktop and at 390px, in this order. The earlier items show on every
screen at a glance; the later ones show when the eye travels along an edge.

Every range below was measured on those products, with the case where strong work
breaks it. A break is fine when you can name why. A near miss never is.

## First: is it useful?

Measurements do not catch this. Four builds passed all of theirs, and between them
still shipped a failed-build log cut off at the error, a sign-up page half
blank, and a record panel that hid the board it came from. On each main screen, at phone
width first, finish the sentence "I came here to..." and look:

- **Can I see it?** The thing the person came for is in the first screen, whole.
  A log opens at the error, scrolled to it, with the line readable to its end.
  A list opens on what needs them.
- **Can I act on it?** The action is on the screen, in reach, and works.
- **Do I know where I am?** A detail keeps its context: what it belongs to, and
  the way back to the same place. A task of several steps shows which step this
  is and how many are left.
- **Does every large area have a job?** Half a screen of nothing is a leftover.

A "no" is fixed before anything else here. Aligning a screen that does not do its
job is wasted.

## The pass

Run it on the real render, at 1440 and 390, then look once at 1920 or wider for what
stopped holding together. It comes after `sable inspect`, which
measures several of these and reports them as observations. A clean inspect is
not a finished design: where it raised nothing, a reviewer found 13 to 18
faults. Each check gives a number or a yes or no. A failure means explain it or
fix it.

1. **Gap per relationship.** The gap under every heading of one level: one
   value, or two with a stated reason.
2. **Separation.** Between groups at least twice inside a group; two-line rows
   at 2 to 1 or better.
3. **Baselines.** Any two texts side by side: 0 to 1px apart, or clearly
   separate.
4. **Parallel columns.** Name, price, button and first item at the same height
   in every column.
5. **Left edges.** No two text starts 1 to 10px apart.
6. **Decoration.** Fills hang outside; text and divider lines stay on the page
   edge, and text stays off the edge of its fill.
7. **Right edges.** Every block ends on the content edge or one inner column.
8. **Dominant size.** One size carries 40% or more; no two sizes within 1px
   doing the same job.
9. **Weight.** Small text at 580 or heavier under about a tenth of a marketing
   page; navigation no heavier than the headline.
10. **Tracking and leading** in range for each size, judged on the render for
    this face.
11. **Lede.** Headline over lede between about 3 and 6, or a deliberate second
    tone.
12. **Last lines.** No stranded words in copy you wrote; reading text 50 to 78
    characters.
13. **Figures.** Stacked numbers tabular and on one edge.
14. **Bars.** One control height, at most two text sizes, one weight for peers.
15. **States.** One focus ring on every stop; siblings hover alike.

Do 1 to 4 first, then 5 to 7, then 8 and 9. Fix each at its source: a gap as
one spacing step used everywhere, a size as a tier, a weight or tracking in the
preset. A one-off nudge leaves the disagreement in place.

Then say what you changed. A finishing pass that changed nothing was not run.

## When to read the rest

Each has the measured ranges, the reasons and when strong work breaks them. Read one
when its checks fail, or when you want to break them on purpose.

- **1. Space**: checks 1 and 2.
- **2. Alignment**: checks 3 to 7.
- **3. Type**: checks 8 to 13.
- **4. Detail**: checks 14 and 15.

## 1. Space: a few distances, used the same way every time

**One relationship, one gap.** List the gap under every heading of the same
level on the page. A finished page has one value, or two with a reason. Linear's
changelog has 12px under every heading; its home page has 109px under three of
its five feature headings, and the two that differ precede a different kind of
content. A page with 68, 56, 48, 40 and 49 under the same heading tier looks
accidental, because a reader learns the page's spacing in its first section.
Decide the gap once, as a token step, and use it everywhere that relationship
appears. Break it when what follows changes kind (text, then a full-width
product stage).

**Three clear distances, not a ramp.** Things are grouped by the contrast
between distances, so the distances have to be far apart:

| Relationship | Measured | In body lines (24px) |
|---|---|---|
| A title and its own text | 0 to 16px | up to about ⅔ |
| A heading and the content it introduces | 12 to 40px | ½ to 1⅔ |
| One section and the next (marketing) | 160 to 256px | 7 to 11 |

Neighbouring values such as 40, 48 and 56 do not read as separate levels. If two
gaps on a page are within a step of each other, make them the same or make one
clearly larger. Space above a heading is 1.5 to 5 times the space below it, so
the heading belongs to what follows.

**Between groups is at least twice inside a group.** In a two-line row, compare
the distance from name to detail with the distance from that detail to the next
row's name, baseline to baseline. Around 1.5 to 1, the list reads as one run of
lines. At 2 to 1 or more, each row is an object. Dense tools compress
everything and keep the ratio.

**Lists that sit side by side share a pitch.** Two lists at 53px and 60px a row
look like a mistake. Give them the same pitch and start, or make them clearly
different objects.

**Size rows, groups and columns from the content in them.** One height for
every row is right when every row holds the same thing. A list where most
rows are one line and a few are two wants the one-line height (about 48px)
with the two-line rows growing, not 60px everywhere. A group of one row does
not earn the gap a group of ten gets: seventeen day headings over one
transaction each is a date column, not seventeen groups. A column sized for
its longest value leaves 250px of nothing beside its typical one; size it for
the typical value and let the long one wrap. When the layout is done, find
the largest empty area on the screen and decide whether it is rest or a
leftover.

## 2. Alignment: exact, or clearly apart

**Side-by-side text shares a baseline.** For any two texts a reader compares
across (a plan name beside another plan's name, a side note beside a heading, a
label beside its value, the three parts of a transcript row), the baselines
match to the pixel, or differ by enough to be plainly separate. A difference of
2 to 30px is the mark to look for. Fix it with `items-baseline`, or by giving
both the same line box, not with a nudge.

**Parallel columns share rows.** In plans, stats and comparisons, the name, the
price, the button and the first list item each sit at the same height in every
column, even when the content above them is uneven. Mercury's three plan
columns hold every row. Use a shared grid (subgrid, or one grid with rows) and
not three independent stacks. Break it when the columns are not comparable, and
then make them obviously different in width and structure.

**Few left edges, and the letters sit on them.** List where each line of text
starts. A finished screen has a handful of edges, each used many times. Two
edges 1 to 10px apart are a miss: a table whose text starts half a pixel off the
heading above it, a list indented by its own padding. Align the letters, not the
boxes.

**Fills hang outside the text edge; text and lines stay on it.** A hovered or
selected row, a highlight or a band goes around the text without moving it: the
fill extends past the column edge and the text stays on it. A highlighted line
that starts 8px to the right of the lines around it has been pushed by its own
padding (use a negative margin equal to the padding, or `box-decoration-clone`
with an outset). Text never touches the edge of its own fill.

A divider is not a fill. It is read against the headings and the other dividers
on the page, so a row rule starts and ends where the text does. A list pulled out
by a negative margin takes its rules with it: they overshoot the heading above by
12px on each side, and on a phone they nearly touch the screen. For a table on
the page set `bleed` on `DataTable` or `Table`, which hangs only the hover and
selected fills outside. In a card use `<CardContent flush>`: there the card's
border is the edge, so the rules run to it and the text keeps the card's padding.

**Right edges too.** Every block in the main column ends on the content edge or
on one named inner column. Three different right edges on one page (a card, a
list and a table each ending somewhere else) read as three layouts.

A large display heading may sit a few pixels left of the column so its first
stem lands on the edge. That is optical alignment and worth doing.

## 3. Type: one size does the work

**A dominant size.** On five of the six home pages one size carries 40 to 78%
of the text. That is what makes every other size a signal. Count yours. If the
most used size has under 40%, or 13, 14, 15, 16 and 17 are all in use, merge:
two sizes within 1px of each other are one size unless their roles differ. Each
size on the screen should have one job you can name. Linear does use four close
sizes on one page, and each has a fixed role.

**Size and weight do not rise together.** Navigation is 400 to 500. Buttons are
400 to 510. Display type is 300 to 600. Text at 580 or heavier is 0 to 9% of
those pages. Small bold text is dark and dense and pulls the eye from a large
light headline; a nav at 14px/600 under a headline at weight 500 has the ranks
backwards. Rank small text with ink (`text-muted-foreground` against
`text-foreground`) before weight. Long reading pages are the exception: their
headings are the scanning tool and can reach 20 to 27% heavy.

**Tracking and leading follow size.**

| Size | Line-height | Tracking |
|---|---|---|
| 14 to 18px | 1.35 to 1.60 | 0 to −0.013em |
| 24 to 32px | 1.10 to 1.33 | |
| 40 to 56px | 1.00 to 1.20 | −0.010 to −0.025em for most grotesques |
| 64px and up | 0.90 to 1.00 | the same or a little tighter |

Very small text can open up a little (+0.02em at 11 to 12px). Tracking depends
on the face: Geist takes −0.06em at display sizes and most faces would close up
entirely. Set it in the preset (`type-display-*-tracking`), then look at the
render. Display type that wraps to more lines on a phone wants slightly easier
leading.

Sable rounds every line height to the baseline step (8px at the default type),
so the ranges are met by choosing the size, not by typing a ratio: 17px text
lands on 24px (1.41), 18px lands on 24 (1.33, fine for a two-line lede, tight
for a paragraph) or 32 (1.78, too open). When a size falls between two steps,
move the size a pixel before anything else. Leave `theme-baseline-split`
alone for this: it rescales every gap on the page, not one tier.

**The lede is in proportion to the headline.** The headline is 2.9 to 5.7 times
its lede; the largest headline measured (120px) has the largest lede (21px). A
172px headline over 17px text is 10 to 1, and the eye falls from the headline
straight to the buttons. Raise the lede (`text-body-lg` is the lede tier at 17px and suits a headline
up to about 96px; above that use a heading tier in muted ink), or do as Stripe does and set it at the headline's
size in a second ink. No lede at all is also fine.

**Measure and last lines.** Reading text runs 50 to 78 characters a line,
feature captions 31 to 55. Headings are balanced and paragraphs avoid a stranded
last word: the six home pages have 0 to 7% of multi-line blocks ending in a
short line. Sable's display and heading tiers balance their lines, and its title and body
tiers avoid a stranded last word; where one still strands, change the width of the block or the words, since you
wrote the copy.

**Numbers are set, not typed.** Any figures that stack (amounts, times, counts)
use tabular figures and share an edge: the right edge for amounts, the left for
times. `text-num-*` does this. A large single figure and numbers in a sentence
look better proportional. Check the face: in some, a tabular comma or colon is
as wide as a digit and "10:04" falls apart; those want the default figures for
times.

**Heading ranks stay apart.** A page title at 18px/500 beside a section title
at 16px/600 is a tie. Make the larger clearly win, or drop the page title when
the navigation already says where you are.

**The scale has a middle.** One large headline and then 13 or 14px for
everything else reads flat, however good the headline is. A screen wants three
or four levels you can see at arm's length: the lead, a second focal point (the
figure, quote or line the lead is about, at roughly half the lead's size),
section titles a clear step above the text (18px over 14, not 15 over 14), and
the working size. The dominant size still carries most of the text; the middle
levels are a few lines each.

## 4. Detail

**The device is developed once, then quoted.** A signature mark (a tick rule,
a strip of bars, a margin line) earns its place where it is large enough to
read, labelled directly, and says something the number beside it does not.
Give it one full treatment on a screen. Small copies are worth keeping only
where they still read at that size and add information: a 12-week strip that
is specks on a phone, or a bar restating the figure next to it, is decoration.
Its form and its colours mean one thing everywhere; if spent is dark on one
screen it is dark on all of them.

**One bar, one height.** Inside one header or toolbar: one control height, at
most two text sizes, one weight for peers. A bar holding 12px/600 links, a
14px/500 button and a 16px/600 brand is four voices.

**Edges are faint, tinted and consistent.** Hairlines are 1px at 5 to 8% of the
ink colour (use `border-border`; do not mix it with `border-strong` on peers).
Shadows are built from two to five faint layers, which is what the elevation
tokens give you; one grey blur looks like a default.

**States are small and complete.** Hover changes fill or ink by one step, in
100 to 300ms, and siblings change the same way. Tab through the first dozen
stops: the same ring on each, including the logo link and anything you built
yourself.

**The phone is a design, not a consequence.** Critics marked it the weak part of
every measured build. At 390px, check that what leads still leads, that the
device is still there, that nothing is truncated to nothing, and run sections 1
and 2 again.

What the phone layouts that passed review had in common: the reading size
stayed at 14 to 16px (a compact desktop density carried over shrinks it to
12 or 13); the lead sat in the first screen, with the bar and filters reduced
to make room (filters behind one button, a page's action in the top bar); the
one action of a flow was pinned to the foot; controls in a row shared one
height, 40 to 44px; and long names wrapped to a second line instead of
cutting. Rows that lost a column moved its value under the name, so no row
was left with a hole.

**Look at the widths between, too.** 768 and 1024 are where a two-column
layout is at its narrowest: names crushed to one letter and columns that
should have stacked passed every overflow check. Capture them
(`sable capture --widths 768,1024`) and look.
