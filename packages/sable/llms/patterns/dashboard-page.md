# DashboardPage

App home that leads with an answer and the drawing it is read from: a sentence that changes with the selected record, a full-bleed picture of the day drawn to scale, a second drawing of the same place, then the working list, under a top bar with no sidebar (AppHeader and BottomNav below lg). A worked example of a direction for a harbour, to learn the order from rather than to copy.

**Intent:** Read this before building a home, overview or dashboard route. It shows how one direction becomes a screen: name the question the person opens the app to answer, say the answer in words, draw the evidence at a size nothing else competes with, then give them the list they act on. The domain is unusual on purpose. Your product has its own picture (a day of appointments, a floor of tables, a route, a kiln's temperature) and its own distinction to draw; take the reasoning and replace every shape. Not for reading routes (FeedPage), a dense records tool (TrackerPage) or one record (ListDetailPage).

## Notes

- The sample. Leadline runs a small harbour, and the port of Harrowmouth uses it. Ships enter over a sand bar, so each can cross only while the tide gives its keel enough water. The duty controller has the page open for a whole watch.
- What leads, and why: the question is "who has the water to cross, and until when?", so the h1 is the answer (`text-num-2xl`, ink, then the qualification in muted ink at the same size) and the day's water runs edge to edge under it. There is no page title, because the person knows where they are, and no metric tiles, because four numbers would be four answers. Look for the sentence your own page is for; if you cannot write it, the page has no lead yet.
- The device: a ship hangs a lead line to the depth of its keel, and the gap under the lead is the answer. The section, every row of the list and the product's mark draw it. It is about 20 lines of SVG and spans in this file, and it only means something here. Find the distinction your product lives by and draw that.
- Colour has three jobs and no others: blue is water, sand is ground, red is a keel that would touch. The strong blue is kept for the water the picked ship can use, in the drawing and in its row; every other water is a tint of it. The action is the theme's `primary`. They come from `data-palette` scopes (`bg-palette-wash`, `stroke-palette-dot`), so every theme and mode supplies its own. Say what each colour means before using one; a colour with two meanings has none.
- Everything is to scale: time across, depth down, hull width by length, the quay by the metre. Hull heights are drawn half as tall again and the smallest hulls have a least width, so they still read. One `depthAt` function feeds the drawing, the windows, the sentence and the list, so no two numbers can disagree. Scale is what makes a drawing worth more than an icon, and it is what lets the reader check the answer by eye.
- The drawing is this product's own, so it is hand-built. A measure over time with no such picture is an AreaChart or a LineChart; do not draw one of those by hand.
- The list is a second drawing. The wide column holds each ship's line on one shared depth scale: a thin line to the keel, a bar for the water under it, and a tick at the least the port allows, with a key beside the heading. The figures stay in their own column on the right edge. It sits flat, with no card and no row rules; the one ink rule is the drawing's Now line, between the ships that have crossed and those still to come. The selected fill runs to the window's edge while the text stays on the page inset: DataTable's `bleed`, with `--table-edge-px` set to the inset.
- One selection runs the page. Picking a ship in the drawing or the list rewrites the sentence, moves the open window and changes the one filled button: `Give clearance` when there is water, `Move to 03:10` when there is not. The ship in trouble is red in the drawing, the quay and the list from the start, so the default view does not hide the problem, and its mark in the drawing is the way to it.
- On a phone the sentence still leads and the drawing keeps its scale: the day scrolls sideways inside its own frame, opened just before now. Picking a ship with no water tightens the scale until the refused crossing and the next window fit one screen. The list keeps its columns and puts the lead line under each name. It does not `stack`: three narrow columns fit, every line is still measured from one edge, and the time stays first in a list read by time.
- The sample has a ship that cannot sail, ships exempt from a pilot, a ferry that never waits for the tide and a day that runs past midnight. Every ship, port and person in it is fictional.

## Accessibility

- AppShell provides the skip link and the <main id="main-content"> landmark.
- The page has one h1, the answer, and an h2 for each section below the drawing.
- The section is an img whose name states high water and the selected ship's window. The list under it carries every value the drawing shows, as text.
- Each ship's name in the drawing is a button with aria-pressed; rows in the list are keyboard stops that do the same.
- Red never stands alone: the drawing says how many metres short, the quay says there is no water, and the list shows a minus sign.
- Clearing or moving a ship announces the outcome in a status region that is mounted before it has anything to say.
- The two scrolling drawings are focusable and named, so arrow keys reach what is off screen.

## Source

```tsx
"use client"

import { useState, useEffect, useRef, useId } from "react"
import { AppHeader, AppShell, Avatar, BottomNav, BottomNavItem, Button, cn, DataTable, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger, Region, Row, TopBar, TopBarBrand, TopBarLink, TopBarNav } from "@sableui/react"

// The direction, in short. Leadline runs a small harbour whose entrance is
// crossed by a sand bar; this sample belongs to the port of Harrowmouth. The
// duty controller opens it to ask "who has the water to cross, and until when?",
// so the day's water leads, drawn to depth from edge to edge.
// The device: a ship hangs a lead line to the depth of its keel. The gap under
// the lead is the answer. The section, the list and the mark all draw it.
// The colour: blue is water and nothing else. Red is a keel that would touch.

type Vessel = {
	id: string
	name: string
	kind: "bulk" | "tanker" | "coaster" | "ferry" | "dredger"
	/** Metres: length, beam and draught. */
	length: number
	beam: number
	draught: number
	/** Minutes from midnight. Past 1440 is tomorrow morning. */
	at: number
	bound: "in" | "out"
	berth: string
	work: string
	/** Holds or tanks still full, of the number she has. */
	full?: number
	pilot?: string
}

const NOW = 14 * 60 + 20
const START = 6 * 60
const END = 32 * 60
/** The water the port keeps between a keel and the bar, in metres. */
const KEEP = 0.8

const passages: Vessel[] = [
	{ id: "tern", name: "Tern Passage", kind: "coaster", length: 88, beam: 13, draught: 4.5, at: 460, bound: "out", berth: "3", work: "Roofing slate", pilot: "J. Lindqvist" },
	{ id: "sefton", name: "Sefton Mary", kind: "dredger", length: 72, beam: 14, draught: 2.8, at: 555, bound: "out", berth: "the pontoon", work: "Dredging" },
	{ id: "aldous", name: "Aldous Grey", kind: "coaster", length: 118, beam: 17, draught: 4.4, at: 780, bound: "in", berth: "4", work: "Fishmeal", full: 3, pilot: "R. Penhale" },
	{ id: "maren", name: "Maren Skov", kind: "bulk", length: 182, beam: 28, draught: 7.2, at: 930, bound: "in", berth: "3", work: "Sawn softwood", pilot: "T. Okafor" },
	{ id: "nordre", name: "Nordre Vik", kind: "tanker", length: 144, beam: 23, draught: 6.6, at: 1030, bound: "out", berth: "1", work: "Rapeseed oil", pilot: "R. Penhale" },
	{ id: "pellan", name: "Pellan Trader", kind: "coaster", length: 96, beam: 15, draught: 5.1, at: 1120, bound: "in", berth: "1", work: "Granite kerb" },
	{ id: "calder", name: "Calder Venture", kind: "bulk", length: 160, beam: 25, draught: 6.6, at: 1210, bound: "out", berth: "2", work: "Malting barley", full: 3, pilot: "T. Okafor" },
	{ id: "isla", name: "Isla Corran", kind: "ferry", length: 64, beam: 15, draught: 2.4, at: 1390, bound: "in", berth: "the slip", work: "61 cars, 208 people" },
	{ id: "harald", name: "Harald Bjørn", kind: "tanker", length: 134, beam: 21, draught: 6, at: 1720, bound: "in", berth: "2", work: "Bitumen", pilot: "J. Lindqvist" },
]

// One tide feeds the section, the windows, the headline and the list, so no two
// depths on the page can disagree.
const HIGH_WATER = 1000
const TIDE = 745
const MEAN = 6.1
const SWING = 2.4
const depthAt = (t: number) => MEAN + SWING * Math.cos((2 * Math.PI * (t - HIGH_WATER)) / TIDE)

/** When a keel has the water it needs around a time: its own tide, or the next. */
function windowFor(vessel: Vessel) {
	const need = vessel.draught + KEEP
	if (need <= MEAN - SWING) return { from: START, to: END, always: true }
	const half = (Math.acos((need - MEAN) / SWING) * TIDE) / (2 * Math.PI)
	let high = HIGH_WATER - TIDE
	while (high + half < vessel.at) high += TIDE
	return { from: Math.ceil(high - half), to: Math.floor(high + half), always: false }
}
const underKeel = (vessel: Vessel) => depthAt(vessel.at) - vessel.draught
const isShort = (vessel: Vessel) => underKeel(vessel) < KEEP

const clock = (t: number) => `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(Math.round(t) % 60).padStart(2, "0")}`
const metres = (m: number) => `${m.toFixed(1)}\u00a0m`

const berthOf = (vessel: Vessel) => `${vessel.bound === "in" ? "to" : "from"} ${vessel.berth.startsWith("the") ? "" : "berth "}${vessel.berth}`

function answerFor(vessel: Vessel, confirmed: boolean): [string, string] {
	const gap = metres(Math.abs(underKeel(vessel)))
	const { from, to, always } = windowFor(vessel)
	if (vessel.at < NOW) return [`${vessel.name} crossed at ${clock(vessel.at)}`, `with ${gap} under the keel.`]
	if (isShort(vessel))
		return [`${vessel.name} has no water at ${clock(vessel.at)}.`, `Once loaded, it can cross from ${clock(from)} until ${clock(to)}.`]
	const booked = `${confirmed ? "Cleared" : "Booked"} for ${clock(vessel.at)}, with ${gap} under the keel.`
	return [always ? `${vessel.name} has water at any hour.` : `${vessel.name} has water from ${clock(from)} until ${clock(to)}.`, booked]
}

// The five places, drawn from the port: a lead, a hull, bollards, a pilot's flag, the tide.
const DESTINATIONS = [
	{ label: "Today", href: "/", glyph: "M4 5h16M12 5v7M10.5 12h3l2 7h-7Z" },
	{ label: "Passages", href: "/passages", glyph: "M3 13h18l-2.5 6H5.5ZM7 13V8h5v5M9.5 8V5" },
	{ label: "Quay", href: "/quay", glyph: "M3 19h18M7 19v-7M5 9h4v3H5ZM17 19v-7M15 9h4v3h-4Z" },
	{ label: "Pilots", href: "/pilots", glyph: "M6 21V4h12v9H6M12 4v9" },
	{ label: "Soundings", href: "/soundings", glyph: "M3 8c3-4 6-4 9 0s6 4 9 0M7 12v7M12 14v5M17 16v3" },
]

export function DashboardPage() {
	const [vessels, setVessels] = useState(passages)
	const [selectedId, setSelectedId] = useState("maren")
	const [cleared, setCleared] = useState<string[]>([])
	const [said, setSaid] = useState("")

	const selected = vessels.find((v) => v.id === selectedId) ?? vessels[0]
	const [answer, detail] = answerFor(selected, cleared.includes(selected.id))
	const lastCrossed = vessels.filter((v) => v.at < NOW).at(-1)
	const opens = Math.ceil(windowFor(selected).from / 5) * 5

	const move = () => {
		setVessels((list) => list.map((v) => (v.id === selected.id ? { ...v, at: opens } : v)).sort((a, b) => a.at - b.at))
		setSaid(`${selected.name} moved to ${clock(opens)}`)
	}
	const clear = () => {
		setCleared((ids) => [...ids, selected.id])
		setSaid(`${selected.name} cleared to cross at ${clock(selected.at)}`)
	}

	return (
		<AppShell
			// Read from a standing desk across a control room: one step up the whole scale.
			className="[--type-base:17]"
			header={
				<>
					<HarbourBar />
					<AppHeader
						title={
							<span className="flex items-center gap-2">
								<LeadMark />
								Leadline
							</span>
						}
						actions={
							<span className="flex items-center gap-4 text-body-sm whitespace-nowrap text-muted-foreground">
								<span className="max-sm:hidden">Wind SW 14 kn</span>
								<Avatar size="sm" fallback="IM" alt="Isolde Marrack" />
							</span>
						}
					/>
				</>
			}
			bottomNav={
				<BottomNav aria-label="Primary">
					{DESTINATIONS.map((item, i) => (
						<BottomNavItem key={item.href} icon={<Glyph d={item.glyph} />} label={item.label} showLabel active={i === 0} render={<a href={item.href} />} />
					))}
				</BottomNav>
			}
		>
			{/* The answer sits in the air above the water it is read from. */}
			<Region className="relative z-(--z-sticky) flex flex-wrap items-start justify-between gap-x-12 gap-y-6 pt-10 max-lg:gap-x-5 max-sm:pt-4">
				<h1 className="max-w-5xl text-num-2xl proportional-nums max-xl:text-num-xl max-lg:w-full">
					{answer} <span className="block text-muted-foreground">{detail}</span>
				</h1>
				{selected.at >= NOW && !cleared.includes(selected.id) ? (
					isShort(selected) ? (
						<Button className="max-sm:w-full lg:mt-1" onClick={move}>
							Move to {clock(opens)}
						</Button>
					) : (
						<Button className="max-sm:w-full lg:mt-1" onClick={clear}>
							Give clearance
						</Button>
					)
				) : null}
				<p role="status" className="sr-only">
					{said}
				</p>
			</Region>

			<BarSection vessels={vessels} selected={selected} opens={opens} onSelect={setSelectedId} />

			<QuayPlan vessels={vessels} selected={selected} />

			<Region as="section" aria-labelledby="passages-title" className="pt-12 pb-16">
				<Row justify="between" align="center" className="mb-1.5">
					<h2 id="passages-title" className="text-title-lg">
						Passages
					</h2>
					<p data-palette="blue" className="flex gap-4 text-caption text-muted-foreground max-sm:hidden">
						<span className="flex items-center gap-1.5">
							<span aria-hidden className="h-px w-5 bg-foreground opacity-40" />
							Draught
						</span>
						<span className="flex items-center gap-1.5">
							<span aria-hidden className="h-[10px] w-5 bg-palette-dot opacity-55" />
							Water under keel
						</span>
						<span className="flex items-center gap-1.5">
							<span aria-hidden className="h-3.5 w-px bg-foreground" />
							Needed
						</span>
					</p>
				</Row>
				<div className="[--table-edge-px:var(--page-inset)] [--table-cell-py:--spacing(3)] [&_tbody_td]:align-top [&_tbody_td]:leading-tight [&_tbody_tr:has([data-now])]:border-b [&_tbody_tr:has([data-now])]:border-foreground [&_tr[data-selected]_td]:bg-muted/60 [&_tr[data-selected]_td]:shadow-none [&_td]:after:hidden [&_th]:after:hidden">
					<DataTable
						bleed
						data={vessels}
						rowKey={(v) => v.id}
						onRowClick={(v) => setSelectedId(v.id)}
						isRowSelected={(v) => v.id === selected.id}
						columns={[
							{
								key: "at",
								header: "Crosses",
								className: "w-20",
								cell: (v) => (
									<>
										<span className={cn("text-num-sm leading-tight", v.at < NOW && "text-muted-foreground")}>{clock(v.at)}</span>
										{/* The drawing's Now line, carried into the list under the last ship to cross. */}
										{v.id === lastCrossed?.id ? (
											<span data-now="" className="block text-caption leading-tight whitespace-nowrap">
												Now<span className="max-sm:hidden"> {clock(NOW)}</span>
											</span>
										) : null}
									</>
								),
							},
							{
								key: "name",
								header: "Vessel",
								className: "whitespace-nowrap max-sm:w-full",
								cell: (v) => (
									<span className="flex items-start gap-3">
										<span className="flex h-[1lh] w-[76px] shrink-0 items-end pb-1 max-sm:hidden">
											<Hull vessel={v} scale={0.4} least={36} className={v.at < NOW ? "opacity-40" : undefined} />
										</span>
										<span className="min-w-0 flex-1 sm:pe-10">
											<span className={cn("flex justify-between gap-3", v.at < NOW && "text-muted-foreground")}>
												{v.name}
												<span className="text-muted-foreground sm:hidden">{berthOf(v)}</span>
											</span>
											<span className="block text-muted-foreground max-sm:hidden">
												{v.work}, {berthOf(v)}
											</span>
											<span className="mt-1 block sm:hidden">
												<Sounding vessel={v} selected={v.id === selected.id} />
											</span>
										</span>
									</span>
								),
							},
							{
								key: "pilot",
								header: "Pilot",
								className: "pe-10 whitespace-nowrap text-muted-foreground max-lg:hidden",
								cell: (v) => v.pilot ?? "Exempt",
							},
							{
								key: "column",
								header: <DepthScale />,
								className: "w-full max-sm:hidden",
								cell: (v) => <Sounding vessel={v} selected={v.id === selected.id} ruled />,
							},
							{
								key: "gap",
								header: "Under keel",
								align: "end",
								className: "whitespace-nowrap",
								cell: (v) => (
									<span className={cn("text-num-sm leading-tight", isShort(v) ? "text-destructive" : v.at < NOW && "text-muted-foreground")}>
										{underKeel(v) < 0 ? "−" : ""}
										{metres(Math.abs(underKeel(v)))}
									</span>
								),
							},
						]}
					/>
				</div>
			</Region>
		</AppShell>
	)
}

function HarbourBar() {
	return (
		<TopBar
			divided={false}
			brand={
				<TopBarBrand
					mark={<LeadMark />}
					label={
						<>
							Leadline <span className="text-caption text-muted-foreground">Harrowmouth</span>
						</>
					}
					render={<a href="/" />}
				/>
			}
			nav={
				<TopBarNav aria-label="Primary">
					{DESTINATIONS.map((item, i) => (
						<TopBarLink key={item.href} active={i === 0} href={item.href}>
							{item.label}
						</TopBarLink>
					))}
				</TopBarNav>
			}
			actions={
				<Row gap={3} align="center" className="text-caption text-muted-foreground">
					<span>Tuesday 14 May</span>
					<span>Wind SW 14 kn</span>
					<span>Swell 0.6 m</span>
					<Menu>
						<MenuTrigger
							render={
								<Button variant="ghost" size="icon" className="-me-1.5" aria-label="Isolde Marrack, account">
									<Avatar size="sm" fallback="IM" alt="" />
								</Button>
							}
						/>
						<MenuContent align="end">
							<MenuItem render={<a href="/watch" />}>Hand over the watch</MenuItem>
							<MenuItem render={<a href="/settings" />}>Settings</MenuItem>
							<MenuSeparator />
							<MenuItem>Sign out</MenuItem>
						</MenuContent>
					</Menu>
				</Row>
			}
		/>
	)
}

// ── The bar, in section ─────────────────────────────────────────────────────
// Time runs across, depth runs down, and both are to scale.

const METRE = 38
const GROUND = 64
const HEIGHT = 484
const CONTOURS = [2, 4, 6, 8]
const x = (t: number) => `${((t - START) / (END - START)) * 100}%`
const up = (depth: number) => GROUND + depth * METRE

/** The surface as a path across part of the day, closed down to the bar. */
function water(from: number, to: number) {
	const points: string[] = []
	for (let t = from; t < to; t += 5) points.push(`${t - START},${HEIGHT - up(depthAt(t))}`)
	points.push(`${to - START},${HEIGHT - up(depthAt(to))}`)
	const surface = `M${points.join("L")}`
	return { surface, body: `${surface}V${HEIGHT - GROUND}H${from - START}Z` }
}

// Sand is cut with the neutral so it stays ground: full yellow reads as a warning, and as olive in the dark.
const SAND = "border-foreground bg-[color-mix(in_oklab,var(--palette-wash)_55%,var(--muted))]"

/** A depth is left unnamed where the water's edge would run through its label. */
const DEPTH_LABEL: Record<number, string> = { 4: "lg:max-xl:hidden", 8: "max-lg:hidden" }

type BarSectionProps = { vessels: Vessel[]; selected: Vessel; opens: number; onSelect: (id: string) => void }

function BarSection({ vessels, selected, opens, onSelect }: BarSectionProps) {
	const waterId = useId()
	const scroller = useRef<HTMLDivElement>(null)
	const [reading, setReading] = useState<number | null>(null)

	// On a narrow screen the day is wider than the page: open it just before now,
	// then follow the ship that is picked or moved.
	const shown = useRef(`${selected.id}${selected.at}`)
	useEffect(() => {
		const el = scroller.current
		if (!el) return
		const at = (t: number) => ((t - START) / (END - START)) * el.scrollWidth
		const next = `${selected.id}${selected.at}`
		el.scrollLeft = shown.current === next ? at(NOW) - (el.clientWidth < 640 ? 8 : 24) : at(selected.at) - (isShort(selected) ? 64 : el.clientWidth / 2)
		shown.current = next
	}, [selected])

	const open = windowFor(selected)
	const from = Math.max(open.from, START)
	const to = Math.min(open.to, END)
	const short = isShort(selected)
	// The tide she would have caught, had she been ready.
	const missed = short ? { from: Math.max(open.from - TIDE, START), to: open.to - TIDE } : null
	const read = (event: PointerEvent<HTMLDivElement>) => {
		const box = event.currentTarget.getBoundingClientRect()
		if (box.width > 0) setReading(START + ((event.clientX - box.left) / box.width) * (END - START))
	}

	return (
		<section aria-label="Water over the bar" data-palette="blue" className="relative mt-6">
			{/* The drawing runs to the window's edge, so it clips there and does not fade. */}
			<div ref={scroller} role="group" aria-label="The day, 06:00 to 08:00" tabIndex={0} className="overflow-x-auto scrollbar-hidden motion-interactive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset">
				<div className={cn("relative sm:min-w-357", short ? "min-w-190" : "min-w-304")} style={{ height: HEIGHT }} onPointerMove={read} onPointerLeave={() => setReading(null)}>
					<svg
						role="img"
						aria-label={`Depth over the bar from 06:00 to 08:00 tomorrow. High water ${metres(MEAN + SWING)} at ${clock(HIGH_WATER)}. ${selected.name} can cross from ${clock(open.from)} to ${clock(open.to)}.`}
						viewBox={`0 0 ${END - START} ${HEIGHT}`}
						preserveAspectRatio="none"
						className="absolute inset-0 size-full"
					>
						<path d={water(START, NOW).body} className="fill-palette-wash opacity-50" />
						<path d={water(NOW, END).body} className="fill-palette-wash" />
						{open.always ? null : <path d={water(from, to).body} className="fill-palette-dot opacity-80" />}
						{missed ? <path d={water(missed.from, missed.to).body} vectorEffect="non-scaling-stroke" strokeDasharray="4 4" className="fill-palette-dot/25 stroke-palette-dot max-sm:hidden" /> : null}
						{/* Every two metres, as a chart draws its contours. */}
						<clipPath id={waterId}>
							<path d={water(START, END).body} />
						</clipPath>
						<g clipPath={`url(#${waterId})`} className="stroke-palette-edge">
							{CONTOURS.map((m) => (
								<line key={m} x1={0} x2={END - START} y1={HEIGHT - up(m)} y2={HEIGHT - up(m)} vectorEffect="non-scaling-stroke" strokeWidth={0.5} />
							))}
						</g>
						<path d={water(START, END).surface} fill="none" vectorEffect="non-scaling-stroke" className="stroke-palette-dot" strokeWidth={1.5} />
					</svg>

					{/* The bar itself, ticked by the hour along its top. */}
					<div aria-hidden data-palette="yellow" className={cn("absolute inset-x-0 bottom-0 border-t", SAND)} style={{ height: GROUND }}>
						{Array.from({ length: (END - START) / 60 - 1 }, (_, i) => START + (i + 1) * 60).map((t) => (
							<span key={t} className={cn("absolute top-0 w-px bg-foreground", t % 180 ? "h-[3px] opacity-50" : "h-1.5")} style={{ left: x(t) }} />
						))}
					</div>
					{[9, 12, 15, 18, 21, 24, 27, 30]
						.map((hour) => hour * 60)
						.map((t) => (
							<span key={t} className={cn("absolute bottom-2 -translate-x-1/2 text-caption whitespace-nowrap tabular-nums text-muted-foreground", short && t < selected.at && "max-sm:hidden")} style={{ left: x(t) }}>
								{t === 1440 ? "Wed 15 May" : clock(t)}
							</span>
						))}
					{open.always ? null : (
						<>
							<Edge at={from} label={clock(open.from)} />
							<Edge at={to} label={clock(open.to)} tight={short} />
							{/* The least the port allows, across the window from where the ship stands. */}
							<span
								className="absolute flex justify-end border-b border-dashed border-foreground pe-2 pb-0.5 text-caption whitespace-nowrap tabular-nums"
								style={{ left: `calc(${x(Math.max(from, short ? opens : selected.at))} + 10px)`, right: `calc(100% - ${x(to)})`, bottom: up(KEEP) }}
							>
								Keep {metres(KEEP)}
							</span>
						</>
					)}
					{missed ? (
						<span className="absolute p-2 text-caption whitespace-nowrap max-sm:hidden" style={{ left: x(missed.from), width: `calc(${x(missed.to)} - ${x(missed.from)})`, bottom: GROUND }}>
							Has water, still loading
						</span>
					) : null}
					<div className="absolute top-0 w-px bg-muted-foreground" style={{ left: x(NOW), bottom: GROUND }} />
					<span className="absolute top-0 ps-2 text-caption whitespace-nowrap tabular-nums" style={{ left: x(NOW) }}>
						Now {clock(NOW)}
					</span>
					{reading !== null ? (
						<div aria-hidden className="pointer-events-none absolute border-s border-dashed border-foreground ps-2 text-caption whitespace-nowrap tabular-nums" style={{ left: x(reading), bottom: GROUND, top: HEIGHT - up(depthAt(reading)) }}>
							{clock(reading)}, {metres(depthAt(reading))}
						</div>
					) : null}
					{short ? <LeadLine vessel={{ ...selected, at: opens }} selected proposed lifted={[26, 0]} /> : null}
					{vessels.map((v) => (
						<LeadLine
							key={v.id}
							vessel={v}
							selected={v.id === selected.id}
							lifted={short && v.id !== selected.id && Math.abs(v.at - opens) < 110 ? [44, 34] : undefined}
							// A phone shows the refused crossing and the next tide, not what comes before.
							className={short && v.at < selected.at ? "max-sm:hidden" : undefined}
							onSelect={() => onSelect(v.id)}
						/>
					))}
				</div>
			</div>
			{/* The depth scale stays put while the day scrolls under it. */}
			{CONTOURS.map((m) => (
				<span key={m} aria-hidden className={cn("pointer-events-none absolute start-(--page-inset) pb-0.5 text-caption tabular-nums text-muted-foreground", DEPTH_LABEL[m], short && m > 4 && "max-sm:hidden")} style={{ bottom: up(m) }}>
					{m} m
				</span>
			))}
		</section>
	)
}

