# Task: using imagery, video, 3D and motion as material

A build with no pictures in it is a choice, and often the wrong one. A marketing page
with no imagery asks type to do everything. A game, a store, a media library or a
catalogue of things people care about (cars, records, homes, food) is *about* its
pictures; set as a neat list of names it has lost its subject.

This guide decides whether media belongs, what kind, how much, and how a set looks
like one hand made it. [creating-design-assets.md](./creating-design-assets.md) is how
to plan, source and deliver each asset.

## The core

Ask of every image, clip and moving thing: what does a person know or feel
with it that they would not without it? There are five honest answers.

| Job | What it looks like | Where it belongs |
| --- | --- | --- |
| **It is the subject** | The car, the dish, the listing, the album, the player's character | Catalogues, stores, games, media, portfolios. The picture leads and the interface serves it. |
| **It is evidence** | The product's real UI, a customer's real work, a real place | Marketing pages, case studies, onboarding. It answers "what is it, really?" |
| **It identifies** | A logo, a face, a thumbnail, a cover | Product UI: rows, records, pickers. Small, consistent, and faster to scan than a name. |
| **It explains** | A diagram, a short clip of the interaction, a before and after | Where a sentence would take three and still be unclear. |
| **It sets a world** | A backdrop, a texture, an atmosphere, a title sequence | Entertainment, brand, launch pages. It tells the person what kind of place this is. |

"It fills the space" and "the section looked empty" are not on the list. An
image with no job is decoration, and decoration is where generated-looking
pages come from.

When the person supplied pictures, study what they make possible in layout before
placing any ([setting-a-direction.md](./setting-a-direction.md), "Study what was
supplied").

Then decide the **posture** for the whole product, as the direction decides
colour's share (`sable docs setting-a-direction`, commitment 7):

- **Media leads.** Pictures take most of the first screen. Type gets smaller
  and quieter, chrome recedes, colour comes from the imagery and little else.
- **Media supports.** One or two strong moments (a hero, a signature object)
  and small identifying marks elsewhere.
- **Type and data alone.** A real choice for a dense tool or a typographic
  brand. Say why in the brief, so it is a decision and not an omission.

**A logo or a face is data, never something you draw.** Show the record's own file,
or `Avatar` initials coloured by name.

Take media in this order, and say which in the brief: the user's own, the product's
real screens, made for it to one written art direction, licensed, or an honest
placeholder labelled as one. The same light, angle, ground, subject scale and few
aspect ratios hold a set together.

## When to read the rest

- **By kind of product**: always, but only your kind: `--section "Product UI"`,
  `"Marketing"`, `"Games, entertainment"` or `"Players"`.
- **One hand: art-directing a set**: more than two images, text over an image, or
  colour taken from artwork.
- **Where the media comes from**: before sourcing or generating anything.
- **Video**, **3D and WebGL**, **Motion as material**: before using that medium.
- **Windows, not only pages**: a desktop app, a docked panel or a widget.
- **What it costs**: adding the files to the build.
- **The check**: before review.

## By kind of product

### Product UI

It is not illustration-led, and it is rarely pictureless.

- Give every object its mark: the company's logo, the person's face, the
  file's thumbnail, the site's preview.
- **A logo or a face is data, never something you draw.** In the real
  product it is uploaded by the customer or comes in with the record. So the
  build shows what the product will show: the file when the record has one
  (`<Avatar src={company.logo} fit="contain" shape="square" />`), and initials
  when it does not. Do not draw a logo, trace a real brand's mark, or write
  SVG shapes to stand in for one. Twenty invented logos look like a demo, and
  they hide how the screen behaves on the day most records have no logo.
- Initials do not have to be grey. `tone="auto"` gives each name a steady
  colour of its own, and `variant="art"` sets the initials on a gradient,
  both picked from `seed` (pass the full name or an id). Use a square for a
  company, project or team and a circle for a person. A list of pale grey
  tiles is what reviewers marked down, and colour by name is the fix for it.
  A drawn logo is not.
- What you may make is the thing the product itself produces: the preview of
  a deployed site, the face of a card, a chart. That is product, not a mark.
- The detail view of a visual thing shows the thing large. A deployment has a
  preview; a card has its face; a product has its photo.
- Empty, first-run and success states can carry one drawn or photographed
  moment. One. An illustration in every empty state is a template's habit.
- Motion explains change (where the row went, what the button did) and is
  otherwise still.

### Marketing

Marketing is visual design before it is product design.

- The first screen shows something: the product's own interface at real size
  and real content, a film of it in use, or the brand's imagery. A headline on
  an empty ground works only when the type is the art and is set like it.
- Show the product working, not a diagram of it. A short silent loop of one
  real interaction beats three feature cards with icons.
- Use the real interface, built from the same components, not a redrawn
  cartoon of it. `Browser` and `Phone` frame it when the device is part of the
  story; crop into it when the detail is.
- Pace the page with imagery: full-bleed, then contained, then small and
  repeated. Three identical image-left, text-right rows is a template.
- People and places need to be real, or clearly illustrative. A generated
  "customer" is a false claim.

### Games, entertainment and things people collect

These are led by their art.

- The subject is the hero of every screen it appears on. Give it the space:
  large, uncropped where its shape matters, on a ground that flatters it.
- The interface takes its character from the art's world (its light, its
  typography, its era) and is still an interface: controls stay legible,
  behaviour stays Sable's.
