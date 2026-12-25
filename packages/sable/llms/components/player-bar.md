# PlayerBar

**Status:** stable

The now-playing bar along the bottom of a media app: what is playing, transport, a scrubber, and queue and volume. It folds to one row by its own width.

**Keywords:** player, player bar, now playing, music player, audio player, podcast player, mini player, transport, playback controls, play pause, shuffle, repeat, volume, mute, media keys, media session, audio, podcast, track, queue

## Usage

Use PlayerBar when playback carries on while a person does something else: music, podcasts, radio, recorded calls. It is a layout with places for the parts, and it owns no playback: the state and handlers come from your audio element or SDK. Put it in AppShell's `dock`, so it outlives the page.

### Best practices

- Do: Keep it in a layout that stays mounted across routes, with the audio element beside it. A bar inside a page stops the music on the next click.
- Do: Call useMediaKeys once, with the handlers the bar already uses, so the keyboard's play key, a headset and the lock screen work. Space is yours to bind: skip it while a field or a button has focus.
- Do: Give the bar an expanded view (a page or a Sheet with the cover large) once there is more to show than fits. Shuffle, repeat and volume are dropped from the narrow bar, so they need to be there.
- Don't: Use it for one clip in a page that ends when the reader leaves. → use **Video**, **MediaScrubber**
- Don't: Fill `trailing` with every action the track has. Two or three controls stay; the rest belong in the row's menu. → use **OverflowMenu**
- Don't: Use it for other lasting status, such as an upload or a save bar. → use **StatusBar**, **Banner**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| PlayerBar | yes | The landmark and its layout: artwork, title, subtitle and a save action at the start. |
| PlayerTransport | no | Previous, play or pause, next, shuffle and repeat, in `transport`. |
| MediaScrubber | no | The seek bar, in `scrubber`. A line along the top edge when compact. |
| VolumeControl | no | Mute and a slider, in `trailing`. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| PlayerTransport | { playing: boolean; onPlayingChange?: (playing: boolean) => void; onPrevious?: () => void; onNext?: () => void; previousDisabled?: boolean; nextDisabled?: boolean; loading?: boolean; disabled?: boolean; shuffle?: boolean; onShuffleChange?: (shuffle: boolean) => void; repeat?: "off" \| "all" \| "one"; onRepeatChange?: (repeat) => void; label?, playLabel?, pauseLabel?, previousLabel?, nextLabel?, shuffleLabel?: string; repeatLabel?: (repeat) => string } + <div> props | The playback buttons. Previous, next, shuffle and repeat show when their handlers are given. Repeat goes off, all, one. In a compact PlayerBar shuffle and repeat go, then previous. Works outside a PlayerBar with everything shown. |
| VolumeControl | { value?: number; defaultValue?: number; onValueChange?: (value: number) => void; muted?: boolean; defaultMuted?: boolean; onMutedChange?: (muted: boolean) => void; disabled?: boolean; label?, muteLabel?, unmuteLabel?, mutedLabel?: string } + <div> props | A mute button and a slider, from 0 to 1 as an audio element has it. Muting keeps the volume and unmuting goes back to it, or from zero to the last volume heard. While muted the slider reads zero: a key that raises it unmutes and steps from the kept volume, a drag or a press on the track unmutes at the value it picks, and a key that lowers it does nothing. In a compact PlayerBar only the button stays, and under 28rem neither does. The bar's media keys are a hook, useMediaKeys({ track, playing, onPlay, onPause, onPrevious, onNext, onSeek, onSeekBy }). |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| title | ReactNode | — | What is playing. Without it the bar shows emptyLabel. |
| subtitle | ReactNode | — | Who made it. |
| artwork | ReactNode | — | The cover, filling a square the bar sizes: a MediaImage. |
| action | ReactNode | — | One control beside the name: save, usually a LikeButton. Dropped under 28rem. |
| transport | ReactNode | — | Usually a PlayerTransport. |
| scrubber | ReactNode | — | Usually a MediaScrubber. Under 48rem it runs along the top edge without its times. |
| trailing | ReactNode | — | Queue, volume, expand. Two or three controls. |
| label | string | "Player" | The landmark's name. |
| emptyLabel | ReactNode | "Nothing playing" | Shown in place of a title when nothing is loaded. |
| ...section props | ComponentPropsWithRef<"section"> | — | Remaining <section> attributes pass to the root. |

## Tokens used

`background`, `foreground`, `border`, `muted-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `accent`, `ring`

## Motion

- **arrival** · Root · _no motion_ — It is part of the frame. It is there before anything plays, so the page does not move at the first press.
- **response** · Buttons · `motion-interactive` — Button's hover and press. Playback often lags a press, so the press itself has to be seen to land.
- **transition** · Play and pause · `motion-icon-swap` — One glyph turns into the other in place, so it reads as the same button in its other state.
- **activity** · Play button · `motion-spin` — `loading` puts Button's spinner where the glyph was while the media buffers. A play button that does nothing for a second is pressed twice.

## Accessibility

- A region landmark named "Player", reached from any page by landmark navigation. In AppShell's dock it follows main.
- Transport and volume are named groups. Every control is a named button; play and mute change their name with their state, shuffle and repeat use aria-pressed.
- While muted the volume slider is announced as "Muted" (mutedLabel), not as 0%.
- A control the compact form drops is gone for everyone, not only out of sight, so keep it in the expanded view.
- The bar does not announce a new track. The current row's aria-current and the page title are where to say it.

## Related

- Components: MediaScrubber, TrackList, Queue, AppShell, LikeButton, MediaImage, Video

## Examples

### In an app's dock

```tsx
import { AppShell, LikeButton, MediaImage, MediaScrubber, PlayerBar, PlayerTransport, VolumeControl } from "@sableui/react"

function App({ player, children }) {
	return (
		<AppShell
			dock={
				<PlayerBar
					title={player.track.title}
					subtitle={player.track.artist}
					artwork={<MediaImage src={player.track.cover} seed={player.track.title} />}
					action={<LikeButton label="Save track" pressed={player.saved} onPressedChange={player.setSaved} />}
					transport={
						<PlayerTransport
							playing={player.playing}
							onPlayingChange={player.setPlaying}
							onPrevious={player.previous}
							onNext={player.next}
							shuffle={player.shuffle}
							onShuffleChange={player.setShuffle}
							repeat={player.repeat}
							onRepeatChange={player.setRepeat}
						/>
					}
					scrubber={<MediaScrubber position={player.position} duration={player.track.duration} onSeek={player.seek} />}
					trailing={<VolumeControl value={player.volume} onValueChange={player.setVolume} />}
				/>
			}
		>
			{children}
		</AppShell>
	)
}
```

### Media keys and the lock screen

```tsx
import { useMediaKeys } from "@sableui/react"

useMediaKeys({
	track: { title: "Low tide, high noon", artist: "Juno Avery" },
	playing,
	onPlay: play,
	onPause: pause,
	onPrevious: previous,
	onNext: next,
	onSeek: seek,
})
```

### Transport on its own

```tsx
import { PlayerTransport } from "@sableui/react"

<PlayerTransport playing={playing} onPlayingChange={setPlaying} onPrevious={back} onNext={forward} loading={buffering} />
```

### Nothing loaded

```tsx
import { PlayerBar, PlayerTransport } from "@sableui/react"

<PlayerBar transport={<PlayerTransport playing={false} disabled onNext={next} />} emptyLabel="Pick something to play" />
```
