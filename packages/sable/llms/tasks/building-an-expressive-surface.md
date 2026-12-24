# Task: building an expressive surface

A game, a party app, a kids' product, a consumer social feed, a reward or
onboarding moment. These are the page register's sizes and components with
motion, colour and art turned up. Sable's defaults are tuned for products used
all day, where restraint is the craft. On a surface people open for fun, the
same restraint reads as unfinished: correct, aligned and flat.

## The core

- **Decide per surface, and name them in the brief.** A lobby, a hero, a first success
  or a reward is expressive. Settings, billing, the daily form and anything worked in
  for hours stay calm, in `<MotionScope level="subtle">`.
- **Turn up what the calm default leaves out:** one entrance per screen, cards that
  answer the pointer, digits that roll, a celebration when something is won. Use
  Sable's parts for it (`Reveal`, `Tilt`, `NumberTicker`, `Burst`), not keyframes.
- **The art leads and comes from the theme.** Name who makes the real artwork.
  `GradientArt` is its placeholder. A drawn material or object is app tokens and an
  art region, and its controls are still Sable's.
- **Stop where it costs the person.** Nothing blocks input, nothing repeats on a loop,
  what changes many times a second does not animate, and reduced motion still works.
- **It still has to be used.** A novel control is never the only way to do a basic
  thing, and the direction reaches search, settings and lists too. Bold directions
  failed there, not on the signature screen.

## When to read the rest

- **Is this surface expressive?**: sorting the screens.
- **What to turn up, and with what**: building any expressive screen; it names the
  part for each moment.
- **Colour and art**: choosing category colours, artwork, icons or a display face.
- **Your own materials and artwork**: only when the direction has a drawn material or
  object.
- **Where to stop**: adding motion.
- **A bold surface still has to be used**: before review.
- **Verify**: with the page open.
- **Read next**: neighbouring guides.

## Is this surface expressive?

Decide per surface, like every register. One app usually holds both.

| expressive | stays calm |
|---|---|
| a game's lobby, round, result and leaderboard | its settings, account and billing |
| a marketing hero, a launch page | the docs and the pricing table under it |
| onboarding, a first success, an empty state | the form the person fills in every day |
| a feed's reactions, a streak, a reward | the composer, search, moderation tools |

A screen someone works in for hours is never expressive, whatever the brand.
Wrap the calm parts of an expressive app in `<MotionScope level="subtle">`.

## What to turn up, and with what

Each row is something the calm default leaves out on purpose. On an expressive
surface, each one is expected. Use the part named; do not hand-roll keyframes.

| moment | calm default | expressive | with |
|---|---|---|---|
| a screen opens | content is simply there | one entrance: the title, then the items in order | `TextReveal` on the title; `<Reveal delay={index * 60}>` on up to six items |
| a card under the pointer or focus | an edge change | the card answers as an object | `Card` as a link or button (fill lift and ring are built in); `Tilt` around a hero card |
| a number changes | the new value | the digits roll | `NumberTicker` for a score, a count, a timer's seconds |
| a choice moves | the new state | the highlight travels | `ToggleGroup appearance="segmented"`, `Tabs`, `GlidingHighlight` |
| a label changes | the new text | the text swaps in place | `TextSwap` |
| someone wins, scores, joins | a status line | a celebration, once | `Burst` with the event as `trigger`; `LikeButton` for a reaction |
| people are waiting | a static message | the screen is visibly alive | `StatusDot pulse`, `Marquee` for a slow strip of tips, `Skeleton` for what is loading |
| a new item arrives in a list | it appears | it settles in | `motion-arrive` on the new row only |

Read each part before using it: `sable component Tilt --props`, `sable utility
motion-arrive`. The motion parts are exported from the package root.

```tsx
<Grid cols={{ base: 1, md: 2, xl: 4 }}>
	{games.map((game, index) => (
		<Reveal key={game.id} delay={index * 60}>
			<Card render={<a href={game.href} />}>…</Card>
		</Reveal>
	))}
</Grid>
```

## Colour and art

The calm default is a neutral screen with one brand colour. An expressive
surface carries more, and it still comes from the theme:

- **A colour per category, from the palette families.** `<Badge tone="teal">`,
  `<IconTile tone="orange">`, `<Avatar variant="art" seed={name}>`. The
  families are generated from the active theme, so they re-theme with it.
  Never hex. Red and green still mean status.
- **Art where there is no illustration.** `GradientArt` paints from the
  preset's art direction; give each item a stable `seed` and its own `tones`.
  It is a placeholder for real artwork, not a substitute: a game wants its own
  illustrations, and the brief should say who makes them.