- Statistics about a loved thing are part of the show. A top speed can be a
  gauge; a rarity can be a material. This is where a display face, a texture
  and richer motion are earned.
- Sound, haptics and a moment of ceremony (a reveal, a win) belong here and
  nowhere else in this guide.

### Players

Music, podcasts and recordings are composed, not drawn from scratch: `PlayerBar` with `PlayerTransport`, `MediaScrubber` and
`VolumeControl` in AppShell's `dock`, `TrackList` for an album or playlist,
and `Queue` in an `AppShellAside`. They own the controls and the keyboard;
the audio and the art direction are yours.

## One hand: art-directing a set

A set of images fails as a set long before any one of them fails alone. Fix
these for the whole product and write them in the brief.

- **One treatment.** The same light, angle, ground and finish across the set:
  every car three-quarter front on the same floor; every portrait cropped at
  the same point; every screenshot at the same zoom. Mixed sources are graded
  toward one another (a shared tint, a shared ground) or they read as a
  scrapbook.
- **Subject scale.** The thing occupies the same share of its frame in every
  tile. A grid where one car fills its tile and the next floats in it looks
  broken however good each picture is.
- **A few aspect ratios, chosen.** One for tiles, one for heroes, one for
  detail. Set them on the frame (`MediaImage`, `aspect-*`) so nothing shifts
  as images load.
- **Crop on purpose.** Know each image's focal point and keep it at every
  width; a hero cropped by `object-cover` at 390px often loses its subject.
  Supply a second composition for the phone when the wide one does not hold.
- **Text over images needs a plan,** not a hope: a region of the image kept
  quiet for it, a scrim that belongs to the image's own darks, or the text
  moved off the image. Check the contrast on the worst image in the set, not
  the best.
- **Image and interface share a palette.** Either the interface is neutral
  and the images carry all the colour, or the theme is drawn from the imagery.
  A saturated interface around saturated pictures fights them.
- **Colour drawn from an image has a floor and a ceiling.** Wrap the region in
  `ColorScope` and give it the cover's colour as `seed`: the one the API
  sends (Apple Music's `artwork.bgColor`), or `colorFromArtwork(url)` when
  there is none. It re-inks every component inside, popups included, and
  holds text and controls to contrast on any cover: grey, white and black
  stay neutral, a neon or mid-tone is moved until text reads. `ambient`, a
  neutral that leans toward the cover, is for a page people read, such as an
  album and its tracks. `tinted` is for a card or panel that should be known
  by its colour. `flood`, the cover's colour as the ground, is for one
  full view with little on it, such as now playing. Look at the palest, the
  darkest and the most saturated image in the set, and pass `mode` when the
  scope must stay light or dark with the page around it.
- **Controls over an image belong to the image's quiet part.** Put them
  where the picture is calm, give them their own backing (a blur, a scrim,
  a solid chip) so they pass contrast on any cover (blur alone rarely does:
  [deciding-the-details.md](./deciding-the-details.md), "Scenes and imagery"), and show them on hover
  and on keyboard focus alike. A caption laid over artwork hides the
  artwork; below it or beside it is usually better for anything a person
  came to look at.
- **A real placeholder state.** The frame, a tone from the palette, or
  `GradientArt` with a stable seed, so a missing or slow image is a designed
  state and the layout does not move.

## Where the media comes from

In this order, and say which in the brief and the delivery:

1. **The user's own** assets, read before anything is designed.
2. **The product itself:** its real screens, rendered from the build.
3. **Made for it:** code-native art (SVG, canvas, shader) or generated images,
   to one written art direction so the set holds together. Generated images
   are inspected one by one; hands, text and logos in them are where they
   fail.
4. **Licensed** photography or footage, with the licence recorded.
5. **An honest placeholder,** labelled as one, with the brief saying who
   makes the real thing.

Never ship a picture found online without the right to use it, never present
generated people, places or results as real, and never use another product's
artwork, characters or marks as your own. A fan project built on a publisher's
material says so and credits it; it is the user's call whether that is
acceptable for where it will be published.

## Video

- A clip earns its weight when the subject moves: an interaction, a process,
  a place. A slow zoom over a still is a still.
- Ambient loops are silent, short (4 to 10 seconds), seamless, and paused
  for `prefers-reduced-motion` and when off screen. Always a poster frame, so
  the first paint is the designed image and nothing jumps.
- A video with meaning has controls, captions, and never plays sound unasked.
- One moving thing in view at a time. Two loops side by side cancel out.
- Budget it: the poster is the largest paint, the file is small enough for a
  phone on a poor connection or it does not load there. `Video` handles the
  mechanics; `sable docs layout-stability` is the check.

## 3D and WebGL

Real-time 3D is worth its cost in three cases, and is a liability otherwise.

| Use it when | Not when |
| --- | --- |
| The person needs to turn, open or configure the object (a car, a shoe, a room) | A photograph or a short video shows the same thing |
| The piece is the brand moment of a launch or a game's world | It is a spinning logo beside the headline |
| The data is spatial (a map, a model, a scene) | It is a chart with depth added |

When you do:

- **The page works without it.** A still or a video is the first paint and
  the fallback for no WebGL, low power, a small screen, or reduced motion.
  Load the scene after the page is usable, and only when it nears the view.
- **Input is native.** Drag to orbit inside the canvas only; the page's own
  scroll is never taken over, and the canvas never traps the keyboard. Every
  control the scene offers (colour, view, part) also exists as an ordinary
  Sable control beside it.
- **It matches the art direction:** the scene's light, ground and colour are
  the photographs' light, ground and colour.
- **Measure it.** Frame time on a mid-range phone, memory, and what the fan
  does. Pause when hidden. An effect that drops frames is worse than none.
- Lighter tools first: a CSS 3D transform (`Tilt`), a sprite sequence, a
  pre-rendered turntable video scrubbed by drag. Many "3D" moments are these.

Sable does not ship a 3D engine. Use the project's own (three.js, React Three
Fiber) as app-owned code inside a Sable frame, and keep every control around
it Sable's.

