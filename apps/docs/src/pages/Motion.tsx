import { GuardrailSection } from "../components/GuardrailSection"
import {
	Button,
	Card,
	Checkbox,
	CodeBlock,
	cn,
	Collapsible,
	CollapsiblePanel,
	CollapsibleTrigger,
	Field,
	Grid,
	Input,
	type MotionLevel,
	type MotionPolicy,
	MotionScope,
	PageLoader,
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
	Presence,
	Progress,
	Reveal,
	Skeleton,
	Spinner,
	StatusDot,
	Switch,
	TextReveal,
	Toggle,
	ToggleGroup,
	useInView,
	useMotion,
	useShake,
} from "@sableui/react"
import { type CSSProperties, useEffect, useState } from "react"
import { Example, PageHeader, Section } from "../components/docs-ui"
import { Prose } from "../components/Markdown"
import { useCustomizer } from "../customizer/CustomizerProvider"
import { useMeasured } from "../customizer/Readouts"
import type { Motion } from "../customizer/look"

const DURATIONS = [
	["instant", "75ms", "Checkbox ticks and tab changes"],
	["fast", "150ms", "Hover, press and every exit"],
	["base", "200ms", "The default, menus and popovers"],
	["slow", "300ms", "Dialogs, sheets and larger surfaces"],
	["slower", "500ms", "Progress and value changes"],
] as const

/** The same steps as the page's own tokens resolve them, so Speed above shows here. */
const DURATION_ROWS = DURATIONS.map(([name]) => ({
	label: name,
	short: name,
	token: `--motion-duration-${name}`,
	kind: "time" as const,
}))

const EASINGS = [
	["ease-standard", "The default"],
	["ease-decelerate", "Entrances"],
	["ease-emphasized", "Large surfaces"],
	["ease-spring", "A gentle pop"],
	["ease-bounce", "A playful pop, for rare use"],
] as const

/** The site-wide level. System follows the reader's reduce-motion setting. */
const POLICIES: { value: MotionPolicy; label: string }[] = [
	{ value: "system", label: "System" },
	{ value: "full", label: "Full" },
	{ value: "subtle", label: "Subtle" },
	{ value: "off", label: "Off" },
]

/** What the resolved level means, said once under the control. */
const LEVEL_NOTES: Record<MotionLevel, string> = {
	full: "Everything plays.",
	subtle: "Essential motion plays.",
	off: "Nothing moves, and every state still changes.",
}

/** The two kinds of motion, for the reference beside the side-by-side demo. */
const KINDS = [
	{
		title: "Essential",
		level: "Plays at Full and Subtle",
		items: ["Color and focus feedback", "A press", "An overlay arriving", "A panel opening", "Loaders", "Chart hover"],
	},
	{
		title: "Expressive",
		level: "Plays at Full only",
		items: ["An indicator gliding between options", "Rolling numbers", "A tick drawing in", "A shake on a wrong answer", "Staggers and scroll reveals", "Charts rising"],
	},
] as const

const LEVEL_CODE = `// The whole app, overlays included
<MotionProvider defaultPolicy="subtle">{app}</MotionProvider>

// One dense region
<MotionScope level="subtle">{table}</MotionScope>`

/** The Customize panel's speed, minus "Still" (that is the policy's Off). */
const SPEEDS: { value: Motion; label: string }[] = [
	{ value: "snappy", label: "Snappy" },
	{ value: "default", label: "Preset" },
	{ value: "relaxed", label: "Relaxed" },
]

/**
 * A demo's run counter. It ticks once when the demo first scrolls into view,
 * so every time-based example plays by itself, then again on each Replay.
 * Components re-key on it to start over from their first frame.
 */
function useDemoRun() {
	const { ref, inView } = useInView({ amount: 0.4 })
	const [run, setRun] = useState(0)
	useEffect(() => {
		if (inView) setRun((current) => (current === 0 ? 1 : current))
	}, [inView])
	return { ref, run, replay: () => setRun((current) => current + 1) }
}

