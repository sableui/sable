# PlayingIndicator

**Status:** stable

Three small bars that mark what has sound coming out of it. They move while it plays and lie low while it is paused.

**Keywords:** now playing, equalizer, playing, sound bars, audio, music, player, track, podcast, visualizer, speaking

## Usage

Use PlayingIndicator to mark the one item that is playing among others: a row, a cover, a room, a tab. TrackRow and Queue already draw it. It takes its size from the text around it and its colour from `text-primary`.

### Best practices

- Do: Keep it on the current item while paused, with `playing={false}`, so the person can see where they were.
- Do: Give it a `label` when nothing else says the item is playing. In a row marked aria-current leave it silent.
- Don't: Use it for loading or for work under way. Bars like these mean sound. → use **Spinner**
- Don't: Present it as a level meter. The bars do not follow the audio. → use **Meter**

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| playing | boolean | true | Moving bars, or low still ones. |
| label | string | — | Said by a screen reader. Without it the mark is hidden from one. |
| ...span props | ComponentPropsWithRef<"span"> | — | Remaining <span> attributes. Size it with a text-{size} class. |

## Tokens used

`primary-mark`

## Motion

- **arrival** · Root · _no motion_ — It appears where the row's number was, at the press that started the track.
- **response** · Root · _no motion_ — It is a mark, not a control. The row or button around it answers the pointer.
- **transition** · Bars · _no motion_ — Pausing drops the bars at once, as the sound stops at once.
- **activity** · Bars · `motion-equalizer` — Three bars out of step are read as sound from across a list. With motion off they stand still at uneven heights, which still differs from the low, even bars of a pause.

## Accessibility

- Hidden from assistive tech unless `label` is given, when it is an image with that name.
- Playing and paused differ by shape as well as by movement, so the state survives reduced motion.

## Related

- Components: TrackList, Queue, PlayerBar, Spinner, StatusDot

## Examples

### Beside a title

```tsx
import { PlayingIndicator } from "@sableui/react"

<span className="flex items-center gap-2 text-title-sm"><PlayingIndicator />Low tide, high noon</span>
```

### Paused

```tsx
import { PlayingIndicator } from "@sableui/react"

<PlayingIndicator playing={false} />
```

### On its own, with a name

```tsx
import { PlayingIndicator } from "@sableui/react"

<PlayingIndicator label="Playing now" className="text-2xl" />
```
