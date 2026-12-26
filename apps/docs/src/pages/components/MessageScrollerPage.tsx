import {
	Avatar,
	Bubble,
	Button,
	Marker,
	Message,
	MessageScroller,
	messageScrollerMeta,
} from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

interface Turn {
	id: string
	mine: boolean
	body: string
}

const SEED: Turn[] = [
	{ id: "t1", mine: false, body: "Morning. Did the 0.44.2 deploy finish?" },
	{ id: "t2", mine: true, body: "It did. Green across all three regions." },
	{
		id: "t3",
		mine: false,
		body: "Any fallout from the density sweep?",
	},
	{
		id: "t4",
		mine: true,
		body: "One: the dismiss control was still 24px in two places. Fixed in the same release.",
	},
	{ id: "t5", mine: false, body: "Good. I'll close the ticket." },
	{
		id: "t6",
		mine: true,
		body: "Before you do, the sync gate still fails on cold builds. Separate issue, but same area.",
	},
	{ id: "t7", mine: false, body: "Filed. Thanks." },
]

/** Three pages of history, newest page first. */
const HISTORY = [
	[
		{ mine: false, body: "Can you take the release this week?" },
		{ mine: true, body: "Yes, I have it on my list for Thursday." },
		{ mine: false, body: "Great. The changelog draft is in the usual place." },
		{ mine: true, body: "I'll read it tonight." },
	],
	[
		{ mine: false, body: "Did anyone look at the slow query on Reports?" },
		{ mine: true, body: "I did. It was missing an index." },
		{ mine: false, body: "How much faster is it now?" },
		{ mine: true, body: "About 2 seconds down to 80 ms." },
	],
	[
		{ mine: false, body: "Welcome to the team!" },
		{ mine: true, body: "Thanks, glad to be here." },
		{ mine: false, body: "Staging access should be in your inbox." },
		{ mine: true, body: "Got it, signing in now." },
	],
]

const OUTGOING = [
	"Taking a look now.",
	"That matches what I saw in staging.",
	"Pushed a fix. Check when you get a moment.",
	"Confirmed on my end too.",
]

function Turns({ turns }: { turns: Turn[] }) {
	return (
		<>
			{turns.map((turn) => (
				<Message
					key={turn.id}
					messageId={turn.id}
					align={turn.mine ? "end" : "start"}
					avatar={
						turn.mine ? undefined : <Avatar size="sm" fallback="AM" />
					}
				>
					<Bubble
						variant={turn.mine ? "primary" : "muted"}
						align={turn.mine ? "end" : "start"}
					>
						{turn.body}
					</Bubble>
				</Message>
			))}
		</>
	)
}

/** Auto-follow, and the jump control that appears once you scroll away. */
function FollowDemo() {
	const [turns, setTurns] = useState(SEED)

	function send() {
		const body = OUTGOING[turns.length % OUTGOING.length]
		setTurns((prev) => [...prev, { id: `t${prev.length + 1}`, mine: true, body }])
	}

	return (
		<div>
			<MessageScroller className="h-80 p-4">
				<Marker variant="separator">Today</Marker>
				<Turns turns={turns} />
			</MessageScroller>
			<div className="flex justify-end border-t border-border p-4">
				<Button size="sm" variant="secondary" onClick={send}>
					Send a message
				</Button>
			</div>
		</div>
	)
}

/** Prepending history above the reader without moving what they are reading. */
function PrependDemo() {
	const [turns, setTurns] = useState(SEED)
	const [remaining, setRemaining] = useState(HISTORY.length)
	const [loading, setLoading] = useState(false)

	function prependOlder() {
		setTurns((prev) => [
			...HISTORY[HISTORY.length - remaining].map((turn, i) => ({
				...turn,
				id: `older-${remaining}-${i}`,
			})),
			...prev,
		])
		setRemaining((r) => r - 1)
	}

	function loadOlder() {
		// A short stand-in for the fetch, so the button shows the loading state a
		// real request would.
		setLoading(true)
		window.setTimeout(() => {
			prependOlder()
			setLoading(false)
		}, 400)
	}

	return (
		<MessageScroller
			className="h-80 p-4"
			// Opens at the top, where the sentinel is — which is both the honest
			// place to start a "load earlier" demo and well clear of the follow
			// band, so the anchor path is what runs when you press the button.
			initialScroll="top"
		>
			{remaining > 0 ? (
				<Button
					variant="secondary"
					size="sm"
					className="self-center"
					loading={loading}
					loadingLabel="Loading…"
					onClick={loadOlder}
				>
					Load earlier messages
				</Button>
			) : (
				<Marker variant="note">Beginning of the conversation</Marker>
			)}
			<Turns turns={turns} />
		</MessageScroller>
	)
}

export function MessageScrollerPage() {
	return (
		<>
			<PageHeader
				title="Message scroller"
				lede={ledeFor(messageScrollerMeta)}
			/>

			<Section
				title="Auto-follow"
				description="New messages keep the view at the bottom until you scroll up."
			>
				<Example flush>
					<FollowDemo />
				</Example>
			</Section>

			<Section
				title="Loading older messages"
				description="Older messages load above without moving what you were reading."
			>
				<Example flush>
					<PrependDemo />
				</Example>
			</Section>

			<MetaFooter meta={messageScrollerMeta} />
		</>
	)
}