/** A dot that travels across a track with a chosen easing and duration. */
function TrackRow({
	name,
	value,
	note,
	run,
	easing = "ease-standard",
	duration = "slower",
}: {
	name: string
	/** The token's own figure, for a duration. */
	value?: string
	note: string
	/** 0 = not played yet. Re-keyed by the caller, so each run starts at rest. */
	run: number
	easing?: string
	duration?: string
}) {
	const [play, setPlay] = useState(false)
	useEffect(() => {
		if (!run) return
		// One frame at rest first, so the transition has a start to travel from.
		const frame = requestAnimationFrame(() => setPlay(true))
		return () => cancelAnimationFrame(frame)
	}, [run])
	return (
		// One unit, label over its own track, so the note reads against the curve
		// it describes rather than from the far side of the page.
		<div className="flex w-full max-w-xl flex-col gap-2">
			<div className="flex items-baseline gap-3">
				<code className="text-mono-caption text-foreground">{name}</code>
				{value ? <span className="text-num-sm text-muted-foreground">{value}</span> : null}
				<span className="ms-auto text-end text-body-sm text-muted-foreground">{note}</span>
			</div>
			<div className="relative h-7 w-full rounded-full bg-muted">
				{/* The lane is the track minus one dot, so translating the full lane
				    width lands the dot exactly at the end, whatever the track width. */}
				<div className="absolute inset-y-1 start-1 end-6">
					<div
						className={cn("size-full transition-[translate]", easing)}
						style={{
							translate: play ? "100% 0" : "0 0",
							transitionDuration: `var(--motion-duration-${duration})`,
						}}
					>
						<div className="size-5 rounded-full bg-primary" />
					</div>
				</div>
			</div>
		</div>
	)
}

/**
 * One boot of an app behind its splash. The splash is there from the first
 * frame (Presence leaves initially-shown content at rest), a pretend load runs,
 * then the splash dissolves on a DECELERATING curve while the app rises in
 * beneath it. Re-keyed per run, so a replay is a fresh boot, not a splash
 * fading in over an app that is already showing.
 */
function SplashBoot({ active }: { active: boolean }) {
	const [loading, setLoading] = useState(true)
	useEffect(() => {
		if (!active) return
		const timer = window.setTimeout(() => setLoading(false), 1400)
		return () => window.clearTimeout(timer)
	}, [active])
	return (
		<>
			<Reveal when={!loading} delay={120} className="flex h-full flex-col items-center justify-center gap-2">
				<p className="text-heading-3">Welcome to Studio</p>
				<p className="text-body-sm text-muted-foreground">The feed is ready.</p>
			</Reveal>
			<Presence show={loading} duration={{ exit: 600 }} easing={{ exit: "cubic-bezier(0, 0, 0.2, 1)" }} offset={0}>
				<PageLoader fullscreen={false} label="Loading Studio" hideBar />
			</Presence>
		</>
	)
}

/**
 * One small composition with both kinds of motion in it, rendered twice on the
 * page: as is, and inside <MotionScope level="subtle">. Same components, same
 * interactions; only the level differs, so the difference IS the distinction.
 * No overlays here: they portal out of the scope and follow the site setting.
 */
function LevelDemo({ title, note }: { title: string; note: string }) {
	const { shake, shakeProps } = useShake()
	const [error, setError] = useState<string | null>(null)
	return (
		<div className="grid min-w-0 content-start gap-6">
			<div>
				<p className="text-title-sm">{title}</p>
				<p className="text-body-sm text-muted-foreground">{note}</p>
			</div>
			<TextReveal as="p" className="text-heading-3" text="Your workspace is ready." />
			<ToggleGroup appearance="segmented" aria-label="Range" defaultValue={["week"]}>
				<Toggle value="day">Day</Toggle>
				<Toggle value="week">Week</Toggle>
				<Toggle value="month">Month</Toggle>
			</ToggleGroup>
			<div className="flex flex-wrap gap-x-6 gap-y-3">
				<Field label="Email me" orientation="horizontal">
					<Checkbox defaultChecked />
				</Field>
				<Field label="Sync" orientation="horizontal">
					<Switch defaultChecked />
				</Field>
			</div>
			{/* The shake is the flourish; the error colour and message are the
			    answer, so under Subtle the refusal still reads. */}
			<div className="motion-shake" {...shakeProps}>
				<Field
					label="One-time code"
					error={error}
					trailing={
						<Button
							variant="secondary"
							onClick={() => {
								setError("That code didn't match.")
								shake()
							}}
						>
							Verify
						</Button>
					}
				>
					<Input defaultValue="000000" inputMode="numeric" onChange={() => setError(null)} />
				</Field>
			</div>
		</div>
	)
}

