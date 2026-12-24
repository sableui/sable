# Task: set a design direction before you build

Sable's components and foundations make a screen correct. They do not make it
this product's: the default theme, the nearest pattern and the stock cards come
out tidy and interchangeable. The difference is a direction: a short set of
commitments, made before composing, that every later choice answers to.

Every `build` needs one, and so does a `polish` whose complaint is "it looks
generic". It is seven lines under "Direction" in `design/brief.md`, not a document.

## The core

Write each as a choice someone could disagree with. "Clean and modern" commits
to nothing. "13px UI type, one ink-coloured action per view, lists flat on the
page" does.

1. **What each key screen is for, and what leads.** One sentence per screen:
   the question the person opens it to answer, and the element that answers
   it. That element is the largest, highest or most contrasted thing on the
   screen. A home screen that answers "how much do we have" leads with the
   balance, not with a page title and four equal tiles.
2. **The company it keeps.** Two or three real products this should sit
   beside, and from each one relationship you take and one you leave. "Linear's
   flat dividerless lists, not its indigo. Mercury's calm money typography, not
   its serif marketing." This is where a thin brief gets a point of view.
3. **Type character.** The family or families and why; how wide the scale runs
   (a working tool lives within about 2:1 from largest to smallest text, a
   marketing hero can be five times its body); how heavy the display weight is.
   A second face is a real choice when it has one job and contrasts clearly
   with the first. It fails when it appears by habit, leaks into chrome, or
   shares a size with the first face. On a marketing site write the whole type
   system down here, each style with its size and its one job
   (`sable docs building-a-marketing-site`, "Typography").
4. **Colour posture.** The temperature of the neutrals, what colour the
   primary action is (ink is a legitimate choice, and it frees colour to mean
   state or data), and the few places saturated colour may appear. Say which mode
   opens first and picture the scene that decides it: who, where, in what light. A
   night porter at a dim desk opens dark; a surveyor in the sun opens light. "It is
   a developer tool" is the category talking, not the scene.
5. **Density and shape.** Row heights for this product's data, the radius
   posture (tight and technical, soft and consumer), and what gets a container
   versus what sits flat on the page.
6. **The device.** One thing that belongs to this product, given one full
   treatment where it matters most and then used only where it still says
   something. Repeated on every row and card it shouts; every test build that
   did that was marked down. It might be a status glyph family, a numbered
   spine, a house chart style; one copied from a guide is not this product's.
7. **The objects and the material.** First the product's own objects: what
   the person holds, moves and proves (accounts, cards and receipts; projects,
   deployments and logs; people, messages and deals). Name the two or three
   that get a form of their own, because this is what makes a bank look like a
   bank and not like a list with money in it. Then what the visual interest is
   made of: the product's own UI enlarged and cropped, the marks and logos its records carry (supplied files, or initials coloured by name; never invented ones),
   photography, illustration, video, a 3D object, data, type alone. Say
   whether media leads, supports or is left out on purpose
   ([using-media.md](./using-media.md)): a product about things people look at
   is led by its pictures. And the sample world: one
   coherent fictional customer with uneven, believable data on every screen.

Then test it. Put a competitor's name on it: a line that still fits describes a
category. Put it on another kind of product: what still fits is a house style. And
say how it differs from what you reach for by habit (lately dark teal, Instrument
Sans, a top bar, one big plain-spoken headline) on at least two of colour,
typeface, frame and headline voice.

## When to read the rest

- **Where the direction comes from**: when there is a filled brief, a design, a
  brand or a reference to work from, or nobody to ask.
- **Starting points by kind of product**: before writing the seven lines. Print
  your kind only, for example `--section "Banking"`.
- **Carry the idea to every screen**: filling the brief's "Screens" table, before
  composing.
- **Test it before building**: once the seven lines are written.
- **Show three directions**: when the look is open, which is most new builds.
- **Study what was supplied**: whenever there are images, screenshots, art direction or a
  product they named, before writing the seven lines.
- **Put it where the build can read it**: writing the preset; which commitment
  lands in which token.

