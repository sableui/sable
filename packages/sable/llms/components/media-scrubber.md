# MediaScrubber

**Status:** stable

The seek bar of a player: elapsed and remaining time, how much has loaded, a time preview under the pointer, and one seek per drag.

**Keywords:** scrubber, seek bar, progress bar, timeline, player, audio, video, podcast, music, playback position, elapsed time, buffered, now playing

## Usage

Use MediaScrubber wherever a person moves through audio or video with controls you draw: a player bar, a podcast page, a clip editor's preview. The app owns the media element or SDK; this shows the position and asks for another. In a PlayerBar pass it to `scrubber`.

### Best practices

- Do: Seek in `onSeek`, which is called once on release. Use `onScrub` only for something cheap that should follow the drag, such as a transcript line or a video still.
- Do: Pass the length you already have from the catalogue while the media loads its own, so the times do not appear late. An unknown length shows --:-- and disables seeking.
- Don't: Use it for an ordinary value such as volume, price or brightness. Its labels and steps are times. → use **Slider**, **SliderField**, **VolumeControl**
- Don't: Use it for work that is under way and cannot be moved, such as an upload or an export. → use **Progress**
- Don't: Add it to a video that shows its native controls. Video already has a seek bar. → use **Video**

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| position | number | — | Where playback is, in seconds. Required. |
| duration | number | — | How long it is, in seconds. NaN, 0 or Infinity disables it. Required. |
| buffered | number | — | Seconds loaded so far, drawn under the played part. |
| onSeek | (seconds: number) => void | — | Seek here. Once per gesture, on release, and once per key press. |
| onScrub | (seconds: number) => void | — | Every position the thumb passes during a drag. |
| endTime | "remaining" \| "total" | "remaining" | What the trailing time counts. |
| size | "sm" \| "md" | "md" | md has the times either side. sm is a thin rail alone, its thumb shown on hover and focus. |
| step | number | 5 | Seconds an arrow key moves. |
| largeStep | number | 30 | Seconds Page Up, Page Down or Shift with an arrow moves. |
| disabled | boolean | false | Stops seeking. |
| label | string | "Seek" | The slider's accessible name. |
| valueLabel | (position: number, duration: number) => string | "1 minute 24 seconds of 3 minutes 40 seconds" | What is announced for a position. |
| ...div props | ComponentPropsWithRef<"div"> | — | Remaining <div> attributes pass to the root. |

## Variants

- **size**: sm, md

## Tokens used

`primary`, `secondary`, `foreground`, `muted-foreground`, `popover`, `popover-foreground`, `border-floating`, `background`, `ring`

## Motion

- **arrival** · Root · _no motion_ — It arrives with the player. The time preview appears at once too: it follows a moving pointer, and a fade would trail behind it.
- **response** · Thumb · `motion-interactive` — Slider's own thumb grows to full size under the pointer, which says the bar can be dragged and not only read.
- **transition** · Played part · _no motion_ — Position is live data that changes several times a second. Easing between readings would always show a time that has passed.
- **activity** · Root · _no motion_ — A stalled player says so on the play button (PlayerTransport loading), where the person is waiting.

## Accessibility

- One native range input named "Seek", announced in words ("1 minute 24 seconds of 3 minutes 40 seconds"), since 1:24 alone is read as a ratio.
- Left and Right (and Down and Up) move 5 seconds, Shift with an arrow and Page Down and Page Up move 30, Home and End go to the start and end. Each press seeks.
- The visible times and the hover preview are hidden from assistive tech: the slider says the same thing.
- Left and Right follow the reading direction.

## Related

- Components: PlayerBar, Slider, Video, Progress

## Examples

### Over an audio element

```tsx
import { MediaScrubber } from "@sableui/react"

function Seek({ audio, position, loaded }) {
	return (
		<MediaScrubber
			position={position}
			duration={audio.duration}
			buffered={loaded}
			onSeek={(seconds) => { audio.currentTime = seconds }}
		/>
	)
}
```

### The rail alone, over a cover

```tsx
import { MediaScrubber } from "@sableui/react"

<MediaScrubber size="sm" position={84} duration={220} onSeek={seek} />
```

### An episode, counting its whole length

```tsx
import { MediaScrubber } from "@sableui/react"

<MediaScrubber position={1840} duration={4210} endTime="total" step={15} largeStep={60} onSeek={seek} />
```