/** Where the water opens or closes, marked on the bar. */
function Edge({ at, label, tight }: { at: number; label: string; tight?: boolean }) {
	return (
		<span className={cn("absolute flex w-0 flex-col items-center text-label-lg tabular-nums", tight && "max-sm:items-end")} style={{ left: x(at), top: HEIGHT - GROUND }}>
			<span aria-hidden className="h-2.5 w-px bg-foreground" />
			{label}
		</span>
	)
}

type LeadLineProps = {
	className?: string
	/** Pixels to raise the name, on a phone and above it, when a neighbour needs the room. */
	lifted?: [number, number]
	vessel: Vessel
	selected: boolean
	proposed?: boolean
	onSelect?: () => void
}

/** The device: a ship on the surface, and a lead line down to its keel. */
function LeadLine({ vessel, selected, proposed = false, className, lifted, onSelect }: LeadLineProps) {
	const short = isShort(vessel)
	const gap = underKeel(vessel)
	const past = vessel.at < NOW
	const quiet = past ? "opacity-45" : undefined
	const scale = selected ? 0.48 : 0.36
	// A name stands over its line. Where the tide is steep it rises, on a leader, until
	// the surface clears it; a narrow screen has a steeper tide.
	const mast = vessel.length * scale * 0.32 + 5
	const rise = (reach: number) => Math.max(0, (Math.max(depthAt(vessel.at - reach), depthAt(vessel.at + reach)) - depthAt(vessel.at)) * METRE - mast)
	const stub = (px: number) => `${px > 1 ? Math.max(px, 8) : 0}px`
	const lift = { "--lift": stub(lifted?.[1] ?? rise(50)), "--lift-sm": stub(lifted?.[0] ?? rise(selected ? 100 : 56)) } as CSSProperties
	const ship = (
		<>
			<span className={cn("flex flex-col items-center", past && "text-muted-foreground")}>
				<span className={cn("flex h-[max(1.15em,--spacing(4))] items-center text-body-sm", selected ? "text-label-lg" : "max-sm:text-caption")}>{proposed ? (
						<>
							<span className="sm:hidden">Proposed</span>
							<span className="max-sm:hidden">{vessel.name}</span>
						</>
					) : (
						vessel.name
					)}
				</span>
				<span className="flex h-[max(1.15em,--spacing(4))] items-center text-caption tabular-nums">
					{clock(vessel.at)}
					{proposed ? <span className="max-sm:hidden">&nbsp;proposed</span> : null}
				</span>
			</span>
			<span aria-hidden className="h-(--lift-sm) w-px bg-current opacity-40 sm:h-(--lift)" style={lift} />
			<Hull vessel={vessel} scale={scale} least={32} outlined={proposed} className={cn("mt-1 max-sm:[--hull:0.75]", quiet)} />
		</>
	)
	return (
		<div
			className={cn(
				"absolute flex w-0 flex-col items-center whitespace-nowrap transition-[left,bottom] duration-(--motion-duration-slower) ease-standard",
				short ? "text-destructive" : "text-foreground",
				className,
			)}
			style={{ left: x(vessel.at), bottom: up(depthAt(vessel.at) - vessel.draught) }}
		>
			{onSelect ? (
				// design-lint-disable-next-line raw-button -- a mark on a drawing that selects its ship, not a control with a button's shape
				<button type="button" aria-pressed={selected} onClick={onSelect} className="flex flex-col items-center rounded-sm px-1 pt-1 motion-interactive hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
					{ship}
				</button>
			) : (
				<span className="flex flex-col items-center">{ship}</span>
			)}
			<span aria-hidden className={cn("shrink-0", selected || short ? "w-[2px]" : "w-px", proposed ? "border-s-2 border-dashed border-current" : "bg-current", quiet)} style={{ height: vessel.draught * METRE - 12 }} />
			<Lead className={quiet} />
			{short ? (
				<span className="absolute start-3 flex items-baseline gap-1 text-num-lg max-sm:start-2 max-sm:gap-0.5 leading-none" style={{ bottom: -gap * METRE - 27 }}>
					{metres(-gap)} <span className="text-body-sm">short</span>
				</span>
			) : selected ? (
				// The answer, measured where it is true: from the keel to the bar.
				<span className="absolute top-full flex w-2.5 items-center justify-center border-y border-foreground" style={{ height: gap * METRE }}>
					<span aria-hidden className="h-full w-px bg-foreground" />
					<span className="absolute start-4 text-num-lg leading-none">{metres(gap)}</span>
				</span>
			) : null}
		</div>
	)
}

