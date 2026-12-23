import { cva } from "class-variance-authority"

/**
 * How a horizontal stepper narrower than 28rem draws itself: each step stacks,
 * the mark over a centred title.
 *
 * Beside its disc a title needs a wide column, so below 28rem the row used to
 * drop every title but the current one, including at the 416px a form region
 * gives it on a desktop, and on a phone the one title left ran under the next
 * disc. Under the disc a title has the whole column.
 *
 * The line between two marks leaves the row and runs from one mark's edge to
 * the next one's, a step's width and one gap away; `--step-mark` is the mark's
 * size (set on the step). Its vertical offset is the one it already has.
 */
export const STEPPER_STACKED = {
	item: "@max-md/stepper:relative @max-md/stepper:flex-1 @max-md/stepper:basis-0",
	body: "@max-md/stepper:w-full @max-md/stepper:flex-col @max-md/stepper:items-center @max-md/stepper:gap-2",
	text: "@max-md/stepper:min-h-0 @max-md/stepper:items-center @max-md/stepper:text-center @max-md/stepper:text-balance",
	connector:
		"@max-md/stepper:absolute @max-md/stepper:inset-s-[calc(50%+var(--step-mark)/2+--spacing(1.5))] @max-md/stepper:inset-e-[calc(-50%-0.75rem+var(--step-mark)/2+--spacing(1.5))] @max-md/stepper:min-w-0",
} as const

/**
 * Where the stacked titles stop fitting: a column needs about 4.5rem, one word
 * at the label size, so the width depends on how many steps share the row.
 * Below it only the current title stays on screen (`hide` takes the others),
 * on one line, wider than its own column if it must be: its neighbours are
 * empty there, and at either end it runs inward (`start`, `end`).
 *
 * Literal strings, so Tailwind's scan generates every class.
 */
const COLLAPSE = {
	3: { hide: "@max-[16rem]/stepper:sr-only", line: "@max-[16rem]/stepper:whitespace-nowrap", start: "@max-[16rem]/stepper:self-start", end: "@max-[16rem]/stepper:self-end" },
	4: { hide: "@max-[20rem]/stepper:sr-only", line: "@max-[20rem]/stepper:whitespace-nowrap", start: "@max-[20rem]/stepper:self-start", end: "@max-[20rem]/stepper:self-end" },
	5: { hide: "@max-[25rem]/stepper:sr-only", line: "@max-[25rem]/stepper:whitespace-nowrap", start: "@max-[25rem]/stepper:self-start", end: "@max-[25rem]/stepper:self-end" },
	6: { hide: "@max-md/stepper:sr-only", line: "@max-md/stepper:whitespace-nowrap", start: "@max-md/stepper:self-start", end: "@max-md/stepper:self-end" },
} as const

export function stepperCollapse(count: number) {
	return COLLAPSE[Math.min(Math.max(count, 3), 6) as keyof typeof COLLAPSE]
}

/**
 * The numbered disc. Status is the only axis: the disc carries the step's
 * state in fill and border, so it reads correctly even when the title is
 * truncated or the stepper is collapsed to discs only.
 *
 *   complete   filled primary — done, and the commonest state in a long flow
 *   current    primary outline — "you are here"
 *   upcoming   quiet outline — not yet reachable
 *   error      filled destructive — something on that step needs attention
 *
 * The hollow states fill with the surface they sit on (`--sable-surface-bg`,
 * which Card and the sable-surface utilities declare; the page background
 * otherwise), so the disc never shows a card-coloured hole on a page.
 */
export const stepperIndicatorVariants = cva(
	"relative z-10 flex size-(--control-xs) shrink-0 items-center justify-center rounded-full border text-label-sm motion-interactive",
	{
		variants: {
			status: {
				complete: "border-primary-mark bg-primary text-primary-foreground",
				current: "border-2 border-primary-mark bg-[var(--sable-surface-bg,var(--background))] text-primary-mark",
				upcoming: "border-border-strong bg-[var(--sable-surface-bg,var(--background))] text-muted-foreground",
				error: "border-destructive bg-destructive text-destructive-foreground",
			},
		},
		defaultVariants: {
			status: "upcoming",
		},
	},
)

/**
 * The dot — `indicator="dot"`, for a timeline (an order's delivery, a
 * document's history) where the position number adds nothing. Sized in `em` of
 * the title's type, so it tracks the title at every density instead of the
 * spacing scale, which density stretches separately. Same four states as the
 * disc: filled, ringed, quiet, destructive.
 */
export const stepperDotVariants = cva(
	"size-[0.75em] shrink-0 rounded-full motion-interactive",
	{
		variants: {
			status: {
				complete: "bg-primary-mark",
				current: "bg-[var(--sable-surface-bg,var(--background))] ring-[0.1875em] ring-primary-mark ring-inset",
				upcoming: "bg-border-strong",
				error: "bg-destructive-mark",
			},
		},
		defaultVariants: {
			status: "upcoming",
		},
	},
)

/**
 * The line from one dot to the next. The step carries its title's type, so
 * `lh` is one title line: the line runs from this dot's centre (half a line
 * down) to the next dot's centre (half a line into the next step), and sits
 * at half the dot's width.
 */
export const stepperDotConnectorVariants = cva("shrink-0 rounded-full motion-interactive", {
	variants: {
		orientation: {
			horizontal: "mt-[calc(0.5lh_-_1px)] h-0.5 min-w-4 flex-1",
			vertical:
				"absolute start-[0.375em] top-[0.5lh] -bottom-[0.5lh] w-0.5 -translate-x-1/2 rtl:translate-x-1/2",
		},
		filled: {
			true: "bg-primary-mark",
			false: "bg-border-strong",
		},
	},
	defaultVariants: {
		orientation: "horizontal",
		filled: false,
	},
})

/**
 * The line from one disc to the next, filled once the step it leaves is
 * complete. Horizontal it is a flex sibling after the step's text; vertical it
 * hangs absolutely under the disc, so an interactive step can wrap disc and
 * text in one button without the line becoming part of the hit area.
 */
export const stepperConnectorVariants = cva("shrink-0 rounded-full motion-interactive", {
	variants: {
		orientation: {
			horizontal: "mt-[calc(var(--control-xs)/2)] h-px min-w-4 flex-1",
			vertical:
				"absolute start-[calc(var(--control-xs)/2_-_0.5px)] top-[calc(var(--control-xs)_+_--spacing(1))] bottom-1 w-px",
		},
		filled: {
			true: "bg-primary-mark",
			false: "bg-border-strong",
		},
	},
	defaultVariants: {
		orientation: "horizontal",
		filled: false,
	},
})
