"use client"

import { NumberField as Base } from "@base-ui/react/number-field"
import type { ComponentProps, MouseEvent, ReactNode } from "react"
import { Icon } from "../../icon"
import { cn } from "../../lib/cn"
import { useDensity, useTypeTier } from "../../lib/density"
import { FIELD_PX, FIELD_SHELL, FIELD_SHELL_XS, MOBILE_FIELD_TIER } from "../../lib/field-shell"
import { Button } from "../button/button"

export type NumberFieldProps = Omit<
	ComponentProps<typeof Base.Root>,
	"className" | "render"
> & {
	className?: string
	/**
	 * `default` is the form field. `display` is the one figure a screen asks for
	 * (the amount on a send-money screen): the value in display type over a
	 * hairline, no box and no steppers, its width following the digits.
	 * @default "default"
	 */
	variant?: "default" | "display"
	/** `display` only: before the value, a step smaller. A currency symbol, or a currency picker. */
	leading?: ReactNode
	/** `display` only: after the value, a step smaller. A unit or a currency code. */
	trailing?: ReactNode
	/**
	 * `display` only: where `leading` and `trailing` sit. `baseline` stands them on
	 * the value's baseline; `raised` lines their tops up with the top of the digits.
	 * @default "baseline"
	 */
	affixAlign?: "baseline" | "raised"
	/** `display` only: the value at the start of the field, or centred in it. @default "start" */
	align?: "start" | "center"
	/** Shown while the field is empty. @default "0" when `variant="display"` */
	placeholder?: string
	/**
	 * Show the decrement/increment buttons. @default true
	 *
	 * Turn them off in a dense property grid: each stepper is an icon-sm Button
	 * (32px at comfortable density), so with both showing the control can't go
	 * below ~110px — far too wide for a
	 * workspace-register field, where the whole numeric cell is ~44px. Without
	 * this the only option was to hand-roll a replacement field, which is exactly
	 * what happened before it existed.
	 */
	steppers?: boolean
	/**
	 * The field ladder, shared with Input, SelectTrigger, ComboboxInput,
	 * SearchInput and DatePicker. `md` is the form field; `sm` the toolbar field
	 * one rung down (`--control-sm`); `xs` the inset tool-panel field (the
	 * `panel-field` fill, no outline). The steppers step down with the field so
	 * they keep the same even inset at every rung. With `variant="display"` the
	 * rung picks the type instead, smaller on a phone: `md` 60px (48), `sm` 48px
	 * (40), `xs` 40px. @default "md"
	 */
	size?: NumberFieldSize
	/** Accessible name of the decrement stepper. @default "Decrease" */
	decrementLabel?: string
	/** Accessible name of the increment stepper. @default "Increase" */
	incrementLabel?: string
}

export type NumberFieldSize = "md" | "sm" | "xs"

/*
 * Per rung: the group's height (and, at xs, the inset panel surface), the
 * stepper Button size, the stepper's inset — half of what the shell's inner
 * height leaves around it, so it sits with even space on every side — and the
 * input's text column, on the same padding as Input at that rung so a stack of
 * mixed fields shares one edge. Literal strings for Tailwind's source scan.
 */
const SIZES = {
	md: {
		group: "h-(--control-md)",
		step: "icon-sm",
		stepClass: "mx-[calc((var(--control-md)-var(--control-sm)-2px)/2)]",
		text: cn("px-(--field-px)", FIELD_PX.md),
	},
	sm: {
		group: "h-(--control-sm)",
		step: "icon-xs",
		stepClass: "mx-[calc((var(--control-sm)-var(--control-xs)-2px)/2)]",
		text: cn("px-(--field-px)", FIELD_PX.sm),
	},
	xs: {
		group: cn("h-(--control-xs)", FIELD_SHELL_XS),
		step: "icon-xs",
		stepClass: "mx-0.5 size-[calc(var(--control-xs)-var(--spacing)*1.5)] [--button-icon:0.75rem]",
		text: "px-1.5",
	},
} as const satisfies Record<NumberFieldSize, { group: string; step: "icon-sm" | "icon-xs"; stepClass: string; text: string }>