## Where the direction comes from

The questions for the user, and what to do with what they have, are in
[the skill](../../skills/sable/SKILL.md) ("Start with a conversation"). What each
source gives the seven lines:

| The user has | The seven lines |
|---|---|
| A filled `design/brief.md` | Their answers are the direction. Write the lines from them, propose only what is blank, and note under "How I read it" where you had to interpret ([writing-a-creative-brief.md](./writing-a-creative-brief.md)). |
| An idea and little else | Show three directions (below). Write the lines from the one they pick. |
| Their own designs | Write down the lines you observe in them, and confirm what is fixed and what is open. Do not "improve" a decided design toward Sable's defaults. |
| A brand | Colour and type are fixed. Density, containment, what leads and the device are still yours to propose. |
| A reference, images or art direction | Study it for layout and treatment, not only colour ("Study what was supplied"). Name the relationships you will take and the ones you will leave. |
| A build they are unhappy with | Critique it first (`sable docs design-critique`). The lines name what changes and what stays. |
| Nobody to ask, or "you choose" | Derive them from the product and its users with the starting points below, and state them when you deliver. "Sable's default" is not a direction. |

## Carry the idea to every screen

In all four builds of one trial the idea was strong on the main screen and faded
on the rest. So before composing, fill the "Screens" table in the brief
with a row for each secondary screen, not only the signature ones: what leads,
what the idea does there, and what it does on a phone. "Left out on purpose:
settings is a plain form" is a good entry. A blank one is the fade starting.

| Screen | What leads | The idea here | The idea on a phone |
|---|---|---|---|
| Home | The balance | The line runs past today to its lowest point | The same line, under the total, in the first screen |
| Pay, review | The amount | The line redrawn with this payment in it | One sentence with the new lowest point |
| Settings | The form | Left out on purpose | Left out |

## Test it before building

- **Swap the name.** Put a competitor's name on the direction. Rewrite every
  line that still fits: it describes a category, not this product.
- **Swap the product.** Put it on a different kind of product: a CRM's on a
  bank. If the frame, the type, the row and the small graphic still fit, it is
  a house style. Change the parts that carry the category: the objects' forms,
  the frame, where colour or imagery is spent. (In one suite, sameness helps.)
- **Say how it differs from your own habits.** A builder has a default, and
  works alone, so it cannot see the last product that came out the same. In four
  recent builds from separate directions two chose nearly the same dark teal,
  two the same typeface (Instrument Sans) and a similar top bar, and all four one
  big plain-spoken headline and clipped sentences. None of these is wrong. Write
  how this direction differs from them on at least two of colour, typeface,
  frame and headline voice, and why that suits this product: "A sidebar of sites, not
  a top bar, because an engineer switches site forty times a day. Headings are
  labels, not sentences, because the status is the headline." If the honest
  reason for a choice is "it is tasteful", that is the habit. When the user
  chose one of these themselves, it stays.
- **Find the disagreement.** Each commitment should rule something out. If
  nobody could object to a line, it is not doing work.
- **Trace it to a token or a component.** Each commitment has to land
  somewhere you can point at, or it will not survive the build.

## Show three directions

The recommended way to set the look of a new build: when it is open and someone is
there, build the real main screen three ways and let them pick. People correct what they
see faster than what they read.

**What to build.** The screen the person will open most, at full size, in a browser,
with the same content in all three and the main action working. Not a mood board, a
palette or a hero alone: a direction has to survive ordinary parts, so draw a list, a
field and an open menu on the screen or beside it. Check a phone width. Leave out every
other screen and state.

**Make them different.** Each starts from another answer to "what leads, and what is
this place?", and then differs in layout, type and material to match. For a boat hire
site: "Harbour wall" (one boat fills the window, its name across it), "Tide table" (the
day's free hours are the page, boats are rows) and "Logbook" (past trips and
photographs lead, booking is a line at the foot). Cover the colours: three that now
look alike are one direction. Make one bolder than you expect them to choose.

