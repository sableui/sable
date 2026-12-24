# Task: write a creative brief

The creative brief is the record of what your product should look like and why, kept
in `design/brief.md`. Every later screen and session is held to it. There are two ways
to get one:

- **Pick a direction, and the builder writes it.** The usual way. You are shown three
  directions as real screens, you choose or mix, and the choice is recorded here in
  your words.
- **Write it yourself first,** when you already know what you want or have a brand to
  keep. Your answers lead, and the builder follows them instead of showing options.

Either way it holds what only you know: the brand, the taste, the pictures, the thing
you would hate.

```bash
pnpm exec sable brief --template    # save it as design/brief.md
```

Twelve questions, about a page. Three are required: who it is for, the brand,
and what already exists. Leave the rest blank if you want: a picked direction settles
them, or the builder proposes an answer marked "Proposed" that you can change. You can
also ask your agent to go through it with you.

## If you only have ten minutes

Answer in this order. These are the answers a builder cannot make up, and the
ones that move the result most.

1. **What it must not look like** (section 10). One line removes a whole family of
   safe choices.
2. **What each colour means** (section 3). A colour with a job shapes every screen; a
   list of hex values shapes a stylesheet.
3. **Real material** (sections 5 and 11): photographs, a logo, real text, real data. Nothing
   makes a product look less generated.
4. **One reference from outside software** (section 9): a timetable, a record sleeve, a
   shop. References from the same category pull the design toward the category.
5. **One heading in your own voice** (section 7). A single real line sets the tone
   better than three adjectives.

## Record the pick

For the builder. Write the brief as soon as a direction is chosen, before the second
screen, while the reasons are fresh:

1. **Under "The pick":** the direction's name and sentence, who chose it and when, why in
   their words, anything mixed in from another, and what the others were and why they
   lost. The losing reasons stop a later session from proposing them again.
2. **Fill sections 3 to 10 from the screen they chose,** each marked "Picked: ...". Write
   what is on the screen ("one boat fills the window, its name across it"), not the mood.
3. **Keep their own words** in quotation marks wherever they gave them, there and later.
4. **Mark by how firm it is.** Their own answers and "Picked" are fixed until they change
   them. "Proposed" is the builder's and may move.

A later screen is checked against this file, not against memory of the first one. When
the person corrects the design, the correction goes in here too.

## Strong and weak answers

A weak answer fits any product. A strong one rules something out, and someone
could disagree with it. It does not have to be quiet: loud, strange and ugly on
purpose are all directions.

| Section | Tells the build nothing | Gives it something to do | What it changes |
| --- | --- | --- | --- |
| 1. Who and what | "Small businesses" | "A baker at 5am with floury hands, on a tablet on the wall: what do I make today?" | What leads, target sizes, `data-screen` |
| 2. Brand | "Professional" | "Logo in brand/. Druk for headings, because our boxes are printed in it." | `fonts.*`, display weight and tracking |
| 3. Colour | "Blue, trustworthy" | "Red is ours and fills the top half. So an error cannot be red: use black with a mark." | `primary`, `highlight`, status tones, each mode |
| 4. Shape and density | "Clean, lots of white space" | "Thirty rows on a laptop. Square. Only the ticket gets a box, and it has a torn edge." | Radii, row heights, which object gets a form |
| 5. Imagery | "High-quality images" | "Black-and-white portraits, cropped at the chin, on yellow. 12 files in assets/people." | Media posture, one treatment for the set |
| 6. Motion | "Smooth animations" | "The wheel spins for as long as it takes to draw breath. Nothing else moves." | Motion tokens, the one moment that gets it |
| 7. Voice | "Friendly" | "'You owe Sam £12. Sam has noticed.'" | Every heading, button, empty and error state |
| 8. Signature idea | "Something innovative" | "The month is a shelf, and money is jars on it." | The device and the surfaces designed first |
| 9. References | "Like Apple" | "Dutch train signs: one size of type, arrows as pictures. Not the blue and yellow." | What is taken, what reviewers compare with |
| 10. Must not | "Not boring" | "No cards in a grid. Nothing that looks like a dashboard." | A check in every review |
| 11. What exists | "Some content" | "Menu in data/menu.csv, final. Photos are placeholders." | What is used as it is, what is labelled sample |
| 12. How far | "Make it great" | "Thorough. This is what investors see." | Review rounds |

"Modern and clean" appears in most briefs and changes nothing, because every
builder already believes it is doing that. When you catch yourself writing it,
name a place that has the quality and say what it is made of there.

Two answers may pull apart ("calm" and "fills the screen with orange"). Leave
them. Say which wins, or let the builder say how it settled them.

## What Sable does with direction, and what it needs from you

| Direction | How far it goes |
| --- | --- |
| Colour in both modes, typefaces, heading weight, corner radius, motion speed | All the way. These are preset tokens, so every component changes at once. |
| Layout, what leads, density, which objects get a form of their own | All the way. Sable supplies the parts and does not fix the composition. |
| An area that takes its colour from what is in it (a cover, a team, a class) | `ColorScope` re-colours the region from that one colour and keeps its text readable. |
| A drawn material or object (a faceplate, a ticket, a turntable) | Built for your product as an art region. Say what it is made of; it takes real time, so ask for one, not five. |
| Photography, film, 3D, character illustration, a logo | Needs files, or your agreement to generate them. Without either you get a labelled placeholder. The builder never draws a logo. |
| Custom icons | The interface set stays; send your own for the product's nouns. |
| How a menu, field or dialog behaves | Stays Sable's: keyboard, focus and touch targets. Its look follows the theme. |

## How the builder applies a filled brief

1. **Your answers are fixed.** They come before Sable's defaults, the category's
   habits and the builder's taste. Where one breaks a foundation rule it is built
   your way, and the delivery says what the rule would have done.
2. **Blanks become proposals.** Each is written under its question as
   "Proposed: ..." and shown to you with the scope, before building. When the blanks are
   the look itself, you are shown directions that keep to what you did answer. A build
   with nobody to ask goes on and lists them in the delivery.
3. **Interpretations are written down** under "How I read it": "'Loud' taken as
   one full-screen colour and 96px type, not motion."
4. **Each answer lands somewhere that can be pointed at:** sections 2, 3, 4 and
   6 in the preset; 1, 5, 7 and 8 in the seven commitments
   ([setting-a-direction.md](./setting-a-direction.md)) and the screens table;
   9 and 10 with the reviewer; 12 as the review depth.
5. **The reviewer gets sections 9 and 10** with the captures and is asked
   whether the result is what you said you would reject.

## What the builder still decides

The brief says what the product should be like. These stay with the builder,
who writes them in the second half of the same file:

- what the product does beyond the main task, and what is left out;
- what leads on each screen, and what the signature idea does on secondary
  screens and on a phone, including where it is left out;
- exact sizes, spacing and contrast, the dark version of a light-only palette,
  and every empty, loading and error state;
- what to do when an answer does not work on screen. It is shown to you with an
  alternative, not quietly changed.

When two reviewers disagree, or a later one reverses an earlier decision, the outcome and
its reason go under "Decisions and reviews" (`sable docs design-critique`, "When a
reviewer reverses an earlier one").

One product has one `design/brief.md`. A large new surface can have its own
short `design/<surface>/brief.md` with only what differs.
