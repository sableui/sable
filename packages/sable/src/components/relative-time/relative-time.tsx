import { format as formatDate, formatDistance, type Locale } from "date-fns"
import type { ComponentPropsWithRef } from "react"
import { cn } from "../../lib/cn"
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../tooltip"

export interface RelativeTimeProps
	extends Omit<ComponentPropsWithRef<"time">, "dateTime" | "children"> {
	/** The instant to render. Accepts a Date, an ISO/parseable string, or an epoch number (ms). */
	date: Date | string | number | null | undefined
	/**
	 * The instant "ago" is measured from. Pass the same value on the server and
	 * the client (a request timestamp, a value from your loader) and both render
	 * the same words, so the page hydrates without a mismatch; leave it out to
	 * measure from the reader's clock.
	 * @default Date.now()
	 */
	now?: Date | number
	/**
	 * A date-fns locale for the words and the absolute time
	 * (`import { fr } from "date-fns/locale"`).
	 * @default English (en-US)
	 */
	locale?: Locale
	/**
	 * `long` is a sentence ("about 20 hours ago"). `short` is for dense rows: a
	 * table column, a list row's trailing edge, a feed's meta line. It reads
	 * "now", "5m", "20h", "3d", "2w", "4mo", "2y" ("in 3d" ahead of now), and a
	 * screen reader still hears the long form.
	 * @default "long"
	 */
	format?: "long" | "short"
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
/** Largest first; each unit takes over once a whole one has passed. */
const SHORT_UNITS = [
	["year", 365 * DAY, "y"],
	["month", 30 * DAY, "mo"],
	["week", 7 * DAY, "w"],
	["day", DAY, "d"],
	["hour", HOUR, "h"],
	["minute", MINUTE, "m"],
] as const

/**
 * The short form. English writes its own suffixes, because Intl's narrow month
 * is "4m", the same as four minutes; another locale takes Intl's words, with
 * the longer month for the same reason. Whole units, rounded down.
 */
function formatShort(ms: number, locale?: Locale): string {
	const english = !locale || locale.code.startsWith("en")
	const size = Math.abs(ms)
	const match = SHORT_UNITS.find(([, length]) => size >= length)
	if (!match) {
		return english ? "now" : new Intl.RelativeTimeFormat(locale.code, { numeric: "auto" }).format(0, "second")
	}
	const [unit, length, suffix] = match
	const count = Math.floor(size / length)
	const ahead = ms > 0
	if (english) return `${ahead ? "in " : ""}${count}${suffix}`
	return ahead
		? new Intl.RelativeTimeFormat(locale.code, { style: "narrow" }).format(count, unit)
		: new Intl.NumberFormat(locale.code, {
				style: "unit",
				unit,
				unitDisplay: unit === "month" ? "short" : "narrow",
			}).format(count)
}

/** Coerce the loose `date` prop into a Date for date-fns. */
function toDate(date: Date | string | number): Date {
	return date instanceof Date ? date : new Date(date)
}

/**
 * RelativeTime — a human "3 minutes ago" timestamp that reveals the full
 * absolute time on hover/focus. The relative label comes from date-fns
 * `formatDistanceToNow(date, { addSuffix: true })`; the tooltip shows the
 * fully-resolved `format(date, "PPpp")` (e.g. "Apr 29, 2025, 4:05:12 PM").
 *
 *   <TooltipProvider>
 *     <RelativeTime date={post.createdAt} />
 *   </TooltipProvider>
 *
 * Renders a native `<time>` element with a machine-readable `dateTime` (ISO)
 * attribute. Wrap one or more in <TooltipProvider> so the shared open/close
 * delay applies. Extra span/time props (className, id, …) pass through to the
 * trigger element. It takes the type size of the text around it, and is
 * keyboard-focusable so the tooltip is reachable without a pointer.
 *
 * A date that does not parse renders its input as plain text, with no tooltip
 * and no `dateTime`: one malformed record shows what it holds instead of
 * throwing a RangeError that takes the whole list down. Measured from the
 * reader's clock the words cannot match the server's, so the `<time>` carries
 * `suppressHydrationWarning`; pass `now` to make both renders agree.
 */
export function RelativeTime({ date, now, locale, format = "long", className, ...props }: RelativeTimeProps) {
	// A record with no timestamp (an optional field, a null from the API) has
	// nothing to say: `new Date(null)` is the epoch, which read "57 years ago".
	if (date == null) return null
	const parsed = toDate(date)
	if (Number.isNaN(parsed.getTime())) {
		// A number or Date that is not a time (NaN from a failed sum) has no
		// input worth showing; only a string that did not parse is echoed.
		if (typeof date !== "string") return null
		return (
			<time className={className} {...props}>
				{String(date)}
			</time>
		)
	}
	const from = now ?? Date.now()
	const relative = formatDistance(parsed, from, { addSuffix: true, locale })
	const absolute = formatDate(parsed, "PPpp", { locale })

	return (
		<Tooltip>
			<TooltipTrigger
				render={
					// design-lint-disable-next-line static-interactive -- the only hover change is text-decoration, which motion-interactive does not list and CSS cannot tween: text-decoration-line is discrete, so the underline lands in one frame either way. Adding the recipe would declare a transition that animates nothing and imply the snap had been handled.
					<time
						dateTime={parsed.toISOString()}
						suppressHydrationWarning
						// A <time> is not focusable on its own, and the absolute time must
						// be reachable without a pointer: the tooltip opens on focus.
						tabIndex={0}
						className={cn(
							// No type size of its own: it inherits the line it sits in (a
							// feed meta row, a message header), so it never jumps a tier.
							format === "short" && "relative whitespace-nowrap tabular-nums",
							"rounded-xs underline-offset-2 decoration-dotted hover:underline focus-visible:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							className,
						)}
						{...props}
					/>
				}
			>
				{format === "short" ? (
					<>
						<span aria-hidden="true">{formatShort(parsed.getTime() - Number(from), locale)}</span>
						{/* "20h" is read out as "twenty h". */}
						<span className="sr-only">{relative}</span>
					</>
				) : (
					relative
				)}
			</TooltipTrigger>
			<TooltipContent>{absolute}</TooltipContent>
		</Tooltip>
	)
}
RelativeTime.displayName = "RelativeTime"
