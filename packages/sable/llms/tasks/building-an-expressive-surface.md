# Task: building an expressive surface

A game, a party app, a kids' product, a consumer social feed, a reward or
onboarding moment. These are the page register's sizes and components with
motion, colour and art turned up. Sable's defaults are tuned for products used
all day, where restraint is the craft. On a surface people open for fun, the
same restraint reads as unfinished: correct, aligned and flat.

This guide says what to turn up, with what, and where to stop.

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
