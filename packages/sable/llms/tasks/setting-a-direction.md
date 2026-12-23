# Task: set a design direction before you build

Sable's components and foundations make a screen correct. They do not make it
this product's: the default theme, the nearest pattern and the stock cards come
out tidy and interchangeable. The difference is a direction: a short set of
commitments, made before composing, that every later choice answers to.

A direction is required for every `build` and for any `polish` whose complaint
is "it looks generic". It is seven lines under "Direction" in `design/brief.md`,
not a document.

## Where the direction comes from

Work out which of these the request is, then follow that route. Ask when a
person is there to answer; the questions are in the skill ("Start with a
conversation").

| The user has | Route |
|---|---|
| A filled brief: `design/brief.md` with their answers | Those answers are the direction. Write the seven commitments from them, propose only what is blank, and note under "How I read it" where you had to interpret ([writing-a-creative-brief.md](./writing-a-creative-brief.md)). |
| An idea and little else | Ask about the product, the person using it and the feeling, then propose a direction in a few lines and let them correct it. People react better to a proposal than to a questionnaire. |
| Their own designs: a Figma file, screenshots, a folder of mockups | The direction is theirs. Read the designs first (a Figma link through the Figma tools, images by viewing them, a folder by opening it), write down the seven commitments you observe, and confirm what is fixed and what is open. Build to them; do not "improve" a decided design toward Sable's defaults. |
| A brand: colours, fonts, a logo, a site that already exists | The brand fixes colour and type. The rest of the direction (density, containment, what leads, the device) is still yours to propose. |
| A reference: "like Linear", a URL, a product they admire | Study what makes the reference work and name the relationships you will take and the ones you will leave. A reference is a posture to adopt, not a page to copy. |
| An existing build they are unhappy with | Run the critique (`sable docs design-critique`) on it first and say what you found. Keep what works. The direction names what changes and what stays. |
| Nobody to ask (an unattended run) | Derive the direction from the product and its users with the starting points below, write it at the top of the brief, and state it when you deliver. Choosing "Sable's default" is not a direction. |

## The seven commitments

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
   state or data), and the few places saturated colour may appear.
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

## When the direction is open, show it instead of describing it

People choose a direction by looking, not by reading seven lines. When the
user is there and has not fixed the look, build the one signature surface
(the home screen, the hero) in two or three directions before building the
product, and let them pick.

- **Each direction differs on a named axis:** density, type character,
  containment, what leads, colour posture. Say the axis before building it.
  Two versions that differ only in accent colour or copy are one direction.
- **Name them for what they are** ("Quiet ledger", "Dense console"), not A and
  B, and say when each is right and what it costs.
- **Same content, full size, working,** in every mode promised. A direction
  judged from a thumbnail or with dead buttons teaches nothing.
- Do not pick for them in the comparison. After they choose, build from the
  winner and remove the others. `sable docs developing-taste` and `sable
  explore` cover recording the comparison.

Skip this when the user gave designs, a filled brief or a clear reference,
said to just build it, or nobody is there to choose.

## Taking from a reference

Take the reason, not the look. A detail transfers only when the constraint
behind it holds here too: Linear's 13px type suits people who live in the tool
all day, not a booking page opened twice a year. Measure a reference in the
browser or view its captures; memory tells you where to look, not what is
there. Public "DESIGN.md" write-ups of brands mostly describe marketing sites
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
The table gives both, from measured screens. Start from what they share; what
they disagree about is a decision you have to make. Skipping it is how every
build comes out flat, off-white and hairlined.

| Product | Its own objects | What the best share | What they disagree about: choose |
|---|---|---|---|
| Developer or infrastructure platform | Projects with a framework mark and a preview of what is live; deployments with branch, commit, author and environment; logs with levels and timestamps; copyable ids and URLs | 13 to 14px sans, mono for machine output; the object and its condition lead, not a page title; verbs (Visit, Redeploy, Rollback) on the object; a persistent frame with switchers | Vercel: black action, colour only for state, white cards on grey, 68px rows, one wide labelled sidebar. Supabase: one green as brand, action and data, a single tone with borders, 33px rows, an icon rail with a panel per tool, mono caps labels |
| Banking, payments, finance | Accounts with masked numbers; cards with network and last four; transfers with from, to, method and arrival; receipts and statements; merchant marks from the record's own file where it has one and initials coloured by name where it does not | Tabular figures in the text face; settlement visible on the amount (pending, failed, reversed are not "done"); the move-money verbs beside the balance; trust facts present | Mercury: balance at about 28px in a card, 0.3% colour, light weight, a ruled table at 50px with seven columns. Revolut: balance centred on colour that fills half the screen, bold, no rules inside panels. Betterment: 77px two-line rows and illustration |
| Work tracker, CRM, records | People with faces, companies with their own mark (an uploaded file, or initials coloured by name), messages, stages, an owner on everything | 13 to 14px sans ranked by ink before size; status as glyph plus word; 36 to 44px rows; the records lead, identity left and facts right | Linear: flat, dividerless, near-monochrome, keyboard first. Attio: tables with typed columns and coloured tags. Notion: the record is a page. Decide whether the centre is the list, the board or the record |
| Consumer or creative product | The work, the feed, the person: content at size | A face with character; a wider scale; display weight chosen, not defaulted | How much of the screen the content takes, and whether the chrome has a voice or disappears |
| Marketing site for a product | The product's own UI, enlarged; the customer's words; the price | A small type system held exactly (three or four sizes carry 90% of the text, one section-heading style, a column grid); 16 to 18px body; one idea in the first viewport | Type-led or image-led; strict and Swiss (Linear, Vercel, Notion's home) or warm and illustrated (Granola, Wispr Flow), which is a brand choice; where the one colour is spent |
| Editorial, portfolio, brand | The work or the story | The grid is visible; generous space | One face or two with clear jobs; whether type is the image |

`sable docs designing-an-app` and `sable docs building-a-marketing-site` carry
these into screens. `sable docs design-critique` is how the result is judged
against the direction once it is rendered.
