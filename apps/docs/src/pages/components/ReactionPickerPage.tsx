import {
	Bubble,
	BubbleReaction,
	BubbleReactions,
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
	MenuReactions,
	Message,
	ReactionPicker,
	reactionPickerMeta,
} from "@sableui/react"
import { useState } from "react"
import { Example, MetaFooter, PageHeader, Section, ledeFor } from "../../components/docs-ui"

/** The reader's own reactions, toggled in and out. */
function useMine(initial: string[] = []) {
	const [mine, setMine] = useState(initial)
	const toggle = (emoji: string) =>
		setMine((prev) => (prev.includes(emoji) ? prev.filter((e) => e !== emoji) : [...prev, emoji]))
	return [mine, toggle] as const
}

function BarDemo() {
	const [mine, toggle] = useMine(["❤️"])
	return <ReactionPicker selected={mine} onSelect={toggle} />
}

function MenuDemo() {
	const [mine, toggle] = useMine(["👍"])
	return (
		<div className="w-full max-w-sm">
			<Message
				messageId="rp1"
				footer={
					mine.length > 0 ? (
						<BubbleReactions>
							{mine.map((emoji) => (
								<BubbleReaction key={emoji} emoji={emoji} active />
							))}
						</BubbleReactions>
					) : undefined
				}
			>
				<ContextMenu>
					<ContextMenuTrigger render={<Bubble tabIndex={0} />}>See you at 6.</ContextMenuTrigger>
					<ContextMenuContent>
						<MenuReactions selected={mine} onSelect={toggle} />
						<ContextMenuSeparator />
						<ContextMenuItem>Reply</ContextMenuItem>
						<ContextMenuItem>Copy text</ContextMenuItem>
					</ContextMenuContent>
				</ContextMenu>
			</Message>
		</div>
	)
}

function CustomDemo() {
	const [mine, toggle] = useMine(["🚀"])
	return (
		<ReactionPicker
			aria-label="Status"
			reactions={[
				{ emoji: "✅", label: "Done" },
				{ emoji: "👀", label: "Looking" },
				{ emoji: "🚀", label: "Shipped" },
				{ emoji: "🔥", label: "On fire" },
			]}
			selected={mine}
			onSelect={toggle}
		/>
	)
}

export function ReactionPickerPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Reaction Picker" lede={ledeFor(reactionPickerMeta)} />

			<Section
				title="Basic"
				description="The emoji under the pointer or the keyboard grows. Choose one again to take it back."
			>
				<Example replayable code={`<ReactionPicker selected={mine} onSelect={toggle} />`}>
					<BarDemo />
				</Example>
			</Section>

			<Section
				title="In a right-click menu"
				description="MenuReactions is the same row at the top of a message's menu. Right-click or long-press the message."
			>
				<Example
					code={`<ContextMenu>
	<ContextMenuTrigger render={<Bubble tabIndex={0} />}>See you at 6.</ContextMenuTrigger>
	<ContextMenuContent>
		<MenuReactions selected={mine} onSelect={toggle} />
		<ContextMenuSeparator />
		<ContextMenuItem>Reply</ContextMenuItem>
		<ContextMenuItem>Copy text</ContextMenuItem>
	</ContextMenuContent>
</ContextMenu>`}
				>
					<MenuDemo />
				</Example>
			</Section>

			<Section
				title="Your own set"
				description="Any short list of emoji, each with a label for screen readers."
			>
				<Example
					code={`<ReactionPicker
	aria-label="Status"
	reactions={[
		{ emoji: "✅", label: "Done" },
		{ emoji: "👀", label: "Looking" },
		{ emoji: "🚀", label: "Shipped" },
		{ emoji: "🔥", label: "On fire" },
	]}
	selected={mine}
	onSelect={toggle}
/>`}
				>
					<CustomDemo />
				</Example>
			</Section>

			<MetaFooter meta={reactionPickerMeta} />
		</>
	)
}