- **Icons.** Sable's set covers interface glyphs, not game pieces (there is no
  trophy, map pin or car). Add the product's own with `composeIconSets(appIcons,
  reiconIconSet)`; check a name with `sable icon <name>` before using it.
- **Identity in a preset.** A brand colour, a rounder radius and a display
  face go in the preset (`sable docs creating-a-preset`), never in overrides.
  A display tier is welcome here: one per view, on the thing the screen is
  for (a room code, a score, a title).

## Your own materials and artwork

Some directions need what a component library should not carry: brushed metal,
felt, a turntable. Sable does not ship your brushed metal. It gives it a place
to live, so themes, modes, checks and accessibility keep working. There are two
places, and most of a surface needs neither.

**App tokens, for a material.** Name each part `--app-<material>-<part>`: the
`ground`, the `edge`, the `highlight`, the `shadow` and the `ink` that is read
on it, plus a `texture` or `mask` if it has one. Any value CSS takes will do,
gradients and embedded textures included. Declare them once per mode on the
theme's own selector (`:root` and `.dark`, `[data-sable-theme="deck"]`, or
`appTokens` in the preset, which writes both). Declared on a component's
selector they are ordinary literals, and lint says so.

```css
:root {
	--app-metal-ground: linear-gradient(oklch(93% 0.004 250), oklch(86% 0.005 250));
	--app-metal-edge: oklch(100% 0 0 / 0.75);
	--app-metal-ink: oklch(28% 0.01 250);
	--app-metal-shadow: 0 2px 6px oklch(25% 0.02 260 / 0.35);
}
.dark {
	--app-metal-ground: linear-gradient(oklch(34% 0.006 250), oklch(27% 0.006 250));
	--app-metal-edge: oklch(100% 0 0 / 0.13);
	--app-metal-ink: oklch(93% 0.005 250);
	--app-metal-shadow: 0 2px 6px oklch(0% 0 0 / 0.55);
}
```

Use them by name anywhere: `bg-(image:--app-metal-ground)` for a gradient,
`bg-(--app-…)` for a flat colour, `border-(--app-metal-edge)`,
`text-(--app-metal-ink)`, `shadow-(--app-metal-shadow)`. `sable token app-metal`
lists what is declared, and where. A colour Sable already names stays Sable's:
text that is not on the metal is still `text-foreground`.

When a token's value belongs to the item (the label of this record), declare a
default as above, then set the token itself on the item's element:
`style={{ "--app-deck-label": cover }}`, or on the `ColorScope` around it, whose
popups take it along. Do not write `--app-deck-label: var(--cover-color)` in the
theme: CSS reads that `var()` where the token is declared, so no item's colour
ever reaches it. The same goes for a second token mixed from the first.

**Colour from many items.** `ColorScope` re-inks one region and everything in it:
a player, an album page. For a grid of albums use `sable-surface
sable-surface-ambient` with `style={{ "--ambient": album.color }}`, which is one
CSS mix per tile and keeps the theme's own text and controls. In Chrome, 500 tiles
took about as long to draw as plain cards, and 500 ColorScopes took over two seconds.

**An art region, for a drawn object.** Put `data-sable-art="<name>"` on the
object's root element, and write its CSS under `[data-sable-art="<name>"]`.
Inside, the rules about surfaces, fades, shadows, radii and literal colours
rest. The rules about people do not:

- A control is Sable's, drawn by you: `render` on `MediaScrubber`, `Knob` or
  `Button`, or `useRange`'s `controlProps`. A `<div onClick>` or a hand-written
  drag is a finding (`art-control`).
- The region says what it is (`art-name`): `role="img"` with an `aria-label`
  for a picture, `aria-hidden="true"` for decoration, `role="group"` with an
  `aria-label` when something in it can be operated.
- Motion follows the person's setting (`art-motion`): time it with
  `calc(1.8s * var(--motion-scale))` or a duration token.
- It is an object, not a screen (`art-scope`). Around navigation, a form, or
  more than 60% of the app's markup, lint says it is not artwork.

The deck, with both: the plinth is a material, and the arm is a seek control.

```tsx
import { angularRange, MediaScrubber } from "@sableui/react"

// Degrees clockwise from 12 o'clock: the arm hangs down, and swings 26 across the record.
const sweep = angularRange({ from: 188, to: 214, pivot: { x: 0.85, y: 0.15 } })