function Lead({ className }: { className?: string }) {
	return (
		<svg aria-hidden viewBox="0 0 8 12" className={cn("h-3 w-2 shrink-0 fill-current", className)}>
			<path d="M3 0h2l3 9.5L6.5 12h-5L0 9.5Z" />
		</svg>
	)
}

// Side elevations on a 200 by 42 sheet, down to the waterline. Aft is left.
const TOPSIDES = "M3 29 6 42H190L198 22 180 26 176 29Z"
const HOUSE = "M10 29V14H7V11H12V7H17V1H25V7H31V11H37V14H34V29ZM13 16V18H31V16ZM13 21V23H31V21Z"
const PROFILES: Record<Vessel["kind"], string> = {
	bulk: `${HOUSE}M48 29V25H70V29ZM78 29V25H100V29ZM108 29V25H130V29ZM138 29V25H160V29ZM73 29V8H75.5V12L97 20V21.5L75.5 15V29ZM133 29V8H135.5V12L157 20V21.5L135.5 15V29ZM183 25V13H184.5V25Z`,
	tanker: `${HOUSE}M44 27V25.5H168V27ZM100 29V19H102V22H112V19H114V29ZM70 29V23H72V29ZM140 29V23H142V29ZM183 25V11H184.5V25Z`,
	coaster: "M10 29V13H14V5H20V13H30V16H27V29ZM13 17V19H25V17ZM42 29V23H162V29ZM100 22V9H101.5V22ZM183 25V13H184.5V25Z",
	ferry: "M10 29V15H22V9H60V3H72V9H146V4H164V10H172V15H180V29ZM28 12V13.5H142V12ZM18 18V20H172V18ZM18 23V25H172V23Z",
	dredger: "M12 29V14H18V8H32V14H38V29ZM16 17V19H34V17ZM58 29 84 7H88L108 29H104L86 10 63 29ZM130 29V18H158V13H162V29Z",
}