/*
 * The display treatment's type, per rung: the value, and the step below it for
 * what sits beside the value. Every tier clears the 16px iOS floor by itself, so
 * no MOBILE_FIELD_TIER here; the phone arm steps DOWN so an amount still fits.
 */
const DISPLAY_SIZES = {
	md: { value: "text-display-xl max-sm:text-display-lg", affix: "text-num-xl" },
	sm: { value: "text-display-lg max-sm:text-num-2xl", affix: "text-num-xl max-sm:text-num-lg" },
	xs: { value: "text-num-2xl", affix: "text-num-lg" },
} as const satisfies Record<NumberFieldSize, { value: string; affix: string }>

/** A press anywhere on the display field starts typing, except on a control beside the value. */
function focusValue(event: MouseEvent<HTMLElement>) {
	const target = event.target as HTMLElement
	// A picker in `leading` bubbles its portaled popup's presses through React.
	if (!event.currentTarget.contains(target) || target.closest("button,a,input,select,textarea,label,[tabindex]")) return
	const input = event.currentTarget.querySelector("input")
	if (!input || input.disabled) return
	event.preventDefault()
	input.focus()
}

/**
 * NumberField — a numeric input with decrement / increment steppers over Base UI's
 * NumberField (keyboard arrows, scroll, scrub, min/max clamping, locale `format`,
 * and form integration all come from Base UI). Styled to match the Input. Drops
 * straight into a `Field` (the label's `htmlFor` ↔ the input `id`; the field's
 * `aria-describedby`/`aria-invalid` reach the input).
 *
 *   <NumberField defaultValue={1} min={0} max={99} />
 *   <Field label="Quantity"><NumberField min={1} /></Field>
 *   <Field label="Amount in US dollars"><NumberField variant="display" leading="$" min={0} /></Field>
 */
