"use client"

import { type ComponentPropsWithRef, type ReactNode, useId } from "react"
import { cn } from "../../lib/cn"
import { comparisonTableVariants } from "./comparison-table.variants"

/** One measure of the two subjects. */
export interface ComparisonRow {
	/** What is measured: "Range", "Weight". It names the row. */
	label: ReactNode
	/** The two values, in the order of `subjects`. Two numbers can be ranked and drawn as bars; anything else is shown as it is. */
	values: readonly [ReactNode, ReactNode]
	/** Which number wins. Left out, neither side does: some measures have no better. Nor does either when the difference reads as zero in `format`. */
	better?: "higher" | "lower"
	/** How a number and the difference read: `(n) => `${n} km``. @default the number in the reader's locale */
	format?: (value: number) => string
	/** The number a full bar stands for, for a rating out of 10. @default the larger of the two values */
	max?: number
	/** Stable identity when rows are added or reordered. */
	key?: string
}

export interface ComparisonTableProps extends Omit<ComponentPropsWithRef<"table">, "children"> {
	/** The two things compared: a name, or a picture and a name. */
	subjects: readonly [ReactNode, ReactNode]
	rows: readonly ComparisonRow[]
	/** Names the table for a screen reader. Shown above it with `showCaption`. */
	caption: ReactNode
	/** Show the caption above the table, not only to a screen reader. @default false */
	showCaption?: boolean
	/** Draw each pair of numbers as bars growing outward from the middle, on one scale per row. @default false */
	bars?: boolean
	/** Row height and type. @default "md" */
	size?: "sm" | "md"
	/** The middle column's heading, for a screen reader. @default "Measure" */
	measureLabel?: string
	/** What a screen reader hears before the winner's difference. @default "better by" */
	betterLabel?: string
}

const isNumber = (value: ReactNode): value is number => typeof value === "number" && Number.isFinite(value)

/** 2.4 - 2.1 is 0.2999…: a difference has no more decimals than the values it is between. */
function difference(a: number, b: number) {
	// A small number prints as "1.5e-7": its exponent holds decimals too.
	const decimals = (n: number) => {
		const [digits, exponent = "0"] = String(n).split("e")
		return Math.max(0, (digits.split(".")[1] ?? "").length - Number(exponent))
	}
	return Number(Math.abs(a - b).toFixed(Math.min(100, Math.max(decimals(a), decimals(b)))))
}

/**
 * Two subjects side by side: the measures down the middle, a value on each
 * side, and the difference on the side that wins.
 *
 *   <ComparisonTable
 *     caption="Fjell compared with Havn"
 *     subjects={["Fjell", "Havn"]}
 *     rows={[{ label: "Range", values: [410, 365], better: "higher", format: (n) => `${n} km` }]}
 *   />
 */
export function ComparisonTable({
	subjects,
	rows,
	caption,
	showCaption = false,
	bars = false,
	size = "md",
	measureLabel = "Measure",
	betterLabel = "better by",
	className,
	...props
}: ComparisonTableProps) {
	const id = useId()
	return (
		<table className={cn(comparisonTableVariants({ size }), className)} {...props}>
			<caption className={showCaption ? "pb-3 text-start text-title-lg" : "sr-only"}>{caption}</caption>
			<colgroup>
				<col className="w-[37%]" />
				<col className="w-[26%]" />
				<col className="w-[37%]" />
			</colgroup>
			<thead>
				<tr className="align-bottom">
					<th id={`${id}-0`} scope="col" className="pb-3 text-end text-title-lg break-words">{subjects[0]}</th>
					<th id={`${id}-m`} scope="col"><span className="sr-only">{measureLabel}</span></th>
					<th id={`${id}-1`} scope="col" className="pb-3 text-start text-title-lg break-words">{subjects[1]}</th>
				</tr>
			</thead>
			<tbody>
				{rows.map((row, index) => {
					const [a, b] = row.values
					const numbers = isNumber(a) && isNumber(b) ? ([a, b] as const) : null
					const format = row.format ?? ((n: number) => n.toLocaleString())
					const read = (value: ReactNode) => (isNumber(value) ? format(value) : value)
					const margin = numbers ? format(difference(numbers[0], numbers[1])) : null
					// A difference that reads as zero is a tie: "better by +0" names a winner by nothing.
					const winner = !numbers || !row.better || margin === format(0) ? null : (numbers[0] > numbers[1]) === (row.better === "higher") ? 0 : 1
					const scale = numbers ? Math.max(row.max ?? 0, Math.abs(numbers[0]), Math.abs(numbers[1])) : 0
					const cell = (side: 0 | 1) => (
						// The measure stands after the first value in the row, and a row
						// header only covers what follows it: so each cell names its headers.
						<td
							headers={`${id}-${side} ${id}-r${index}`}
							data-winner={winner === side ? "" : undefined}
							className="py-(--comparison-py)"
						>
							<div className={cn("flex flex-wrap items-baseline gap-x-2", side === 0 && "flex-row-reverse")}>
								<span className={cn("min-w-0 break-words tabular-nums lining-nums", side === 0 ? "text-end" : "text-start", winner === side ? "font-medium" : winner !== null && "text-muted-foreground")}>
									{read(row.values[side])}
								</span>
								{numbers && winner === side ? (
									<span className="text-num-sm text-primary">
										<span className="sr-only">, {betterLabel} </span>
										{/* The sign is the value's own direction: the lighter one is −1.5 kg, not +1.5. */}
										<span aria-hidden="true">{row.better === "higher" ? "+" : "−"}</span>
										{margin}
									</span>
								) : null}
							</div>
							{bars && numbers && scale > 0 ? (
								<div aria-hidden="true" className={cn("mt-1.5 flex h-1.5", side === 0 && "justify-end")}>
									<div
										data-slot="comparison-bar"
										className={cn("rounded-full", winner === side ? "bg-primary-mark" : "bg-muted-foreground/50")}
										style={{ width: `${(Math.abs(numbers[side]) / scale) * 100}%` }}
									/>
								</div>
							) : null}
						</td>
					)
					return (
						<tr key={row.key ?? index} className="border-t border-border align-baseline">
							{cell(0)}
							<th id={`${id}-r${index}`} scope="row" className="px-3 py-(--comparison-py) text-center text-body-sm font-normal break-words text-muted-foreground">
								{row.label}
							</th>
							{cell(1)}
						</tr>
					)
				})}
			</tbody>
		</table>
	)
}
ComparisonTable.displayName = "ComparisonTable"