/**
 * A ship from the side, its width in proportion to its length. Heights are drawn
 * half as tall again, as a chart exaggerates the vertical, so a small ship still reads.
 */
function Hull({ vessel, scale, least = 0, outlined, className }: { vessel: Vessel; scale: number; least?: number; outlined?: boolean; className?: string }) {
	const width = Math.max(least, vessel.length * scale)
	return (
		<svg
			aria-hidden
			viewBox="0 0 200 42"
			preserveAspectRatio="none"
			className={cn("shrink-0 overflow-visible", outlined ? "fill-background stroke-current *:[vector-effect:non-scaling-stroke]" : "fill-current", vessel.bound === "out" && "-scale-x-100", className)}
			style={{ width: `calc(${width}px * var(--hull, 1))`, height: `calc(${width * 0.32}px * var(--hull, 1))` }}
		>
			<path d={TOPSIDES} />
			<path d={PROFILES[vessel.kind]} />
		</svg>
	)
}

const DEEPEST = 9
const deep = (m: number) => `${(m / DEEPEST) * 100}%`

/** The lead line laid on its side: a line to the keel, then the water left under it. */
function Sounding({ vessel, selected, ruled = false }: { vessel: Vessel; selected: boolean; ruled?: boolean }) {
	const water = depthAt(vessel.at)
	const gap = underKeel(vessel)
	const past = vessel.at < NOW
	return (
		<span data-palette="blue" className={cn("relative flex h-[1lh] items-center", isShort(vessel) && "text-destructive")}>
			{ruled ? CONTOURS.map((m) => <span key={m} aria-hidden className={cn("absolute -top-4 -bottom-10 w-px bg-border", m % 4 && "max-lg:hidden")} style={{ insetInlineStart: deep(m) }} />) : null}
			{/* The strong blue is kept for the water the picked ship can use. */}
			<span
				aria-hidden
				className={cn("absolute h-[10px]", gap < 0 ? "bg-current" : "bg-palette-dot", gap > 0 && !selected && (past ? "opacity-25" : "opacity-55"))}
				style={{ insetInlineStart: deep(Math.min(water, vessel.draught)), width: deep(Math.abs(gap)) }}
			/>
			<span aria-hidden className={cn("absolute start-0 h-px bg-foreground", gap > 0 && "opacity-40")} style={{ width: deep(vessel.draught) }} />
			{/* The lead: outside the water it leaves, and past the ground it would touch. */}
			<svg
				aria-hidden
				viewBox="0 0 12 8"
				className={cn("absolute h-2 w-3 fill-foreground", gap > 0 && "-translate-x-full", past && "opacity-45")}
				style={{ insetInlineStart: deep(vessel.draught) }}
			>
				<path d="M0 3 9 0l3 1.5v5L9 8 0 5Z" />
			</svg>
			{isShort(vessel) ? <span aria-hidden className="absolute border-t border-dashed border-current" style={{ insetInlineStart: `calc(${deep(vessel.draught)} + 12px)`, width: `calc(${deep(KEEP)} - 12px)` }} /> : null}
			{/* The least the port allows. A bar that stops at this tick has nothing to spare. */}
			<span aria-hidden className={cn("absolute h-3.5 w-px bg-foreground", past && "opacity-45")} style={{ insetInlineStart: deep(vessel.draught + KEEP) }} />
		</span>
	)
}