export function MotionPage() {
	const { policy, setPolicy, enabled, expressive, prefersReducedMotion } = useMotion()
	const level: MotionLevel = !enabled ? "off" : expressive ? "full" : "subtle"
	const [levelRun, setLevelRun] = useState(0)
	const { look, setLook } = useCustomizer()
	const [progress, setProgress] = useState(40)
	const durations = useDemoRun()
	const measured = useMeasured(DURATION_ROWS)
	const easings = useDemoRun()
	// Re-keying a Reveal remounts it hidden, so it plays again even in view.
	const [drawRun, setDrawRun] = useState(0)
	const [revealRun, setRevealRun] = useState(0)

	// Presence: each run plays the exit, then the entrance.
	const presence = useDemoRun()
	const [showPresence, setShowPresence] = useState(true)
	useEffect(() => {
		if (!presence.run) return
		setShowPresence(false)
		const timer = window.setTimeout(() => setShowPresence(true), 900)
		return () => window.clearTimeout(timer)
	}, [presence.run])

	const splash = useDemoRun()

	return (
		<>
			<PageHeader
				title="Motion"
				lede="Motion shows where something came from, what responded, and that work is happening. It comes in three levels."
			/>

			<Section
				title="Level and speed"
				description="These change the whole site. System follows your device's reduced motion setting."
			>
				<Example className="flex-col items-start gap-6" motionControl={false}>
					<div className="grid gap-2">
						<span id="motion-policy-label" className="text-label-md text-muted-foreground">Level</span>
						{/* "reduced" is a synonym for off; another caller may have set it. */}
						<ToggleGroup appearance="segmented" aria-labelledby="motion-policy-label" value={[policy === "reduced" ? "off" : policy]} onValueChange={(values) => { if (values[0]) setPolicy(values[0] as MotionPolicy) }}>
							{POLICIES.map((p) => <Toggle key={p.value} value={p.value}>{p.label}</Toggle>)}
						</ToggleGroup>
					</div>
					<div className="grid gap-2">
						<span id="motion-speed-label" className="text-label-md text-muted-foreground">Speed</span>
						<ToggleGroup appearance="segmented" aria-labelledby="motion-speed-label" value={[look.motion]} onValueChange={(values) => { if (values[0]) setLook({ motion: values[0] as Motion, motionBase: null }) }}>
							{SPEEDS.map((speed) => <Toggle key={speed.value} value={speed.value} disabled={!enabled}>{speed.label}</Toggle>)}
						</ToggleGroup>
					</div>
					<p role="status" className="text-body-sm text-muted-foreground max-w-(--measure-prose)">
						{policy === "system"
							? `Your device ${prefersReducedMotion ? "asks for reduced motion" : "allows motion"}, so motion is ${level}. `
							: null}
						{LEVEL_NOTES[level]}
					</p>
				</Example>
			</Section>

			<Section
				title="Essential and expressive"
				description="Essential motion gives feedback. Expressive motion adds character. Subtle keeps the first and drops the second. Try the same components at each level."
			>
				<Example className="items-stretch" motionControl={false} onReplay={() => setLevelRun((run) => run + 1)}>
					<div className="grid w-full gap-12 md:grid-cols-2">
						<LevelDemo key={`full-${levelRun}`} title="Full" note="Essential and expressive" />
						<MotionScope level="subtle">
							<LevelDemo key={`subtle-${levelRun}`} title="Subtle" note="Essential only" />
						</MotionScope>
					</div>
				</Example>
				<Grid cols={{ base: 1, md: 2 }} gap={3} className="my-4">
					{KINDS.map((kind) => (
						<div key={kind.title} className="grid content-start gap-3">
							<div>
								<h3 className="text-title-sm">{kind.title}</h3>
								<p className="text-body-sm text-muted-foreground">{kind.level}</p>
							</div>
							<ul className="sable-list">
								{kind.items.map((item) => <li key={item}>{item}</li>)}
							</ul>
						</div>
					))}
				</Grid>
				<Prose>{"Set a level for the whole app, or lower it in one region. A region can never raise it past what the reader asked for."}</Prose>
				<CodeBlock code={LEVEL_CODE} />
			</Section>

			<Section title="Durations" description="Small things move fast. Large ones take a little longer.">
				<Example className="flex-col items-center" onReplay={durations.replay}>
					<div ref={durations.ref} className="grid w-full max-w-xl gap-6">
						{DURATIONS.map(([name, authored, note], i) => (
							<TrackRow
								key={`${name}-${durations.run}`}
								name={name}
								// Zero when motion is off: show what the step is when it runs.
								value={measured[i] ? `${measured[i]}ms` : authored}
								note={note}
								run={durations.run}
								duration={name}
							/>
						))}
					</div>
				</Example>
			</Section>

			<Section title="Easings" description="The same distance and duration, five curves.">
				<Example className="flex-col items-center" onReplay={easings.replay}>
					<div ref={easings.ref} className="grid w-full max-w-xl gap-6">
						{EASINGS.map(([name, note]) => (
							<TrackRow key={`${name}-${easings.run}`} name={name} note={note} run={easings.run} easing={name} />
						))}
					</div>
				</Example>
			</Section>

			<Section
				title="Recipes"
				description="Behaviors every component shares."
			>
				{/* Disclosure on its own row: opening it only grows the frame downward.
				    Beside the other buttons in a centred row, the row re-centred as the
				    panel opened and the trigger jumped up. */}
				<Example className="flex-col gap-6">
					<div className="flex flex-wrap items-center justify-center gap-4">
						<Button>Press me</Button>
						<Popover>
							<PopoverTrigger render={<Button variant="secondary">About springs</Button>} />
							<PopoverContent>
								<PopoverTitle>A gentle spring</PopoverTitle>
								<PopoverDescription>
									It grows from the button that opened it.
								</PopoverDescription>
							</PopoverContent>
						</Popover>
					</div>
					<Collapsible className="grid justify-items-center">
						<CollapsibleTrigger
							render={<Button variant="outline">Show details</Button>}
						/>
						<CollapsiblePanel>
							<p className="text-body-sm text-muted-foreground pt-3">
								The height eases open.
							</p>
						</CollapsiblePanel>
					</Collapsible>
				</Example>
				<Example onReplay={() => setDrawRun((run) => run + 1)}>
					<Reveal key={drawRun} className="flex flex-wrap items-center justify-center gap-10">
						<svg
							viewBox="0 0 96 96"
							className="size-24 text-foreground"
							fill="none"
							stroke="currentColor"
							strokeWidth="1"
							aria-hidden="true"
						>
							<circle cx="48" cy="48" r="40" className="text-border" />
							<circle cx="48" cy="48" r="40" pathLength={1} className="motion-draw" />
							<circle
								cx="44"
								cy="58"
								r="22"
								pathLength={1}
								className="motion-draw"
								style={{ "--motion-draw-delay": "120ms" } as CSSProperties}
							/>
							<circle
								cx="52"
								cy="40"
								r="10"
								pathLength={1}
								className="motion-draw"
								style={{ "--motion-draw-delay": "240ms" } as CSSProperties}
							/>
						</svg>
						<svg
							viewBox="0 0 128 96"
							className="h-24 w-32 text-foreground"
							fill="none"
							stroke="currentColor"
							strokeWidth="1"
							aria-hidden="true"
						>
							<path
								d="M16 80 v-40 a12 12 0 0 1 24 0 v32 a12 12 0 0 0 24 0 v-32 a12 12 0 0 1 24 0 v32 a12 12 0 0 0 24 0 V40 l-8 10 m8 -10 l8 10"
								className="text-border"
							/>
							<path
								d="M16 80 v-40 a12 12 0 0 1 24 0 v32 a12 12 0 0 0 24 0 v-32 a12 12 0 0 1 24 0 v32 a12 12 0 0 0 24 0 V40 l-8 10 m8 -10 l8 10"
								pathLength={1}
								className="motion-draw"
								style={{ "--motion-draw-delay": "160ms" } as CSSProperties}
							/>
						</svg>
						<p className="text-body-sm text-muted-foreground max-w-56">
							Line art draws itself on as it scrolls into view.
						</p>
					</Reveal>
				</Example>
			</Section>

			<Section
				title="Loaders"
				description="They hold still when motion is off."
			>
				<Example className="gap-6 sm:gap-8">
					<div className="flex flex-col items-center gap-2">
						<span className="flex h-6 items-center">
							<Spinner className="size-6 text-foreground" />
						</span>
						<span className="text-label-md text-muted-foreground">Spinner</span>
					</div>
					<div className="flex flex-col items-center gap-2">
						<span className="flex h-6 items-center">
							<Spinner appearance="dots" className="text-foreground" />
						</span>
						<span className="text-label-md text-muted-foreground">Dots</span>
					</div>
					<div className="flex w-20 flex-col items-center gap-2 sm:w-40">
						<span className="flex h-6 w-full items-center">
							<Skeleton className="h-5 w-full" />
						</span>
						<span className="text-label-md text-muted-foreground">Shimmer</span>
					</div>
					<div className="flex flex-col items-center gap-2">
						<span className="flex h-6 items-center">
							<StatusDot tone="3" pulse />
						</span>
						<span className="text-label-md text-muted-foreground">Ping</span>
					</div>
				</Example>
				<Example className="flex-col items-stretch gap-3">
					<Progress value={progress} />
					<div className="flex gap-2">
						<Button
							size="sm"
							variant="secondary"
							onClick={() => setProgress((v) => Math.max(0, v - 20))}
						>
							−20
						</Button>
						<Button
							size="sm"
							variant="secondary"
							onClick={() => setProgress((v) => Math.min(100, v + 20))}
						>
							+20
						</Button>
					</div>
				</Example>
			</Section>

			<Section
				title="Scroll reveal"
				description="Content fades up the first time it scrolls into view."
			>
				<Example className="items-stretch" onReplay={() => setRevealRun((run) => run + 1)}>
					<Reveal key={revealRun} className="w-full">
						<TextReveal as="p" className="text-heading-3" text="Your workspace is ready." />
						<p className="mt-2 text-body-md text-muted-foreground">
							The block fades up, and the heading arrives word by word.
						</p>
					</Reveal>
				</Example>
			</Section>

			<Section
				title="Presence"
				description="Content finishes its exit before it is removed. Reserve the space it leaves, as here, or collapse it with Collapsible."
			>
				<Example onReplay={presence.replay}>
					{/* The reserved slot: a fixed height the card fits inside, so the
					    frame does not snap shut when the card unmounts after its exit. */}
					<div ref={presence.ref} className="grid h-28 w-full max-w-sm place-items-center">
						<Presence show={showPresence}>
							<Card className="w-full p-4">
								<p className="text-title-sm">Changes saved</p>
								<p className="text-body-sm text-muted-foreground">
									Everyone on the team can see them.
								</p>
							</Card>
						</Presence>
					</div>
				</Example>
			</Section>

			<Section
				title="Page loader"
				description="A full-screen loader with a breathing mark and a thin moving bar."
			>
				<div className="relative h-72 overflow-hidden rounded-xl border border-border">
					<PageLoader fullscreen={false} label="Loading Studio" />
				</div>
			</Section>

			<Section
				title="Splash transition"
				description="The loader holds while the app loads, then fades to show it."
			>
				<Example flush onReplay={splash.replay}>
					<div ref={splash.ref} className="dark relative h-80 overflow-hidden bg-background text-foreground">
						<SplashBoot key={splash.run} active={splash.run > 0} />
					</div>
				</Example>
			</Section>
			<GuardrailSection page="motion" />
		</>
	)
}
