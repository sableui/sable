import { GuardrailSection } from "../components/GuardrailSection"
import { Code, Icon, Stack, useSableTheme } from "@sableui/react"
import { type RefObject, useLayoutEffect, useRef, useState } from "react"
import { PageHeader, Section } from "../components/docs-ui"
import { useCustomizer } from "../customizer/CustomizerProvider"
import { Specimen, TouchTarget } from "./foundation-specimen"

/** Tailwind spacing steps Sable leans on. Widths are drawn as `--spacing × n`, not as px. */
const SPACE = [1, 2, 3, 4, 6, 8, 12, 16, 24]

const CONTROLS = ["xs", "sm", "md", "cta", "lg"]

const ICONS = ["text-sm", "text-base", "text-xl", "text-2xl", "text-4xl"]

/**
 * A rendered size, read back from the element after layout. The figures on
 * this page used to be the default theme's px at a 16px root; the
 * spacing step derives from the type, and a preset or the customizer moves
 * both, so a printed "16px" would be wrong as soon as either did.
 */
function useRendered<T extends HTMLElement>(read: (el: T) => number): [RefObject<T | null>, string] {
	const ref = useRef<T>(null)
	const { css } = useCustomizer()
	const { themeId, mode } = useSableTheme()
	const [value, setValue] = useState<number | null>(null)
	useLayoutEffect(() => {
		const frame = requestAnimationFrame(() => {
			if (ref.current) setValue(Math.round(read(ref.current) * 10) / 10)
		})
		return () => cancelAnimationFrame(frame)
	}, [css, themeId, mode])
	return [ref, value == null ? "—" : `${value}px`]
}

function SpaceRow({ step }: { step: number }) {
	const [ref, px] = useRendered<HTMLDivElement>((el) => el.getBoundingClientRect().width)
	return (
		<div className="flex items-center gap-4">
			<span className="w-8 shrink-0 text-num-sm">{step}</span>
			<div ref={ref} className="h-4 rounded-xs bg-highlight" style={{ width: `calc(var(--spacing) * ${step})` }} />
			<span className="text-num-sm text-muted-foreground">{px}</span>
		</div>
	)
}

function ControlSample({ name }: { name: string }) {
	const [ref, px] = useRendered<HTMLDivElement>((el) => el.getBoundingClientRect().height)
	return (
		<Specimen name={name} note={<span className="tabular-nums">{px}</span>}>
			<div
				ref={ref}
				className="w-14 rounded-sm border border-border bg-card"
				style={{ height: `var(--control-${name})` }}
			/>
		</Specimen>
	)
}

function IconSample({ size }: { size: string }) {
	const [ref, px] = useRendered<HTMLSpanElement>((el) => Number.parseFloat(getComputedStyle(el).fontSize))
	return (
		<Specimen token={size} note={<span className="tabular-nums">{px}</span>}>
			<span ref={ref} className={size}>
				<Icon name="gear" />
			</span>
		</Specimen>
	)
}

export function DimensionsPage() {
	return (
		<>
			<PageHeader
				title="Spacing & sizing"
				lede="One scale, derived from the body text, sets every gap and padding. Controls follow a ladder of their own."
			/>

			<Section
				title="Spacing scale"
				description="Tailwind's steps, sized from the body text. The step is 4px at Sable's default type, and follows the type when you change it."
			>
				<Stack gap={2}>
					{SPACE.map((step) => (
						<SpaceRow key={step} step={step} />
					))}
				</Stack>
			</Section>

			<Section
				title="Control sizes"
				description="Buttons, inputs and selects default to `md`. A compact region moves every size down a step."
			>
				<div className="flex flex-wrap items-end gap-3">
					{CONTROLS.map((name) => (
						<ControlSample key={name} name={name} />
					))}
				</div>
			</Section>

			<Section
				title="Icon sizes"
				description="An icon takes the size and color of the text class you give it. The default is `text-xl`."
			>
				<div className="flex flex-wrap items-end gap-4 sm:gap-8">
					{ICONS.map((size) => (
						<IconSample key={size} size={size} />
					))}
				</div>
			</Section>

			<Section
				title="Touch targets"
				description="Every target is at least 24px. A control that stands alone reaches 44px on touch without moving the layout around it."
			>
				<div className="flex items-center gap-4">
					<TouchTarget />
					<p className="text-body-sm text-muted-foreground">
						A 32px button with <Code>hit-target</Code>. The ring marks its 44px target.
					</p>
				</div>
			</Section>
			<GuardrailSection page="dimensions" />
		</>
	)
}