**Show them side by side.** One page with the three captures at the same size, each
with its name, one sentence of intent, what it is best at and what it costs, and a link
to the live version. Say which you would choose and why in one line, after the three.
Then wait. They may pick one, or mix: "the first, with the second's type".

**After the pick.** For a mix, say what now leads, and redraw the main screen first if
the mix changed that. Write the brief from the pick
([writing-a-creative-brief.md](./writing-a-creative-brief.md), "Record the pick"),
build the rest from it, and take the other two out of the app.

**What it costs.** In the one project timed, about 17 minutes to show three, before any
of the product existed, and about an hour to build the one chosen. The same product
built with no directions shown took about 30 minutes in all, and came out complete but
safe. Say so when you offer it.

### When to narrow it or skip it

| The situation | Do this |
| --- | --- |
| They wrote a brief that settles the look, or supplied a design or a preset | Follow it. Nothing to pick. |
| Brand guidelines | Colour, type and marks are fixed. Follow them, and offer directions only for what they leave open: layout, what leads, imagery. |
| A brief with the look left blank | Three directions inside what it does fix. |
| "Just build it", "you choose", or nobody there to answer | Pick one. Say which and why in a sentence, record it as "Proposed", go on. |
| A fix, a polish, one screen in a product with a direction, a small internal tool | Skip it. The existing direction holds. |
| One choice is in doubt, not the whole look | Show two versions of that choice only. |

`sable docs developing-taste` and `sable explore` can record the comparison as evidence.

## Study what was supplied

Images, art direction, screenshots and named products are the best material a build
gets, and the usual use of them is too small: sample the colours, put one in a header
band, and lay the page out as before. Ask first what they make possible in layout and
treatment. For each, write three things you can see, then the decision each one causes:

- **The subject:** how large it is, how many there are, what is cropped, what is left empty.
- **The light and ground:** where it comes from, what falls dark, where text could sit.
- **The type:** its size against the picture, and whether it sits on, behind or beside it.

Worked example. Supplied: four stills for a climbing film. Colours only: a grey page, an
orange button, a row of equal cards.

| Seen in the stills | What it makes possible | The decision |
| --- | --- | --- |
| One climber, small, on a face that fills the frame | One subject and a lot of rock | One route a screen, full height; the list is a strip at the foot |
| Low side light, the lower third nearly black | A quiet place for text that belongs to the picture | Facts and actions sit in the dark third, with no panel |
| The title is as wide as the wall, with the climber in front | Type as part of the place | The route's name at wall scale, behind the climber |

If the study changed nothing but the palette, look again. Then take the reason, not the
look. A detail transfers only when the constraint behind it holds here too: Linear's
13px type suits people who live in the tool all day, not a booking page opened twice a
year. Take the relationships and never the artwork itself, unless it is theirs to use.
View the captures or measure the site in a browser; memory tells you where to look, not
what is there. Public "DESIGN.md" write-ups of brands mostly describe marketing sites
and are often out of date.

## Put it where the build can read it

