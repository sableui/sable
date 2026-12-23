import type { ComponentMeta } from "../../lib/meta"

export const mediaScrubberMeta: ComponentMeta = {
	name: "MediaScrubber",
	summary:
		"The seek bar of a player: elapsed and remaining time, how much has loaded, a time preview under the pointer, and one seek per drag.",
	status: "stable",
	keywords: [
		"scrubber",
		"seek bar",
		"seek",
		"scrub",
		"tonearm",
		"custom seek bar",
		"progress bar",
		"timeline",
		"player",
		"audio",
		"video",
		"podcast",
		"music",
		"playback position",
		"elapsed time",
		"buffered",
		"now playing",
	],
	usage: {
		description:
			"Use MediaScrubber wherever a person moves through audio or video with controls you draw: a player bar, a podcast page, a clip editor's preview. The app owns the media element or SDK; this shows the position and asks for another. In a PlayerBar pass it to `scrubber`.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Seek in `onSeek`, which is called once on release. Use `onScrub` only for something cheap that should follow the drag, such as a transcript line or a video still.",
			},
			{
				guidance: "do",
				description:
					"Pass the length you already have from the catalogue while the media loads its own, so the times do not appear late. An unknown length shows --:-- and disables seeking.",
			},
			{
				guidance: "do",
				description:
					"When the seek control is a drawing (an arm, a ring, a title that fills), pass `render` and spread its `props` on the one element that is the control, with `map` for anything that is not a straight line. The drawing is yours; the role, spoken time, keys, pointer and focus stay here. Keep an ordinary MediaScrubber or the times within reach for whoever does not discover it.",
			},
			{
				guidance: "dont",
				description: "Use it for an ordinary value such as volume, price or brightness. Its labels and steps are times.",
				instead: ["Slider", "SliderField", "VolumeControl"],
			},
			{
				guidance: "dont",
				description: "Use it for work that is under way and cannot be moved, such as an upload or an export.",
				instead: ["Progress"],
			},
			{
				guidance: "dont",
				description: "Add it to a video that shows its native controls. Video already has a seek bar.",
				instead: ["Video"],
			},
		],
	},
	related: { components: ["PlayerBar", "Slider", "Knob", "Video", "Progress"] },
	props: [
		{ name: "position", type: "number", description: "Where playback is, in seconds. Required." },
		{ name: "duration", type: "number", description: "How long it is, in seconds. NaN, 0 or Infinity disables it. Required." },
		{ name: "buffered", type: "number", description: "Seconds loaded so far, drawn under the played part." },
		{ name: "onSeek", type: "(seconds: number) => void", description: "Seek here. Once per gesture, on release, and once per key press." },
		{ name: "onScrub", type: "(seconds: number) => void", description: "Every position the thumb passes during a drag." },
		{ name: "onScrubCancel", type: "(seconds: number) => void", description: "A drag ended without a seek: Escape, or a finger that turned out to be scrolling. Put a live preview back to `seconds`." },
		{ name: "endTime", type: '"remaining" | "total"', default: '"remaining"', description: "What the trailing time counts." },
		{
			name: "size",
			type: '"sm" | "md"',
			default: '"md"',
			description: "md has the times either side. sm is a thin rail alone, its thumb shown on hover and focus.",
		},
		{ name: "step", type: "number", default: "5", description: "Seconds an arrow key moves." },
		{ name: "largeStep", type: "number", default: "30", description: "Seconds Page Up, Page Down or Shift with an arrow moves." },
		{ name: "disabled", type: "boolean", default: "false", description: "Stops seeking." },
		{ name: "label", type: "string", default: '"Seek"', description: "The slider's accessible name." },
		{
			name: "valueLabel",
			type: "(position: number, duration: number) => string",
			default: '"1 minute 24 seconds of 3 minutes 40 seconds"',
			description: "What is announced for a position.",
		},
		{
			name: "render",
			type: "(state: MediaScrubberRenderState) => ReactNode",
			description:
				"Draw the control yourself, in place of the rail and times, from `{ fraction, position, duration, buffered, dragging, cancelled, props, areaRef }`. `cancelled` is true from a drag given up until the next one. Spread `props` on the control. `areaRef` goes on a still element around it when the control itself moves.",
		},
		{
			name: "map",
			type: "RangeMap",
			default: "linearRange()",
			description: "With `render`: how a pointer's place becomes a place in the track. `linearRange(\"vertical\", { inverted: true })` for one read from the top down, `angularRange({ from, to, pivot })` for an arm or a ring, or your own `(event, element) => fraction`.",
		},
		{ name: "...div props", type: 'ComponentPropsWithRef<"div">', description: "Remaining <div> attributes pass to the root." },
	],
	variants: { size: ["sm", "md"] },
	tokensUsed: ["primary", "secondary", "foreground", "muted-foreground", "popover", "popover-foreground", "border-floating", "background", "ring"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "It arrives with the player. The time preview appears at once too: it follows a moving pointer, and a fade would trail behind it.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Thumb",
			why: "Slider's own thumb grows to full size under the pointer, which says the bar can be dragged and not only read.",
		},
		{
			slot: "transition",
			recipe: "none",
			part: "Played part",
			why: "Position is live data that changes several times a second. Easing between readings would always show a time that has passed.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "A stalled player says so on the play button (PlayerTransport loading), where the person is waiting.",
		},
	],
	a11y: [
		"One native range input named \"Seek\", announced in words (\"1 minute 24 seconds of 3 minutes 40 seconds\"), since 1:24 alone is read as a ratio.",
		"Left and Right (and Down and Up) move 5 seconds, Shift with an arrow and Page Down and Page Up move 30, Home and End go to the start and end. Each press seeks.",
		"The visible times and the hover preview are hidden from assistive tech: the slider says the same thing.",
		"Left and Right follow the reading direction. In a drawing that runs from the top down, Down and Page Down go forward.",
		"Escape during a drag puts the position back and seeks nowhere.",
	],
	examples: [
		{
			label: "Over an audio element",
			code: `function Seek({ audio, position, loaded }) {
	return (
		<MediaScrubber
			position={position}
			duration={audio.duration}
			buffered={loaded}
			onSeek={(seconds) => { audio.currentTime = seconds }}
		/>
	)
}`,
		},
		{
			label: "The rail alone, over a cover",
			code: '<MediaScrubber size="sm" position={84} duration={220} onSeek={seek} />',
		},
		{
			label: "A ring you draw",
			code: `<MediaScrubber
	position={position}
	duration={220}
	onSeek={seek}
	map={angularRange({ from: 0, to: 360 })}
	render={({ fraction, props }) => (
		<svg {...props} viewBox="0 0 100 100" className="size-32 cursor-pointer rounded-full" fill="none" strokeWidth={6}>
			<circle cx={50} cy={50} r={44} className="stroke-secondary" />
			<circle cx={50} cy={50} r={44} pathLength={1} strokeDasharray={\`\${fraction} 1\`} transform="rotate(-90 50 50)" className="stroke-primary" />
		</svg>
	)}
/>`,
		},
		{
			label: "An episode, counting its whole length",
			code: '<MediaScrubber position={1840} duration={4210} endTime="total" step={15} largeStep={60} onSeek={seek} />',
		},
	],
}