export function NumberField({
	className,
	steppers = true,
	size = "md",
	variant = "default",
	leading,
	trailing,
	affixAlign = "baseline",
	align = "start",
	placeholder = variant === "display" ? "0" : undefined,
	inputMode,
	decrementLabel = "Decrease",
	incrementLabel = "Increase",
	"aria-describedby": ariaDescribedby,
	"aria-invalid": ariaInvalid,
	"aria-label": ariaLabel,
	...root
}: NumberFieldProps) {
	// The steppers ARE Sable's icon Button — Base UI's `render` prop composes
	// its press/hold-to-repeat behaviour onto it — so hit size, focus ring, press
	// and hover wash follow every other icon button instead of a hand-styled
	// copy. Inset by the same step on every side — half of what the shell's
	// inner height leaves around the button (3px at comfortable: 40 − 2px of
	// border − 32), at every density — and `shrink-0`: as a flex child it used to be squeezed to
	// 21px wide, turning the round hover into a capsule and halving the target.
	const rung = SIZES[size]
	const step = (
		<Button
			variant="ghost"
			size={rung.step}
			className={cn(rung.stepClass, "shrink-0 self-center text-muted-foreground")}
		/>
	)
	const tier = useTypeTier()
	const density = useDensity()
	if (variant === "display") {
		const type = DISPLAY_SIZES[size]
		// Base UI asks for digits only until it knows better, and only on iOS. An
		// amount needs the decimal key unless its format has no decimals; a field
		// that can go negative keeps Base UI's choice (the iOS pad has no minus).
		const keypad = inputMode ?? (root.min != null && root.min >= 0 ? (root.format?.maximumFractionDigits === 0 ? "numeric" : "decimal") : undefined)
		const affix = (slot: string, content: ReactNode) =>
			content != null ? (
				<span
					data-slot={slot}
					className={cn("shrink-0 whitespace-nowrap text-muted-foreground", affixAlign === "raised" && cn(type.value, "relative -top-[1cap]"))}
				>
					{/* Up by the value's cap height, down by its own: the tops meet in any typeface. */}
					<span className={cn("inline-block", type.affix, affixAlign === "raised" && "relative top-[1cap]")}>{content}</span>
				</span>
			) : null
		return (
			<Base.Root {...root}>
				<Base.Group
					data-slot="number-field-display"
					onMouseDown={focusValue}
					className={cn(
						"flex w-full cursor-text items-baseline gap-1.5 border-b border-border-strong pb-2 text-foreground motion-interactive",
						align === "center" && "justify-center",
						// No box, so no ring round one: focus doubles the hairline in the ring
						// colour. Forced colors drop shadows, so there it is an outline.
						"focus-within:border-ring focus-within:shadow-[0_1px_0_0_var(--ring)] forced-colors:focus-within:outline-2 forced-colors:focus-within:outline-offset-2",
						"has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
						"has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:text-destructive has-[input[aria-invalid=true]]:focus-within:shadow-[0_1px_0_0_var(--destructive)]",
						className,
					)}
				>
					{affix("number-field-leading", leading)}
					<Base.Input
						aria-describedby={ariaDescribedby}
						aria-invalid={ariaInvalid}
						aria-label={ariaLabel}
						placeholder={placeholder}
						{...(keypad ? { inputMode: keypad } : null)}
						className="col-start-1 row-start-1 w-full min-w-0 bg-transparent tabular-nums lining-nums caret-primary-mark outline-none placeholder:text-muted-foreground"
						render={(props: ComponentProps<"input">) => (
							// An input has no intrinsic width, so an unseen copy of the text gives
							// it one, and what follows the value stays beside it. The copy's spare
							// inline end is room for the caret.
							<span className={cn("inline-grid min-w-0 max-w-full", type.value)}>
								<span aria-hidden="true" className="invisible col-start-1 row-start-1 overflow-hidden whitespace-pre pe-1 tabular-nums lining-nums">
									{String(props.value || placeholder || "0")}
								</span>
								<input {...props} size={1} />
							</span>
						)}
					/>
					{affix("number-field-trailing", trailing)}
				</Base.Group>
			</Base.Root>
		)
	}
	return (
		<Base.Root {...root}>
			<Base.Group
				className={cn(
					"inline-flex w-full items-stretch overflow-hidden text-foreground",
					// The shell Input wears — lib/field-shell. Its focus ring keys on
					// focus-visible; the shell here is a group, so ring on focus-within.
					FIELD_SHELL,
					rung.group,
					"focus-within:ring-2 focus-within:ring-ring",
					"has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
					// FIELD_INVALID, lifted to the group: `aria-invalid` lands on the
					// inner <input> (a Field sets it there), and a group role cannot
					// carry it, so the shell reads it with `has-`. Literal for the
					// Tailwind scan; keep in step with lib/field-shell.
					"has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-destructive/30",
					tier.body,
					density === "comfortable" && MOBILE_FIELD_TIER,
					className,
				)}
			>
				{steppers ? (
					<Base.Decrement aria-label={decrementLabel} render={step}>
						<Icon name="minus" />
					</Base.Decrement>
				) : null}
				<Base.Input
					aria-describedby={ariaDescribedby}
					aria-invalid={ariaInvalid}
					aria-label={ariaLabel}
					placeholder={placeholder}
					{...(inputMode ? { inputMode } : null)}
					className={cn(
						"sable-field-text w-full min-w-0 bg-transparent tabular-nums outline-none",
						// Centred between two steppers; left-aligned without them, on
						// Input's px-3 text column so a stack of fields shares one edge.
						steppers ? "px-2 text-center" : cn(rung.text, "text-left"),
					)}
				/>
				{steppers ? (
					<Base.Increment aria-label={incrementLabel} render={step}>
						<Icon name="plus" />
					</Base.Increment>
				) : null}
			</Base.Group>
		</Base.Root>
	)
}
NumberField.displayName = "NumberField"
