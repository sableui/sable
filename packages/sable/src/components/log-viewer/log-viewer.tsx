"use client"

import {
	type ComponentPropsWithRef,
	type CSSProperties,
	type KeyboardEvent,
	memo,
	type ReactNode,
	useCallback,
	useEffect,
	useMemo,
	useReducer,
	useRef,
	useState,
} from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { CopiedStatus, CopyGlyph } from "../../lib/copy-feedback"
import { hitTargetTouch } from "../../lib/hit-target"
import { useCopy } from "../../lib/use-copy"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"
import { useMatchHighlight } from "../../lib/use-match-highlight"
import { useScrollActivity } from "../../lib/use-scroll-activity"
import { Button } from "../button/button"
import { SearchInput } from "../search-input/search-input"
import { logLineVariants } from "./log-viewer.variants"

export type LogLevel = "info" | "warning" | "error"

export interface LogLine {
	/** The message. Plain text; strip terminal colour codes first. */
	text: string
	/** @default "info" */
	level?: LogLevel
	/** When it happened, already formatted: "14:32:07", "47.4s". */
	time?: string
	/** One short fact that belongs beside the time: a status code, a method, a service. */
	tag?: string
	/** The line's number. Defaults to its place in `lines`. */
	number?: number
	/**
	 * A stable identity. Needed only when old lines are dropped from the front of
	 * `lines` and have no `number`, or numbers that repeat, so a reader scrolled up
	 * keeps their place.
	 */
	id?: string | number
}

/** Up to this many lines are all in the DOM, so the browser's own find works. */
const RENDER_ALL = 500
/** Past it, the log renders in blocks of this many: the ones in view and one either side. */
const BLOCK = 100
/** How close to the end, in px, still counts as at the end. Under half a line. */
const END_SLACK = 8

export interface LogViewerProps extends Omit<ComponentPropsWithRef<"div">, "children"> {
	/** Names the scrolling region: "Build log". */
	label: string
	/** The log, oldest line first. */
	lines: readonly LogLine[]
	/** Show line numbers. @default true */
	lineNumbers?: boolean
	/** Wrap long messages. `false` keeps each on one line and scrolls sideways. @default true */
	wrap?: boolean
	/**
	 * Keep the newest line in view as lines arrive. It lets go when the reader
	 * scrolls up, shows a way back, and resumes at the end.
	 * @default false
	 */
	follow?: boolean
	/** Called when following lets go or resumes. */
	onFollowChange?: (following: boolean) => void
	/**
	 * Where the log opens when it is not following. `error` is the first error,
	 * with the lines that led to it above, or the top when there is none.
	 * @default "error"
	 */
	initialScroll?: "error" | "top" | "bottom"
	/** Show a search field above the log. @default false */
	searchable?: boolean
	/** The search text, controlled. Works without `searchable`, from a field of your own. */
	query?: string
	onQueryChange?: (query: string) => void
	/**
	 * `filter` leaves only the lines that match. `highlight` keeps every line and
	 * steps through the matches with Enter and Shift+Enter.
	 * @default "filter"
	 */
	searchBehavior?: "filter" | "highlight"
	/** Show copy for the whole log and for the line under the pointer or focus. @default true */
	showCopy?: boolean
	/** Controls for the end of the header, such as a download. */
	actions?: ReactNode
	/** @default "Search log" */
	searchLabel?: string
	/** The word on a warning line. @default "Warning" */
	warningLabel?: string
	/** The word on an error line. @default "Error" */
	errorLabel?: string
	/** @default "214 lines, 2 errors" */
	countLabel?: (lines: number, errors: number) => string
	/** What a search found. `current` is 0 in a filtered log. @default "3 of 214 lines", or "1 of 3 matches" */
	matchCountLabel?: (matches: number, lines: number, current: number) => string
	/** @default "Previous match" */
	previousMatchLabel?: string
	/** @default "Next match" */
	nextMatchLabel?: string
	/** @default "Copy log", or "Copy matching lines" while filtered */
	copyLabel?: string
	/** @default (number) => `Copy line ${number}` */
	copyLineLabel?: (number: number) => string
	/** @default "Copied" */
	copiedLabel?: string
	/** @default "Jump to latest" */
	jumpToLatestLabel?: string
	/** Shown while there are no lines. @default "No output yet." */
	emptyLabel?: string
	/** Shown when a filter matches nothing. @default (query) => `No line contains “${query}”.` */
	noMatchesLabel?: (query: string) => string
}

