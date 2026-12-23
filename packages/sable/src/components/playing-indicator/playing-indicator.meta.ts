import type { ComponentMeta } from "../../lib/meta"

export const playingIndicatorMeta: ComponentMeta = {
	name: "PlayingIndicator",
	summary: "Three small bars that mark what has sound coming out of it. They move while it plays and lie low while it is paused.",
	status: "stable",
	keywords: ["now playing", "equalizer", "playing", "sound bars", "audio", "music", "player", "track", "podcast", "visualizer", "speaking"],
	usage: {
		description:
			"Use PlayingIndicator to mark the one item that is playing among others: a row, a cover, a room, a tab. TrackRow and Queue already draw it. It takes its size from the text around it and its colour from `text-primary`.",
		bestPractices: [
			{ guidance: "do", description: "Keep it on the current item while paused, with `playing={false}`, so the person can see where they were." },
			{ guidance: "do", description: "Give it a `label` when nothing else says the item is playing. In a row marked aria-current leave it silent." },
			{
				guidance: "dont",
				description: "Use it for loading or for work under way. Bars like these mean sound.",
				instead: ["Spinner"],
			},
			{
				guidance: "dont",
				description: "Present it as a level meter. The bars do not follow the audio.",
				instead: ["Meter"],
			},
		],
	},
	related: { components: ["TrackList", "Queue", "PlayerBar", "Spinner", "StatusDot"] },
	props: [
		{ name: "playing", type: "boolean", default: "true", description: "Moving bars, or low still ones." },
		{ name: "label", type: "string", description: "Said by a screen reader. Without it the mark is hidden from one." },
		{ name: "...span props", type: 'ComponentPropsWithRef<"span">', description: "Remaining <span> attributes. Size it with a text-{size} class." },
	],
	tokensUsed: ["primary-mark"],
	motion: [
		{ slot: "arrival", recipe: "none", part: "Root", why: "It appears where the row's number was, at the press that started the track." },
		{ slot: "response", recipe: "none", part: "Root", why: "It is a mark, not a control. The row or button around it answers the pointer." },
		{
			slot: "transition",
			recipe: "none",
			part: "Bars",
			why: "Pausing drops the bars at once, as the sound stops at once.",
		},
		{
			slot: "activity",
			recipe: "motion-equalizer",
			part: "Bars",
			why: "Three bars out of step are read as sound from across a list. With motion off they stand still at uneven heights, which still differs from the low, even bars of a pause.",
		},
	],
	a11y: [
		"Hidden from assistive tech unless `label` is given, when it is an image with that name.",
		"Playing and paused differ by shape as well as by movement, so the state survives reduced motion.",
	],
	examples: [
		{ label: "Beside a title", code: '<span className="flex items-center gap-2 text-title-sm"><PlayingIndicator />Low tide, high noon</span>' },
		{ label: "Paused", code: "<PlayingIndicator playing={false} />" },
		{ label: "On its own, with a name", code: '<PlayingIndicator label="Playing now" className="text-2xl" />' },
	],
}