A direction that lives only in prose is forgotten by the third screen. Most of
it belongs in the app's preset (`sable preset --template`, `sable docs
using-presets`), so every component follows it without per-screen overrides:

| Commitment | Lands in |
|---|---|
| Type character | `fonts.sans`, `fonts.display`, `fonts.mono`; `tokens.shared["type-base"]` (the base of the scale, not the size of UI text: at the default 16, table cells are already 13px; 17 suits a reading product; 13 or 14 puts cells near 11px); `type-display-*-weight` and `-tracking` (the bundled display weights are 700 to 800; many strong marketing pages sit at 400 to 600); `type-heading-weight` |
| Colour posture | The neutral tokens (`background`, `card`, `muted`, `border`, `foreground`, tinted toward one hue), `primary` (a brand colour, or ink), the `sidebar-*` tokens (close to the page, not a contrast block) |
| Shape | `theme-radius-*`. The default ladder is soft (12 to 20px on containers). A technical product may want 4/6/8/12; a consumer one may keep or enlarge it |
| Density | `<Density>` and the Workspace register; row heights chosen per table. Inside a Workspace, chrome text is `text-ui-md` (12px) and `text-ui-sm` (11px) on a 16px line: set `type-ui-md-size`, `type-ui-sm-size` and `type-ui-leading` in the preset when the direction calls for 13px rows there |
| The device | A small app-owned part composed from Sable's parts, used everywhere the thing appears |
| What leads | The brief's "Screens" table, then the screen's composition, at 390px as well as on a desktop |

Then record the seven lines in the preset's `direction` field and in the brief.
`sable preset --list` shows the bundled themes; each is a worked example of a
direction, and a fair starting point when its character matches.

## Starting points by kind of product

The strongest products of each kind share a little and disagree about a lot.
Start from what they share, measured on their screens. What they disagree about
is a decision you have to make; skipping it is how every build comes out flat,
off-white and hairlined. [designing-an-app.md](./designing-an-app.md) and [building-a-marketing-site.md](./building-a-marketing-site.md) carry
these into screens. [design-critique.md](./design-critique.md) is how the result is judged
against the direction once it is rendered.

### Developer or infrastructure platform

- **Its own objects:** Projects with a framework mark and a preview of what is
  live; deployments with branch, commit, author and environment; logs with
  levels and timestamps; copyable ids and URLs.
- **What the best share:** 13 to 14px sans, mono for machine output; the object
  and its condition lead, not a page title; verbs (Visit, Redeploy, Rollback) on
  the object; a persistent frame with switchers.
- **Choose, because they disagree:** Vercel: black action, colour only for
  state, white cards on grey, 68px rows, one wide labelled sidebar. Supabase:
  one green as brand, action and data, a single tone with borders, 33px rows, an
  icon rail with a panel per tool, mono caps labels.

### Banking, payments, finance

- **Its own objects:** Accounts with masked numbers; cards with network and last
  four; transfers with from, to, method and arrival; receipts and statements;
  merchant marks from the record's own file where it has one and initials
  coloured by name where it does not.
- **What the best share:** Tabular figures in the text face; settlement visible
  on the amount (pending, failed, reversed are not "done"); the move-money verbs
  beside the balance; trust facts present.
- **Choose, because they disagree:** Mercury: balance at about 28px in a card,
  0.3% colour, light weight, a ruled table at 50px with seven columns. Revolut:
  balance centred on colour that fills half the screen, bold, no rules inside
  panels. Betterment: 77px two-line rows and illustration.

### Work tracker, CRM, records

- **Its own objects:** People with faces, companies with their own mark (an
  uploaded file, or initials coloured by name), messages, stages, an owner on
  everything.
- **What the best share:** 13 to 14px sans ranked by ink before size; status as
  glyph plus word; 36 to 44px rows; the records lead, identity left and facts
  right.
- **Choose, because they disagree:** Linear: flat, dividerless, near-monochrome,
  keyboard first. Attio: tables with typed columns and coloured tags. Notion:
  the record is a page. Decide whether the centre is the list, the board or the
  record.

### Consumer or creative product

- **Its own objects:** The work, the feed, the person: content at size.
- **What the best share:** A face with character; a wider scale; display weight
  chosen, not defaulted.
- **Choose, because they disagree:** How much of the screen the content takes,
  and whether the chrome has a voice or disappears.

### Marketing site for a product

- **Its own objects:** The product's own UI, enlarged; the customer's words; the
  price.
- **What the best share:** A small type system held exactly (three or four sizes
  carry 90% of the text, one section-heading style, a column grid); 16 to 18px
  body; one idea in the first viewport.
- **Choose, because they disagree:** Type-led or image-led; strict and Swiss
  (Linear, Vercel, Notion's home) or warm and illustrated (Granola, Wispr Flow),
  which is a brand choice; where the one colour is spent.

### Editorial, portfolio, brand

- **Its own objects:** The work or the story.
- **What the best share:** The grid is visible; generous space.
- **Choose, because they disagree:** One face or two with clear jobs; whether
  type is the image.