export function Deck({ position, duration, seek }: { position: number; duration: number; seek: (seconds: number) => void }) {
	return (
		<section className="rounded-xl border border-(--app-metal-edge) bg-(image:--app-metal-ground) p-6 text-(--app-metal-ink) shadow-(--app-metal-shadow)">
			<div data-sable-art="deck" role="group" aria-label="Turntable">
				<MediaScrubber
					position={position}
					duration={duration}
					onSeek={seek}
					map={sweep}
					render={({ props, areaRef, fraction }) => (
						<svg ref={areaRef} viewBox="0 0 200 200">
							<circle cx="90" cy="110" r="80" fill="#17181a" />
							<g {...props} className="arm" style={{ ...props.style, rotate: `${8 + fraction * 26}deg`, transformOrigin: "85% 15%" }}>
								<path d="M170 30v110" stroke="#c9ccd0" strokeWidth="6" />
								<path d="M170 30v110" stroke="transparent" strokeWidth="28" />
							</g>
						</svg>
					)}
				/>
			</div>
		</section>
	)
}
```

```css
[data-sable-art="deck"] .arm:focus-visible path {
	stroke: var(--ring);
}
```

The second, invisible path is the finger's: the drawing can be 6px wide, the
target cannot.

A file of parts that is only ever drawn inside the region (`arm.tsx`,
`platter.tsx`) says so once, at its top: `// sable-art-part: deck`. Its markup is
then judged as the region's: the surface rules rest and the four above still
apply. Lint checks the claim. It is a finding, and rests nothing, when no element
in the project is marked `data-sable-art="deck"` or when a file outside the region
draws one of the parts. A part used in two places puts the attribute on its own
root instead.

`sable check` lists art and materials on their own lines, with their size, and
counts neither for nor against adoption. `sable inspect` skips the layout
observations inside art, and there and on any app material it measures the text's
contrast, the size of each control and whether its focus shows. Neither says the
drawing is good; look at it in both modes.

## Where to stop

The motion rules still hold; expressive raises how much, not how.

- **One entrance per screen.** Stagger at most six items and finish inside
  about 400ms. A reveal on every section, or on every render, is a delay.
- **Nothing blocks input.** A person can act before an entrance ends.
- **Not on what repeats fast.** A value changing several times a second, a row
  the pointer sweeps across and keyboard navigation through a list do not
  animate; the highlight lands with the key.
- **A celebration marks an event.** It plays when the thing happens, never on
  mount and never on a loop.
- **Reduced motion still works.** Use Sable's parts and they follow the
  policy on their own. State still changes; nothing keeps moving.
- **Exits are quick and plain.** Overshoot is for arrivals.

## A bold surface still has to be used

Three bold directions for a music player each failed the same way: striking
on the signature screen, and unproven everywhere a person does ordinary
things. Before an expressive design is called done:

- **A novel control is never the only way to do a basic thing.** A tonearm
  that seeks, a title that is the progress bar, a word that is a button:
  each needs to show it is a control at rest (cursor, hover, focus ring), to
  carry a name and a spoken value, and to have the conventional control
  within reach for the person who does not discover it. Draw it over
  `useRange`, or `render` on MediaScrubber or Knob, which supply the role,
  spoken value, keys and pointer (`sable docs extending-a-component`).
- **The direction reaches the ordinary screens.** Search, settings, lists
  and queues take the direction's type, colour, shape and density. Left at
  their defaults they read as another app, and they were every reviewer's
  first complaint.
- **Operate the ten most common tasks,** by pointer and by keyboard, at the
  smallest window, and write down the steps and where you hesitated
  (`sable docs reviewing-a-journey`). Then give a fresh reviewer the
  captures and a task list with no notes, and ask what each control does:
  where they are wrong, the design is wrong.
- **Test it on the awkward real content,** not the handsome sample: the
  longest title, the other script, the missing image, the list of 800
  (`sable docs testing-with-real-data`).
- **Alternatives can ship as styles.** When two or three directions are
  worth keeping, offer them as a setting over one shared data and behaviour
  layer: each style a preset for the whole app plus optional replacements
  for its signature surfaces, with the same shortcuts and control order in
  all of them, so switching style is not relearning.

## Verify

A screenshot cannot show any of this. Watch the screen open, move through it
with the keyboard and the pointer, trigger each celebration twice, then turn
on reduced motion and do it again: `sable docs reviewing-motion`.

## Read next

- [using-media.md](./using-media.md) — art, video, 3D and motion as the subject
- [choosing-motion.md](./choosing-motion.md) — which part for which change
- [reviewing-motion.md](./reviewing-motion.md) — what to observe
- [building-a-page.md](./building-a-page.md) — widths, columns, and screens at other distances (a TV, a kiosk)
- [creating-a-preset.md](./creating-a-preset.md) — where the identity goes
