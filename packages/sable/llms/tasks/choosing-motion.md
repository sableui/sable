# Choose motion for the interaction

Start with the user's action and the change they must understand. Search by that
need, then read the component's motion declarations and examples. The installed
version is authoritative. A CSS recipe does not supply focus, state or lifecycle.

| Need | Current Sable API |
| --- | --- |
| A formatted quantity changes | NumberTicker; plain text for updates too frequent to settle |
| A short label changes | TextSwap; StreamingText for appended prose |
| Content changes intrinsic size | useAutoSize with motion-size; Collapsible for disclosure |
| Pending work becomes an outcome | Button loading, InlineStatus, or ToolCall according to context |
| Loading content arrives | Skeleton and Presence; preserve focus and useful content |
| A selection travels | Tabs or GlidingHighlight |
| A person deliberately celebrates | LikeButton or Burst, at full motion |
| A small collection opens | CardStack, with its visible expansion control |

Name the purpose: response, orientation, continuity, or activity. Repetition matters:
an effect that helps once can obstruct a task repeated hundreds of times. Do not
animate every row on mount, fabricate progress, or delay access until animation
ends. Preserve deliberate immediate changes.

## Decide whether it moves at all

Put every animation through this before choosing its timing, the ones already
in the app included. "It is already there" and "it looks nice" are not reasons.

| Ask | Then |
| --- | --- |
| Is it triggered from the keyboard: a shortcut, a command menu, arrow keys through a list, a focus jump? | Nothing travels and nothing eases in. The highlight lands with the key. |
| Is it met a hundred times a day: core navigation, a tab switch, rows the pointer sweeps across, a route change inside the app? | No movement; colour at most. At that frequency any duration reads as delay. |
| Is it data someone is reading or acting on: a chart, a table, a figure? | It moves only when a value really changed. Redrawing on every mount or refresh is decoration. |
| Can you name its purpose: response, orientation, continuity or activity? | If not, it stays only as a rare first-time moment (onboarding, a first success, an empty state). |
| Is it met tens of times a day: a hover, a frequent toggle, a list expanding? | The smallest version that still answers: colour or opacity at the fast step, no scale or lift. |

Sable's own answer to frequency is the level. A surface used all day (a tool
workspace, a command menu, a data grid) sits in `<MotionScope level="subtle">`
or takes `motion="subtle"`: glides, rolls, staggers and chart arrival resolve
at once while press, focus and overlay feedback still answer. Prefer that to
deleting recipes one by one. A marketing page has more room: one arrival per
view can stay. A reveal on every section still fails, because it holds content
back from someone who scrolls fast. A game, a party or consumer surface, an
onboarding or reward moment has more room again:
[building-an-expressive-surface.md](./building-an-expressive-surface.md).

Do not show a spinner or a skeleton for work that settles in under about
300ms; the flash reads as a glitch.

Choose duration for distance, surface size, input and frequency. Use the existing
tokens and --motion-scale rather than importing another site's numeric scale.
Feedback should remain connected to input. A large surface may need more time to
settle than a glyph. The faster pop/slide exit is a recipe decision, not a rule for
every transition: consider the content it reveals.

Deceleration suits an entrance settling in place; standard easing suits a small
state change; emphasized easing suits substantial travel. Keep overshoot bounded
by the object's size. A cubic-bezier overshoot is not a velocity-preserving spring.
CSS transitions can retarget ordinary changes. Keyframes suit bounded effects
that can restart. Presence uses WAAPI for removal. Pointer tracking follows the
latest input without entrance easing. Velocity springs, inertia and shared layout
belong in an optional adapter, not a new core dependency for a label replacement.

Full inherits the surrounding policy. Subtle retains essential responses and drops
expressive changes. Off and reduced motion retain every state and action without
movement. Components and MotionScope only turn motion down. JS uses useMotionLevel:
enabled for essential work, expressive for flourishes. CSS uses --motion-expressive
as well as --motion-scale.

Test normal speed, rapid reversal, repetition and full/subtle/off settings. Read
[motion interruption](./motion-interruption.md) and
[motion performance](./motion-performance.md) before claiming continuity or speed.

Reference: Emil Kowalski's guidance on [animating](https://github.com/emilkowalski/skills/tree/main/skills/animate)
and on [removing animation](https://github.com/emilkowalski/skills/tree/main/skills/remove-animations),
reviewed as MIT-licensed material, never installed or invoked. See
[third-party notices](../../THIRD_PARTY_NOTICES.md).
