# Task: build a marketing site

A landing page, a pricing page, a sign-up page, a launch or brand page: pages
whose job is to persuade. It assumes a direction is written (`sable docs
setting-a-direction`). The page register's mechanics (regions, type tiers,
widths) are in `sable docs building-a-page`.

A marketing page is the one place Sable's calm product defaults work against
you. Followed unchanged they give a correct page of evenly spaced bands with a
heading on the left and small grey text on the right: nothing wrong, nothing
remembered. A marketing page needs a visual idea, a hero that is an event, and
sections that change shape as the argument changes. Motion and display type
are welcome here (`sable docs building-an-expressive-surface`); the pricing
table and the sign-up form under them stay calm.

The numbers below were measured on live pages (Mercury, Stripe, Attio, Notion
and others). They are starting ranges with reasons, to be bent by the
direction.

## Decide the page's idea first

Before any section, answer three questions in the brief.

1. **What is the one visual idea of the first viewport?** One thing, done
   with conviction: the product itself, large and cropped; a single piece of
   brand imagery; a wall of customers' work; type alone at real scale. Several
   small effects cancel each other.
2. **What is the art made of?** For a product, the product is the art. Not a
   full screenshot shrunk until it is unreadable: one moment of the UI,
   enlarged, cropped, an edge faded or run off the frame, a second object
   overlapping it. Build it from the same Sable components the app uses, at a
   size where the words in it can be read, filled with one coherent fictional
   customer. If the product is not visual, the art is photography,
   illustration or the type. [using-media.md](./using-media.md) decides what
   imagery, video and motion are for and how a set holds together;
   `sable docs creating-design-assets` is how each asset is made. A page with
   no art at all is a decision to make on purpose, not a default.
3. **What is the argument, in order?** Each section answers the question the
   previous one raised. Write the list of questions; that is the page.

## Typography: a system first, then one move

A marketing site is visual design, and most of its quality is typographic. The
safe and the strong version are the same thing here: a small system, held
exactly, with one deliberate move on top. Measured on Linear, Stripe, Vercel,
Notion, Ableton and PlanetScale, and on a test build that an owner called
"struggling typographically": the test build did not have more styles than
the references (14 against 4 to 19). It assigned them badly. Two faces shared
three sizes, five section headings used four sizes, and one size did five
jobs. So the discipline is in the assignment.

Write the type system down before composing: each style, its size, and the
one job it does. Then build from that list only.

1. **A scale with a hole in it.** Two or three text sizes close together (14,
   16, 18 to 22), then a jump of 1.8 to 3 times to the display sizes, of which
   there are two or three. Three or four sizes carry 90% of the text on the
   references. Sizes that are near each other (30 and 34, 42 and 48) look
   like mistakes. *Break it* when colour alone carries the hierarchy at one
   size, as Stripe does.