function DepthScale() {
	return (
		<span className="relative block">
			Depth
			{CONTOURS.map((m) => (
				<span key={m} aria-hidden className={cn("absolute top-0 -translate-x-1/2 tabular-nums", m % 4 && "max-lg:hidden")} style={{ insetInlineStart: deep(m) }}>
					{m} m
				</span>
			))}
		</span>
	)
}

// ── The quay, in plan ───────────────────────────────────────────────────────
// 720 metres of wall, seen from above, ships at their true length and beam.

const QUAY = 720
const WIDEST = 30
const along = (m: number) => `${(m / QUAY) * 100}%`
const berths = [
	{ berth: "1", start: 0, id: "nordre", state: "Loaded, sails" },
	{ berth: "2", start: 170, id: "calder", state: "Loading, two hours late" },
	{ berth: "3", start: 366, id: "maren", state: "Expected" },
	{ berth: "4", start: 602, id: "aldous", state: "Opening holds" },
]

function QuayPlan({ vessels, selected }: { vessels: Vessel[]; selected: Vessel }) {
	return (
		<section aria-labelledby="quay-title" className="pt-12">
			<Region>
				<Row justify="between" align="baseline" className="mb-4">
					<h2 id="quay-title" className="text-title-lg">
						On the quay
					</h2>
					<p className="text-caption text-muted-foreground">{QUAY} m of wall</p>
				</Row>
			</Region>
			<div role="group" aria-label="The quay in plan" tabIndex={0} className="overflow-x-auto scrollbar-hidden motion-interactive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset">
				<div data-palette="blue" className="relative min-w-240 bg-palette-wash pb-6 sm:min-w-0">
					<div aria-hidden data-palette="yellow" className={cn("absolute inset-x-0 top-0 h-10 border-b", SAND)} />
					{/* The wall, measured along its own edge. */}
					<div aria-hidden className="absolute inset-x-(--page-inset) top-0 h-10">
						{Array.from({ length: QUAY / 20 + 1 }, (_, i) => (
							<span key={i} className={cn("absolute bottom-0 w-px bg-foreground", i % 5 ? "h-1 opacity-50" : "h-2")} style={{ insetInlineStart: along(i * 20) }} />
						))}
					</div>
					<ul className="relative mx-(--page-inset) grid">
						{berths.map(({ berth, start, id, state }) => {
							const v = vessels.find((vessel) => vessel.id === id)
							if (!v) return null
							const expected = v.bound === "in" && v.at > NOW
							const late = isShort(v)
							const picked = v.id === selected.id
							return (
								<li key={id} className="col-start-1 row-start-1" style={{ marginInlineStart: along(start), width: along(v.length) }}>
									<span className="flex h-10 items-center text-label-md">Berth {berth}</span>
									<div className={cn("relative box-content pt-2", picked && !expected && "[--deck-line:2px]")} style={{ aspectRatio: `${v.length} / ${WIDEST}` }}>
										<Deck vessel={v} expected={expected} />
									</div>
									<p className={cn("mt-3 text-body-sm whitespace-nowrap", picked && "font-medium")}>{v.name}</p>
									<p className="text-body-sm whitespace-nowrap text-muted-foreground">
										{state} {expected || berth === "1" ? clock(v.at) : null}
										{late ? <span className="block text-destructive">No water at {clock(v.at)}</span> : null}
									</p>
								</li>
							)
						})}
					</ul>
				</div>
			</div>
		</section>
	)
}

