import type { ComponentMeta } from "../../lib/meta"

export const playerBarMeta: ComponentMeta = {
	name: "PlayerBar",
	summary:
		"The now-playing bar along the bottom of a media app: what is playing, transport, a scrubber, and queue and volume. It folds to one row by its own width.",
	status: "stable",
	keywords: [
		"player",
		"player bar",
		"now playing",
		"music player",
		"audio player",
		"podcast player",
		"mini player",
		"transport",
		"playback controls",
		"play pause",
		"shuffle",
		"repeat",
		"volume",
		"mute",
		"media keys",
		"media session",
		"audio",
		"podcast",
		"track",
		"queue",
	],
	usage: {
		description:
			"Use PlayerBar when playback carries on while a person does something else: music, podcasts, radio, recorded calls. It is a layout with places for the parts, and it owns no playback: the state and handlers come from your audio element or SDK. Put it in AppShell's `dock`, so it outlives the page.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Keep it in a layout that stays mounted across routes, with the audio element beside it. A bar inside a page stops the music on the next click.",
			},
			{
				guidance: "do",
				description:
					"Call useMediaKeys once, with the handlers the bar already uses, so the keyboard's play key, a headset and the lock screen work. Space is yours to bind: skip it while a field or a button has focus.",
			},
			{
				guidance: "do",
				description:
					"Give the bar an expanded view (a page or a Sheet with the cover large) once there is more to show than fits. Shuffle, repeat and volume are dropped from the narrow bar, so they need to be there.",
			},
			{
				guidance: "dont",
				description: "Use it for one clip in a page that ends when the reader leaves.",
				instead: ["Video", "MediaScrubber"],
			},
			{
				guidance: "dont",
				description:
					"Fill `trailing` with every action the track has. Two or three controls stay; the rest belong in the row's menu.",
				instead: ["OverflowMenu"],
			},
			{
				guidance: "dont",
				description: "Use it for other lasting status, such as an upload or a save bar.",
				instead: ["StatusBar", "Banner"],
			},
		],
		anatomy: [
			{ name: "PlayerBar", required: true, description: "The landmark and its layout: artwork, title, subtitle and a save action at the start." },
			{ name: "PlayerTransport", required: false, description: "Previous, play or pause, next, shuffle and repeat, in `transport`." },
			{ name: "MediaScrubber", required: false, description: "The seek bar, in `scrubber`. A line along the top edge when compact." },
			{ name: "VolumeControl", required: false, description: "Mute and a slider, in `trailing`." },
		],
	},
	related: { components: ["MediaScrubber", "TrackList", "Queue", "AppShell", "LikeButton", "MediaImage", "Video"] },
	props: [
		{ name: "title", type: "ReactNode", description: "What is playing. Without it the bar shows emptyLabel." },
		{ name: "subtitle", type: "ReactNode", description: "Who made it." },
		{ name: "artwork", type: "ReactNode", description: "The cover, filling a square the bar sizes: a MediaImage." },
		{ name: "action", type: "ReactNode", description: "One control beside the name: save, usually a LikeButton. Dropped under 28rem." },
		{ name: "transport", type: "ReactNode", description: "Usually a PlayerTransport." },
		{ name: "scrubber", type: "ReactNode", description: "Usually a MediaScrubber. Under 48rem it runs along the top edge without its times." },
		{ name: "trailing", type: "ReactNode", description: "Queue, volume, expand. Two or three controls." },
		{ name: "label", type: "string", default: '"Player"', description: "The landmark's name." },
		{ name: "emptyLabel", type: "ReactNode", default: '"Nothing playing"', description: "Shown in place of a title when nothing is loaded." },
		{ name: "...section props", type: 'ComponentPropsWithRef<"section">', description: "Remaining <section> attributes pass to the root." },
	],
	subcomponents: [
		{
			name: "PlayerTransport",
			type: '{ playing: boolean; onPlayingChange?: (playing: boolean) => void; onPrevious?: () => void; onNext?: () => void; previousDisabled?: boolean; nextDisabled?: boolean; loading?: boolean; disabled?: boolean; shuffle?: boolean; onShuffleChange?: (shuffle: boolean) => void; repeat?: "off" | "all" | "one"; onRepeatChange?: (repeat) => void; label?, playLabel?, pauseLabel?, previousLabel?, nextLabel?, shuffleLabel?: string; repeatLabel?: (repeat) => string } + <div> props',
			description:
				"The playback buttons. Previous, next, shuffle and repeat show when their handlers are given. Repeat goes off, all, one. In a compact PlayerBar shuffle and repeat go, then previous. Works outside a PlayerBar with everything shown.",
		},
		{
			name: "VolumeControl",
			type: "{ value?: number; defaultValue?: number; onValueChange?: (value: number) => void; muted?: boolean; defaultMuted?: boolean; onMutedChange?: (muted: boolean) => void; disabled?: boolean; label?, muteLabel?, unmuteLabel?, mutedLabel?: string } + <div> props",
			description:
				"A mute button and a slider, from 0 to 1 as an audio element has it. Muting keeps the volume and unmuting goes back to it, or from zero to the last volume heard. While muted the slider reads zero: a key that raises it unmutes and steps from the kept volume, a drag or a press on the track unmutes at the value it picks, and a key that lowers it does nothing. In a compact PlayerBar only the button stays, and under 28rem neither does. The bar's media keys are a hook, useMediaKeys({ track, playing, onPlay, onPause, onPrevious, onNext, onSeek, onSeekBy }).",
		},
	],
	tokensUsed: ["background", "foreground", "border", "muted-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "accent", "ring"],
	motion: [
		{ slot: "arrival", recipe: "none", part: "Root", why: "It is part of the frame. It is there before anything plays, so the page does not move at the first press." },
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Buttons",
			why: "Button's hover and press. Playback often lags a press, so the press itself has to be seen to land.",
		},
		{
			slot: "transition",
			recipe: "motion-icon-swap",
			part: "Play and pause",
			why: "One glyph turns into the other in place, so it reads as the same button in its other state.",
		},
		{
			slot: "activity",
			recipe: "motion-spin",
			part: "Play button",
			why: "`loading` puts Button's spinner where the glyph was while the media buffers. A play button that does nothing for a second is pressed twice.",
		},
	],
	a11y: [
		'A region landmark named "Player", reached from any page by landmark navigation. In AppShell\'s dock it follows main.',
		"Transport and volume are named groups. Every control is a named button; play and mute change their name with their state, shuffle and repeat use aria-pressed.",
		"While muted the volume slider is announced as \"Muted\" (mutedLabel), not as 0%.",
		"A control the compact form drops is gone for everyone, not only out of sight, so keep it in the expanded view.",
		"The bar does not announce a new track. The current row's aria-current and the page title are where to say it.",
	],
	examples: [
		{
			label: "In an app's dock",
			code: `function App({ player, children }) {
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
}`,
		},
		{
			label: "Media keys and the lock screen",
			code: `useMediaKeys({
	track: { title: "Low tide, high noon", artist: "Juno Avery" },
	playing,
	onPlay: play,
	onPause: pause,
	onPrevious: previous,
	onNext: next,
	onSeek: seek,
})`,
		},
		{
			label: "Transport on its own",
			code: "<PlayerTransport playing={playing} onPlayingChange={setPlaying} onPrevious={back} onNext={forward} loading={buffering} />",
		},
		{ label: "Nothing loaded", code: '<PlayerBar transport={<PlayerTransport playing={false} disabled onNext={next} />} emptyLabel="Pick something to play" />' },
	],
}