2. **The face predicts the role.** One family is enough: five of six
   references use one, with traces of mono. A second family gets one job a
   reader could name (the customer's spoken words; the display line) and never
   appears at the same size as the first, so the reader always knows which
   voice is speaking. On the test build serif and sans both appeared at 22,
   30 and 76px, and the idea (serif is speech) dissolved. *Break it* for a
   single quotation.
3. **Peers get one style.** Every section heading is the same size, weight
   and face: Vercel sets 56px five times, Linear 32px five times. A change of
   size claims a change of rank. One exception is allowed, at the page's
   turning point or its close.
4. **Change one variable at a time.** Claim and explanation at the same size,
   differing only in ink, is the commonest move on the strongest pages. Size,
   weight, face and colour all changing together is a shout. *Break it* for
   the hero.
5. **Two or three weights.** Regular for text; 300 to 590 for display, since
   size already gives the emphasis.
6. **Set the measure.** 45 to 60 characters a line for copy, about 30 for
   captions, 35 to 50 on a phone. *Break it* for text that is scanned, not
   read.
7. **Leading tightens as type grows.** 1.4 to 1.6 at 16px, 1.1 to 1.25 at
   32px, 0.95 to 1.2 from 44px. Sable rounds line heights to the baseline
   step, so check the render. *Break it* when ascenders and descenders touch.
8. **Tracking is set per face.** 0 to −0.04em at display sizes and near zero
   on text. Notion uses 0, Linear −0.01 to −0.022, Vercel's own face −0.06.
9. **A column grid, and few edges.** Build on twelve columns and start text
   on two to four of them; aim for two thirds of the text on three left edges.
   The grid is what lets layouts vary and still read as one page. *Break it*
   with one object that visibly ignores the grid.
10. **Vertical space repeats.** One interval above every section heading (the
    references use 150 to 260px) and a clearly smaller one below it.
    *Break it* to isolate one statement.
11. **Align to the start.** Most references centre under a sixth of their
    text blocks; centring gives up the shared edge. *Break it* for a short
    hero or the close.
12. **Then make one typographic move,** and keep everything else plain: an
    outsized line, an italic phrase, hung punctuation, a display face. That
    move is the page's voice. Granola and Wispr Flow are looser than this
    (13 to 15 sizes, five heading styles) and hold together because their
    faces and illustration predict the role; that warmth is their brand, and
    it is a direction to choose, not a default to copy. Notion's home page is
    strict: four sizes, one face.

These are the rules a typographer learns before breaking them. Break one on
purpose, say which and why in the brief, and keep the rest.

**The test:** list every heading, quote and figure on the page with its face
and size. Merge every difference you cannot explain.

## The hero

- **A headline of three to eight words that takes a position.** Swap in a
  competitor's name: if it still fits, it says nothing. "Payroll that runs
  itself on Thursday" survives; "The all-in-one platform for teams" does not.
- **Make it an event.** The hero's type is not the top step of an even ramp:
  measured heroes run 48 to 120px and about 1.5 to 3 times the section
  headings below them. Use a display tier (`text-display-lg` to `-3xl`) and
  set its weight and tracking in the preset for this face; many strong heroes
  sit at weight 400 to 600 with tight tracking, where a default 700 to 800
  reads as crude. Check the rendered line breaks at desktop and phone.
- **A lede of at most two lines** at desktop, in `text-body-lg`.
- **Two actions at most,** one filled, labelled with the act ("Start free",
  "Open an account"). The same filled action closes the page, so the visitor
  learns one action; the second button can go by then.
- **The art starts in the first viewport,** even if it runs below the fold.
  A hero that is only text over an empty band needs the type to be the art.

## Sections

- **Change the layout as the argument changes.** A split, an unequal bento,
  one wide product moment, a ruled index, a quote, a row of figures. The same
  silhouette three times in a row tells the visitor the content is filler;
  if the content really is three equal things, show them as one group.
- **Give the page a second and third high point.** After the hero, plan where
  the eye lands again: a full-width product moment mid-page, a large quote, a
  dark band. A page that peaks once and then flattens reads unfinished.
- **Let the visual make the point and caption it in the open:** a title of 16
  to 24px and two lines of muted text under the media. The feature title can
  be small because the image is doing the work.
- **A statement can replace heading plus paragraph:** one sentence in ink that
  continues in muted ink at the same size. It reads as one thought and halves
  the number of text blocks.
- **Left-align after the hero.** Centre the hero, one statement and the close
  at most. Long centred text has no edge to scan.
- **Hold one content width, and a small set of section spacings** (about 1024
  to 1280px wide; 96 to 160px between sections). Two spacings are enough: the
  larger around the sections that carry the argument, the smaller around a
  band that already separates itself with colour. Space divides sections; a
  hairline between every pair is usually redundant.
- **Pace the page with layout and space, not with new type sizes.** A long
  page reads as even when every section is a heading, a block and the same
  gap. Vary what the sections are (a full-width figure, a two-column
  comparison, one statement alone in a band), cut what repeats an earlier
  section, and let one section in the page break the pattern. Do not make the
  peak by inventing a size: a quote at 76px under a 42px heading outranks the
  heading, and three more one-off sizes later the page has no scale. Emphasis
  comes from the sizes the scale already has, from position and from the
  space around a thing.
- **Dark is structural:** one long band or the whole page, not alternating
  stripes.
- **Colour stays in the imagery and the one action.** Text, chrome and
  grounds are neutral, so the colour that appears is the product's.
- **Eyebrows, announcement pills, icon columns and gradient type** are all in
  use on excellent pages. They work as small, literal, consistent supporting
  devices. They fail as the page's main idea, or by habit above every heading.
  Use one because this page needs it.

## Proof

- Put proof near the top and make it specific: recognisable logos, a named
  person with a role and a face, figures with a unit and a noun.
- **Never invent customers, logos, quotes or statistics for a real business.**
  For a fictional sample, say it is sample content. When there is no real
  proof yet, show the product working instead of a fake testimonial.

## Pricing

- Each plan: its name, the price with its period and what it is per, who it
  is for in a line, the action, then what it adds over the previous plan
  ("Everything in Team, and:").
- **Emphasise one plan with one device** (a fill, a ring, a label), not all
  three at once.
- Prices are figures: `text-num-xl` or `-2xl`, in the text face.
- The plans do not have to be three equal cards. A ruled table with the plans
  as columns, a featured plan beside a compact list of the others, or a
  single price with a slider can fit the product better.
- The comparison table and the questions follow. Group the comparison's rows
  and keep it readable on a phone (a plan switcher over one column beats a
  squeezed four-column table).

## Sign-up

- Leave the marketing chrome: the mark, one column of about 400 to 480px, the
  fewest fields that work, one filled button.
- Say what happens next and what it costs beside the button ("No card
  needed").
- The other half of the page can restate the product in one image or one
  quote. It does not need the navigation.

## Footer and navigation

- A header with the mark, four or five links and the one action. On a phone
  the links go in a menu; they do not disappear.
- A footer of real links in a few text columns, in small type, with the legal
  lines a real business would carry. No second pitch.

## Before calling it done

Capture the full page at desktop and phone and look at it small, as a strip.

1. Where are the high points? If there is only the hero, add one or cut the
   page shorter.
2. Do three neighbouring sections share a silhouette?
3. Is the art readable at the size it is shown, and is it this product's?
4. Read only the headlines top to bottom. Do they make the argument alone?
5. Delete every line that restates the one above it.

Then run `sable inspect` and the critique (`sable docs design-critique`).