/** A ship from above: hatches if it carries bulk, pipework if it carries oil, dark where it is full. */
function Deck({ vessel: { length: l, beam: b, kind, bound, full = 0 }, expected }: { vessel: Vessel; expected: boolean }) {
	const holds = kind === "bulk" ? 5 : 3
	const fore = l - b * 1.35
	const pitch = (fore - l * 0.19) / holds
	const mid = b / 2
	// A square stern with a little tumblehome, parallel sides, and a flared bow that comes to a point.
	const hull = `M${b * 0.12} ${b * 0.14}Q${b * 0.5} 0 ${b * 1.1} 0H${l - b * 1.5}C${l - b * 0.8} 0 ${l - b * 0.25} ${b * 0.24} ${l} ${mid}C${l - b * 0.25} ${b * 0.76} ${l - b * 0.8} ${b} ${l - b * 1.5} ${b}H${b * 1.1}Q${b * 0.5} ${b} ${b * 0.12} ${b * 0.86}Q0 ${mid} ${b * 0.12} ${b * 0.14}Z`
	const line = { vectorEffect: "non-scaling-stroke" as const }
	const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`
	return (
		<svg
			aria-hidden
			viewBox={`0 0 ${l} ${b}`}
			className={cn("relative w-full overflow-visible stroke-current", bound === "in" && "-scale-x-100", expected ? "fill-none" : "fill-background")}
		>
			<path d={hull} className="[stroke-width:var(--deck-line,1px)]" strokeDasharray={expected ? "4 4" : undefined} {...line} />
			{expected ? null : (
				<>
					{/* Head, breast and stern lines, up to the wall. */}
					<path d={`M${l * 0.03} ${b * 0.08}l-5 -7M${l * 0.12} 0l5 -4.5M${fore} 0l-5 -4.5M${l - b * 0.5} ${b * 0.18}l5 -9`} fill="none" {...line} />
					{/* The deck edge inside the rail, the windlass, and the anchor chains. */}
					<path
						d={`M${b * 0.9} ${b * 0.07}H${l - b * 1.5}C${l - b * 0.95} ${b * 0.08} ${l - b * 0.5} ${b * 0.28} ${l - b * 0.22} ${mid}C${l - b * 0.5} ${b * 0.72} ${l - b * 0.95} ${b * 0.92} ${l - b * 1.5} ${b * 0.93}H${b * 0.9}M${l - b * 0.95} ${b * 0.36}V${b * 0.64}M${l - b * 0.95} ${b * 0.42}H${l - b * 0.6}M${l - b * 0.95} ${b * 0.58}H${l - b * 0.6}`}
						fill="none"
						className="opacity-40"
						{...line}
					/>
					{/* The house, its bridge wings out to the rail, the funnel aft of it. */}
					<path d={`${box(l * 0.055, b * 0.2, l * 0.075, b * 0.6)}${box(l * 0.115, b * 0.02, l * 0.022, b * 0.96)}`} className="fill-muted-foreground stroke-none" />
					<path d={box(l * 0.066, b * 0.38, l * 0.026, b * 0.24)} className="stroke-none" />
					{kind === "tanker" ? (
						<>
							<path
								d={`${[0.4, 0.46, 0.54, 0.6].map((y) => `M${l * 0.17} ${b * y}H${fore}`).join("")}M${l * 0.5} ${b * 0.12}V${b * 0.88}M${l * 0.52} ${b * 0.12}V${b * 0.88}M${l * 0.54} ${b * 0.12}V${b * 0.88}`}
								fill="none"
								{...line}
							/>
							{/* Tank hatches, two to each tank. */}
							{[0.24, 0.33, 0.42, 0.62, 0.71].flatMap((x) => [0.22, 0.78].map((y) => <circle key={`${x}${y}`} cx={l * x} cy={b * y} r={b * 0.06} {...line} />))}
						</>
					) : (
						Array.from({ length: holds }, (_, i) => {
							const x0 = l * 0.19 + i * pitch
							const w = pitch * 0.76
							return (
								<g key={i}>
									<path d={box(x0, b * 0.2, w, b * 0.6)} {...line} />
									{/* A full hold is dark; an empty one shows its folded cover. */}
									<path d={box(x0 + w * 0.08, b * 0.26, w * 0.84, b * 0.48)} className={cn("stroke-none", i < full ? "fill-muted-foreground" : "fill-none")} />
									<path d={i < full ? `M${x0 + w / 2} ${b * 0.2}V${b * 0.8}` : `M${x0 + w * 0.1} ${b * 0.2}V${b * 0.8}M${x0 + w * 0.2} ${b * 0.2}V${b * 0.8}`} fill="none" className={i < full ? "stroke-background" : undefined} {...line} />
									{/* The crane between holds, jib swung forward. */}
									{kind === "bulk" && i % 2 ? (
										<path d={`M${x0 - pitch * 0.12} ${mid}L${x0 + pitch * 0.62} ${b * 0.36}`} fill="none" strokeWidth={1.5} {...line} />
									) : null}
								</g>
							)
						})
					)}
				</>
			)}
		</svg>
	)
}

/** The product's mark: the lead, at the end of its line. */
function LeadMark() {
	return (
		<svg aria-hidden viewBox="0 0 20 20" className="size-5 fill-current">
			<path d="M1 4h18v1.5H1ZM9.25 4h1.5v5h-1.5ZM8 9h4l2 7.5-1.2 2.5H7.2L6 16.5Z" />
		</svg>
	)
}

function Glyph({ d }: { d: string }) {
	return (
		<svg aria-hidden viewBox="0 0 24 24" className="size-6 fill-none stroke-current" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round">
			<path d={d} />
		</svg>
	)
}
```