const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`
const defaultCount = (lines: number, errors: number) => count(lines, "line") + (errors ? `, ${count(errors, "error")}` : "")
const defaultMatchCount = (matches: number, lines: number, current: number) =>
	current ? `${current.toLocaleString("en-US")} of ${count(matches, "match", "matches")}` : `${matches.toLocaleString("en-US")} of ${count(lines, "line")}`

const numberOf = (line: LogLine, index: number) => line.number ?? index + 1
/**
 * A unique key per line: its id or number, and which occurrence of it this is.
 * Numbers repeat in real logs (each step counting from 1, a restart), and a line
 * with no number can land on another's. Appending never changes an earlier key.
 */
function keysOf(lines: readonly LogLine[]) {
	const seen = new Map<string, number>()
	return lines.map((line, index) => {
		const name = String(line.id ?? numberOf(line, index))
		const nth = (seen.get(name) ?? 0) + 1
		seen.set(name, nth)
		return `${nth}:${name}`
	})
}

/** Everything the columns need, read once over the whole log. */
function measureLog(lines: readonly LogLine[], wordLength: number) {
	const size = { number: 2, time: 0, level: 0, tag: 0, text: 0 }
	let errors = 0
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i]
		if (line.level === "error") errors++
		// The column is there from the first line that states a level, so a
		// stream's first warning does not push every message sideways.
		if (line.level && !size.level) size.level = wordLength
		size.number = Math.max(size.number, String(numberOf(line, i)).length)
		size.time = Math.max(size.time, line.time?.length ?? 0)
		size.tag = Math.max(size.tag, line.tag?.length ?? 0)
		size.text = Math.max(size.text, line.text.length)
	}
	return { ...size, errors }
}

interface Block {
	from: number
	to: number
}

/**
 * LogViewer: a build, deploy or request log in its own scrolling frame.
 *
 *   <LogViewer label="Build log" lines={lines} follow={building} searchable />
 *
 * Size it with `className` (`max-h-96`, `h-full`); it stands at 30rem at most by
 * default. The header stays put and the lines scroll beneath it.
 *
 * Past 500 lines only the blocks near the viewport are in the DOM (about 300 to
 * 400 lines), with the rest held open by their measured or estimated height.
 */
export function LogViewer({
	label,
	lines,
	lineNumbers = true,
	wrap = true,
	follow = false,
	onFollowChange,
	initialScroll = "error",
	searchable = false,
	query: queryProp,
	onQueryChange,
	searchBehavior = "filter",
	showCopy = true,
	actions,
	searchLabel = "Search log",
	warningLabel = "Warning",
	errorLabel = "Error",
	countLabel = defaultCount,
	matchCountLabel = defaultMatchCount,
	previousMatchLabel = "Previous match",
	nextMatchLabel = "Next match",
	copyLabel,
	copyLineLabel = (number) => `Copy line ${number}`,
	copiedLabel = "Copied",
	jumpToLatestLabel = "Jump to latest",
	emptyLabel = "No output yet.",
	noMatchesLabel = (text) => `No line contains “${text}”.`,
	className,
	...props
}: LogViewerProps) {
	const [ownQuery, setOwnQuery] = useState("")
	const query = queryProp ?? ownQuery
	const needle = query.trim().toLowerCase()
	const filtering = needle !== "" && searchBehavior === "filter"
	const stepping = needle !== "" && searchBehavior === "highlight"

	const wordFor = (level?: LogLevel) => (level === "error" ? errorLabel : level === "warning" ? warningLabel : undefined)
	const wordLength = Math.max(warningLabel.length, errorLabel.length)
	const columns = useMemo(() => measureLog(lines, wordLength), [lines, wordLength])
	const keys = useMemo(() => keysOf(lines), [lines])
	/** Places in `lines` that match, or null without a search. */
	const matches = useMemo(() => {
		if (!needle) return null
		const found: number[] = []
		lines.forEach((line, i) => {
			if (line.text.toLowerCase().includes(needle) || line.tag?.toLowerCase().includes(needle)) found.push(i)
		})
		return found
	}, [lines, needle])
	const [match, setMatch] = useState(0)

	// A row's POSITION is its place in what is shown; its INDEX is its place in `lines`.
	const total = filtering && matches ? matches.length : lines.length
	const indexAt = (position: number) => (filtering && matches ? matches[position] : position)

	/* ── What is rendered ─────────────────────────────────────────────────── */
	const [paused, setPaused] = useState(false)
	const following = follow && !paused
	const [span, setSpan] = useState<Block>({ from: 0, to: 2 })
	const windowed = total > RENDER_ALL
	const blocks = Math.ceil(total / BLOCK)
	const to = !windowed || following ? blocks : Math.min(blocks, span.to)
	const from = !windowed ? 0 : following ? Math.max(0, blocks - 2) : Math.max(0, Math.min(span.from, to - 1))

	const heights = useRef(new Map<number, { lines: number; height: number }>())
	const perLine = useRef(20)
	const drawnPerLine = useRef(20)
	const blockSize = (block: number) => Math.min(BLOCK, total - block * BLOCK)
	const blockHeight = (block: number) => {
		const known = heights.current.get(block)
		return (known ? known.height / known.lines : perLine.current) * blockSize(block)
	}
	/** Every block's height as this render lays it out: known, or estimated from the average line. */
	const drawnAt = perLine.current
	const drawn = windowed ? Array.from({ length: blocks }, (_, block) => blockHeight(block)) : []
	const heightOf = (start: number, end: number) => drawn.slice(start, end).reduce((sum, height) => sum + height, 0)
	/**
	 * `drawn` as it stands on the page. A scroll offset is read against this and
	 * never against newer estimates: over 300 unseen blocks, a pixel a line is
	 * 30,000px, and the window would land nowhere near what is in view.
	 */
	const laid = useRef<number[]>([])

	/* ── Scrolling ────────────────────────────────────────────────────────── */
	const region = useRef<HTMLDivElement>(null)
	const content = useRef<HTMLDivElement>(null)
	const trackActivity = useScrollActivity()
	const setRegion = useCallback(
		(node: HTMLDivElement | null) => {
			region.current = node
			trackActivity(node)
		},
		[trackActivity],
	)
	const [, render] = useReducer((n: number) => n + 1, 0)
	/** A position to bring into view after the next commit. */
	const target = useRef<{ position: number; align: "context" | "start" | "nearest" } | null>(null)
	/** The first line in view and where it sat, so changes above it do not move it. */
	const anchor = useRef<{ key: string; top: number; scroll: number } | null>(null)
	const opened = useRef(false)
	const width = useRef(0)

	const rows = () => content.current?.querySelectorAll<HTMLElement>("[data-line]") ?? []
	/** A row's distance from the top of the content, whatever the scroll position. */
	const topOf = (row: HTMLElement) => row.getBoundingClientRect().top - (content.current?.getBoundingClientRect().top ?? 0)

	const captureAnchor = () => {
		const box = region.current?.getBoundingClientRect()
		anchor.current = null
		if (!box) return
		for (const block of content.current?.querySelectorAll<HTMLElement>("[data-block]") ?? []) {
			if (block.getBoundingClientRect().bottom <= box.top) continue
			for (const row of block.querySelectorAll<HTMLElement>("[data-line]")) {
				if (row.getBoundingClientRect().bottom <= box.top) continue
				anchor.current = { key: row.dataset.line ?? "", top: topOf(row), scroll: region.current?.scrollTop ?? 0 }
				return
			}
		}
	}

	const goTo = (position: number, align: "context" | "start" | "nearest") => {
		const block = Math.floor(position / BLOCK)
		target.current = { position, align }
		setPaused(true)
		setSpan({ from: Math.max(0, block - 1), to: block + 2 })
		render()
	}

	/** After every commit and every resize: measure, then put the scroll where it belongs. */
	const settle = () => {
		const box = region.current
		if (!box) return
		if (windowed) {
			laid.current = [...drawn]
			drawnPerLine.current = drawnAt
			let height = 0
			let measured = 0
			for (const node of content.current?.querySelectorAll<HTMLElement>("[data-block]") ?? []) {
				const block = Number(node.dataset.block)
				const known = { lines: blockSize(block), height: node.getBoundingClientRect().height }
				if (!known.height) continue
				heights.current.set(block, known)
				laid.current[block] = known.height
				height += known.height
				measured += known.lines
			}
			if (measured) perLine.current = height / measured
		}
		const aim = target.current
		if (aim && aim.position < total) {
			const row = content.current?.querySelector<HTMLElement>(`[data-position="${aim.position}"]`)
			// Not rendered yet: goTo has asked for its block, and the next commit has it.
			if (row) {
				target.current = null
				const top = topOf(row)
				const bottom = top + row.offsetHeight
				const seen = box.scrollTop <= top && bottom <= box.scrollTop + box.clientHeight
				if (aim.align === "start") box.scrollTop = aim.position === 0 ? 0 : top
				else if (aim.align === "nearest") {
					if (!seen) box.scrollTop = top < box.scrollTop ? top : bottom - box.clientHeight
				}
				// A line that is already comfortably in the first screenful needs no
				// scroll. Otherwise a quarter of the frame is kept for what led to it.
				else if (bottom <= box.clientHeight * 0.75) box.scrollTop = 0
				else {
					// From the start of a line, so the first one is never cut through.
					let start = top
					for (const other of rows()) {
						const y = topOf(other)
						if (y < top - box.clientHeight / 4) continue
						start = y
						break
					}
					box.scrollTop = start
				}
			}
		} else if (following) {
			box.scrollTop = box.scrollHeight
		} else if (anchor.current) {
			const { key, top, scroll } = anchor.current
			// A log that just got shorter was pulled back to its end by the browser.
			// That is not the reader scrolling, so it does not count.
			const pulled = box.scrollTop < scroll && box.scrollHeight - box.scrollTop - box.clientHeight <= 1
			const at = pulled ? scroll : box.scrollTop
			for (const row of rows()) {
				if (row.dataset.line !== key) continue
				const moved = topOf(row) - top
				if (pulled || Math.abs(moved) > 0.5) box.scrollTop = at + moved
				break
			}
		}
		captureAnchor()
	}
	const settleRef = useRef(settle)
	settleRef.current = settle

	// The search moved: go to what it found, and back to the same line when it clears.
	const searched = useRef(needle)
	useIsomorphicLayoutEffect(() => {
		if (searched.current === needle) return
		searched.current = needle
		heights.current.clear()
		setMatch(0)
		if (!needle) {
			if (following || !anchor.current) return
			const key = anchor.current.key
			const index = keys.indexOf(key)
			if (index >= 0) goTo(index, "context")
		} else if (stepping && matches?.length) goTo(matches[0], "context")
		else if (filtering && !following && total) goTo(0, "start")
	}, [needle])

	// Opening position, once, when the first lines are there.
	useIsomorphicLayoutEffect(() => {
		if (opened.current || total === 0) return
		opened.current = true
		if (follow || needle) return
		if (initialScroll === "bottom") goTo(total - 1, "nearest")
		else if (initialScroll === "error") {
			const error = lines.findIndex((line) => line.level === "error")
			if (error > 0) goTo(error, "context")
		}
	}, [total > 0])

	useIsomorphicLayoutEffect(() => {
		settle()
	})

	useEffect(() => {
		if (follow) setPaused(false)
	}, [follow])

	const onFollowRef = useRef(onFollowChange)
	onFollowRef.current = onFollowChange
	const reported = useRef(following)
	useEffect(() => {
		if (reported.current === following) return
		reported.current = following
		onFollowRef.current?.(following)
	}, [following])

	useEffect(() => {
		const box = region.current
		const inner = content.current
		if (!box || !inner || typeof ResizeObserver === "undefined") return
		const observer = new ResizeObserver(() => {
			// A new width wraps differently, so the heights kept for unseen blocks are stale.
			if (box.clientWidth !== width.current) heights.current.clear()
			width.current = box.clientWidth
			settleRef.current()
			// The space held for unseen blocks was drawn for the old line height.
			if (Math.abs(perLine.current - drawnPerLine.current) > 0.1) render()
		})
		observer.observe(box)
		observer.observe(inner)
		return () => observer.disconnect()
	}, [])

	const lineCopy = useRef<HTMLButtonElement>(null)

	const handleScroll = () => {
		const box = region.current
		if (!box) return
		if (follow) setPaused(box.scrollHeight - box.scrollTop - box.clientHeight > END_SLACK)
		captureAnchor()
		if (!windowed) return
		const sizes = laid.current
		let first = 0
		let y = 0
		while (first < blocks - 1 && y + sizes[first] <= box.scrollTop) y += sizes[first++]
		const into = Math.floor((box.scrollTop - y) / perLine.current)
		let last = first
		while (last < blocks - 1 && y + sizes[last] < box.scrollTop + box.clientHeight) y += sizes[last++]
		const next = { from: Math.max(0, first - 1), to: Math.min(blocks, last + 2) }
		// Focus must not fall to the page when the line that held it is dropped.
		const held = active == null ? -1 : Math.floor(active / BLOCK)
		if (lineCopy.current === document.activeElement && (held < next.from || held >= next.to)) {
			box.focus({ preventScroll: true })
			setActive(null)
		}
		if (span.from === next.from && span.to === next.to) return
		// Dragged somewhere new: no line on screen survives to hold the place, so
		// the line that belongs at this height is brought to it.
		if (next.from >= to || next.to <= from) target.current = { position: Math.min(total - 1, first * BLOCK + into), align: "start" }
		setSpan(next)
	}

	/* ── Copying ──────────────────────────────────────────────────────────── */
	const all = useCopy(() => {
		const out: string[] = []
		for (let i = 0; i < total; i++) {
			const { time, level, tag, text } = lines[indexAt(i)]
			out.push([time, wordFor(level), tag, text].filter(Boolean).join(" "))
		}
		return out.join("\n")
	})
	/**
	 * One copy button for all lines, on the line under the pointer or, from the
	 * keyboard, on the first line in view: Tab reaches it and the arrows move it.
	 * A button on every line would be hundreds of tab stops.
	 */
	const [active, setActive] = useState<number | null>(null)
	const refocus = useRef(false)
	useIsomorphicLayoutEffect(() => {
		if (!refocus.current) return
		refocus.current = false
		lineCopy.current?.focus({ preventScroll: true })
	}, [active])
	const positionOf = (node: EventTarget | null) => {
		const row = node instanceof Element ? node.closest<HTMLElement>("[data-position]") : null
		return row ? Number(row.dataset.position) : null
	}
	const moveCopy = useCallback((event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
		event.preventDefault()
		moveRef.current(event.key === "ArrowDown" ? 1 : -1)
	}, [])
	const moveRef = useRef<(by: number) => void>(() => {})
	moveRef.current = (by) => {
		const next = Math.max(0, Math.min(total - 1, (active ?? 0) + by))
		if (next === active) return
		refocus.current = true
		target.current = { position: next, align: "nearest" }
		setActive(next)
	}

	/* ── Matches ──────────────────────────────────────────────────────────── */
	const highlightRef = useMatchHighlight<HTMLDivElement>(query, { selector: "[data-log-text]" })
	const setContent = useCallback(
		(node: HTMLDivElement | null) => {
			content.current = node
			highlightRef(node)
		},
		[highlightRef],
	)
	const found = matches?.length ?? 0
	const step = (by: number) => {
		if (!matches || found === 0) return
		const next = (match + by + found) % found
		setMatch(next)
		goTo(matches[next], "context")
	}
	const currentIndex = stepping && matches ? matches[Math.min(match, found - 1)] : undefined

	/* ── Layout ───────────────────────────────────────────────────────────── */
	// Mono, so a column's width is its longest value in characters.
	const message = wrap ? "minmax(0,1fr)" : `minmax(${columns.text}ch,1fr)`
	const numberColumn = lineNumbers ? `${columns.number}ch ` : ""
	const layout = {
		"--log-columns-stacked": `${numberColumn}${message}`,
		"--log-columns": `${numberColumn}${[columns.time, columns.level, columns.tag].filter(Boolean).map((n) => `${n}ch `).join("")}${message}`,
	} as CSSProperties
	const hasHeader = searchable || showCopy || actions != null

	return (
		<div
			className={cn(
				"@container flex max-h-120 w-full min-w-0 flex-col overflow-hidden rounded-md border border-border bg-muted/40",
				className,
			)}
			{...props}
		>
			{hasHeader ? (
				// A long match count takes a second row in a narrow frame rather than losing its end.
				<div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-1.5 ps-3 pe-1.5">
					{searchable ? (
						<SearchInput
							size="sm"
							className="-ms-1.5 min-w-24 max-w-64 flex-1 basis-24 @md:basis-40"
							aria-label={searchLabel}
							placeholder={searchLabel}
							value={query}
							onValueChange={(value) => {
								if (queryProp === undefined) setOwnQuery(value)
								onQueryChange?.(value)
							}}
							onKeyDown={(event) => {
								if (event.key !== "Enter" || !stepping) return
								event.preventDefault()
								step(event.shiftKey ? -1 : 1)
							}}
						/>
					) : null}
					{/* Spoken only as the answer to a search: a stream would announce every line. */}
					<span aria-live={needle ? "polite" : "off"} className={cn("min-w-0 truncate text-num-sm text-muted-foreground", searchable && !needle && "hidden @md:inline")}>
						{needle ? matchCountLabel(found, lines.length, stepping && found ? Math.min(match, found - 1) + 1 : 0) : countLabel(lines.length, columns.errors)}
					</span>
					<div className="ms-auto flex shrink-0 items-center gap-1">
						{stepping ? (
							<>
								<Button variant="ghost" size="icon-sm" aria-label={previousMatchLabel} disabled={found === 0} onClick={() => step(-1)} className="text-muted-foreground">
									<Icon name="chevron-up" />
								</Button>
								<Button variant="ghost" size="icon-sm" aria-label={nextMatchLabel} disabled={found === 0} onClick={() => step(1)} className="text-muted-foreground">
									<Icon name="chevron-down" />
								</Button>
							</>
						) : null}
						{actions}
						{showCopy ? (
							<>
								<Button
									variant="ghost"
									size="icon-sm"
									aria-label={copyLabel ?? (filtering ? "Copy matching lines" : "Copy log")}
									disabled={total === 0}
									onClick={all.copy}
									className={cn(hitTargetTouch, "text-muted-foreground")}
								>
									<CopyGlyph copied={all.copied} />
								</Button>
								<CopiedStatus copied={all.copied} label={copiedLabel} />
							</>
						) : null}
					</div>
				</div>
			) : null}
			<div className="relative flex min-h-0 flex-1 flex-col">
				{/* A log by role, silenced: read aloud line by line, a build would never stop talking. */}
				<div
					ref={setRegion}
					role="log"
					// A log is written left to right in every language, like code.
					dir="ltr"
					aria-live="off"
					aria-label={label}
					// biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region has to take focus to be scrolled from the keyboard
					tabIndex={0}
					onScroll={handleScroll}
					onFocus={(event) => {
						if (!showCopy || event.target !== event.currentTarget || active != null) return
						const top = event.currentTarget.getBoundingClientRect().top
						for (const row of rows()) {
							if (row.getBoundingClientRect().top < top - 1) continue
							setActive(positionOf(row))
							break
						}
					}}
					onBlur={(event) => {
						if (!event.currentTarget.contains(event.relatedTarget) && !refocus.current) setActive(null)
					}}
					onPointerOver={(event) => {
						if (!showCopy) return
						const position = positionOf(event.target)
						if (position == null || position === active) return
						if (lineCopy.current === document.activeElement) {
							// Held by the keyboard, it stays. Left focused by a click, it follows the pointer.
							if (lineCopy.current?.matches(":focus-visible")) return
							region.current?.focus({ preventScroll: true })
						}
						setActive(position)
					}}
					onPointerLeave={(event) => {
						if (event.pointerType !== "touch" && lineCopy.current !== document.activeElement) setActive(null)
					}}
					className="min-h-0 flex-1 scrollbar-quiet overflow-auto overscroll-contain motion-interactive [overflow-anchor:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
				>
					<div ref={setContent} style={layout} className={cn("py-2 text-mono-caption text-foreground", !wrap && "w-max min-w-full")}>
						{total === 0 ? <p dir="auto" className="px-3 py-2 font-sans text-body-sm text-muted-foreground">{filtering ? noMatchesLabel(query.trim()) : emptyLabel}</p> : null}
						{from > 0 ? <div aria-hidden="true" style={{ height: heightOf(0, from) }} /> : null}
						{Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i).map((block) => (
							<div key={block} data-block={block}>
								{Array.from({ length: blockSize(block) }, (_, i) => {
									const position = block * BLOCK + i
									const index = indexAt(position)
									const line = lines[index]
									const key = keys[index]
									return (
										<Line
											key={key}
											id={key}
											position={position}
											number={numberOf(line, index)}
											text={line.text}
											level={line.level ?? "info"}
											time={line.time}
											tag={line.tag}
											word={wordFor(line.level)}
											hasNumber={lineNumbers}
											hasTime={columns.time > 0}
											hasLevel={columns.level > 0}
											hasTag={columns.tag > 0}
											wrap={wrap}
											current={index === currentIndex}
											copy={
												showCopy && position === active ? (
													<CopyLine ref={lineCopy} text={line.text} label={copyLineLabel(numberOf(line, index))} copiedLabel={copiedLabel} onKeyDown={moveCopy} />
												) : undefined
											}
										/>
									)
								})}
							</div>
						))}
						{to < blocks ? <div aria-hidden="true" style={{ height: heightOf(to, blocks) }} /> : null}
					</div>
				</div>
				{follow && !following && total > 0 ? (
					<div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
						<Button
							variant="floating"
							size="sm"
							className="pointer-events-auto animate-fade-up"
							onClick={() => {
								setPaused(false)
								// The button goes away with the press; the region keeps the keyboard.
								region.current?.focus({ preventScroll: true })
							}}
						>
							<Icon name="arrow-down" />
							{jumpToLatestLabel}
						</Button>
					</div>
				) : null}
			</div>
		</div>
	)
}
LogViewer.displayName = "LogViewer"

interface LineProps {
	id: string
	position: number
	number: number
	text: string
	level: LogLevel
	time?: string
	tag?: string
	word?: string
	hasNumber: boolean
	hasTime: boolean
	hasLevel: boolean
	hasTag: boolean
	wrap: boolean
	current: boolean
	copy?: ReactNode
}

const Line = memo(function Line({ id, position, number, text, level, time, tag, word, hasNumber, hasTime, hasLevel, hasTag, wrap, current, copy }: LineProps) {
	const ink = level === "error" ? "text-destructive" : level === "warning" ? "text-tone-warning" : undefined
	const stacked = Boolean(time || word || tag)
	return (
		<div data-line={id} data-position={position} data-level={level} className={logLineVariants({ level, stacked, current })}>
			{hasNumber ? (
				<span aria-hidden="true" className="select-none text-end text-muted-foreground">
					{number}
				</span>
			) : null}
			{/* Narrow: one row of its own above the message. Wide: these are the columns. */}
			<span className={cn("flex min-w-0 gap-x-3 whitespace-nowrap @md:contents", !stacked && "hidden")}>
				{hasTime ? <span className="text-muted-foreground empty:hidden @md:text-end @md:empty:block">{time}</span> : null}
				{hasLevel ? <span className={cn("empty:hidden @md:empty:block", ink)}>{word}</span> : null}
				{hasTag ? (
					<span data-log-text className={cn("empty:hidden @md:empty:block", ink ?? "text-muted-foreground")}>
						{tag}
					</span>
				) : null}
			</span>
			<span
				data-log-text
				className={cn(
					"min-w-0",
					stacked && "row-start-2 @md:col-start-auto @md:row-start-auto",
					stacked && hasNumber && "col-start-2",
					wrap ? "whitespace-pre-wrap wrap-anywhere" : "whitespace-pre",
					ink,
				)}
			>
				{text}
			</span>
			{copy}
		</div>
	)
})

/*
 * Laid over the end of the line, so it takes no column and no message is
 * shorter for it. `sticky` keeps it at the frame's edge when an unwrapped line
 * runs past it.
 */
function CopyLine({
	text,
	label,
	copiedLabel,
	ref,
	onKeyDown,
}: { text: string; label: string; copiedLabel: string } & Pick<ComponentPropsWithRef<"button">, "ref" | "onKeyDown">) {
	const { copy, copied } = useCopy(text)
	return (
		<span className="pointer-events-none absolute inset-0 flex">
			<span className="pointer-events-auto sticky end-1.5 ms-auto flex h-[calc(1lh+var(--spacing))] items-center">
				<Button ref={ref} variant="floating" size="icon-xs" aria-label={label} onClick={copy} onKeyDown={onKeyDown}>
					<CopyGlyph copied={copied} />
				</Button>
				<CopiedStatus copied={copied} label={copiedLabel} />
			</span>
		</span>
	)
}