## Motion as material

`choosing-motion` covers motion that explains a change. This is the other
kind: movement as part of the look. It is welcome in marketing, launch and
entertainment work, and it has rules of its own.

- **One idea of movement for the product,** as there is one type system: how
  things arrive, how they respond, how fast. Write it down (the preset's
  motion values, `sable docs motion`).
- **Spend it in one or two places.** A first-screen sequence; the signature
  object responding to the pointer; a reveal on a win. A page where every
  section fades up as it scrolls in is the motion equivalent of a card grid.
- **Scroll-linked motion follows the scroll;** it never replaces it. No
  smooth-scroll libraries, no hijacked wheel, no eased cursor. Tie a
  transform to scroll progress and leave the scrolling native.
- **It responds faster than it shows off.** Input feedback is immediate; the
  flourish happens after, and can be interrupted.
- **Reduced motion keeps the content and drops the travel:** state still
  changes, loops stop, parallax is flat, video shows its poster.
- **Verify by watching and by timing,** not by reading the code:
  `sable docs reviewing-motion`, and frame timing for anything continuous.

## Windows, not only pages

A desktop app, a docked panel and a widget are sized by their window, not by
a phone and a laptop.

- Write the sizes in the brief: the smallest window it must work in, the
  default, the largest. Put them in `.sable/inspect.json` (`{ "widths":
  [1440, 1120, 420] }`) so `sable inspect` measures those instead of a phone.
  Review at each.
- Parts respond to their own width (container queries), because a side
  panel docking in changes the content's width without changing the window.
  Sable's `FilterBar`, `DataTable stack`, `PlayerBar` and `Stepper` do this.
- A narrow desktop window is not a phone: the pointer is fine, hover exists,
  targets can stay compact, and nothing should enlarge for touch.
- As the window narrows, give up chrome before content: the sidebar becomes
  a rail, a docked panel becomes a sheet, and the artwork or the document
  keeps its size as long as it can.
- A compact or mini window is its own layout with one job (the player, the
  timer), designed as carefully as the main one.

## What it costs

Media is where a page's weight and its accessibility failures live.

- Every image has dimensions or an aspect ratio set, so nothing shifts.
- The right size for the slot (`srcset`/`sizes`), a modern format, lazy below
  the first screen, and the one largest image loaded with priority.
- Alt text says what the image is for in that place; decorative images have
  empty alt; text is never only in an image.
- Meaning is never carried by colour, motion or sound alone.
- Check it on a phone, on a slow connection, with motion reduced, and with
  images blocked. Each of those is a designed state.

## The check

- [ ] Every image, clip and effect has one of the five jobs, and the brief
      says whether media leads, supports, or is left out on purpose.
- [ ] Objects with a recognisable mark, face or thumbnail show it: the
      record's own file, or Avatar initials coloured by name. No logo was
      drawn or invented.
- [ ] The set has one written treatment: light, angle, ground, subject scale,
      and two or three aspect ratios.
- [ ] Each hero keeps its subject at 390px, and text on an image passes
      contrast on the worst image.
- [ ] Sources and rights are recorded; nothing generated is presented as
      real; borrowed material is credited and flagged to the user.
- [ ] Video has a poster, is silent unless asked, and stops for reduced
      motion. 3D has a still fallback and leaves scroll and keyboard alone.
- [ ] Motion beyond "explains a change" is spent in one or two named places.
- [ ] Nothing shifts while media loads, and the page is usable before it
      arrives.
