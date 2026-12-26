import {
	Select,
	SelectContent,
	SelectGroup,
	SelectGroupLabel,
	SelectItem,
	selectMeta,
	SelectTrigger,
	Stack,
} from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function SelectPage() {
	const [font, setFont] = useState<string | null>(null)
	const [weight, setWeight] = useState<string | null>("regular")

	return (
		<>
			<PageHeader eyebrow="Components" title="Select" lede={ledeFor(selectMeta)} />

			<Section
				title="Basic"
				description="The trigger shows the chosen option. Typing jumps to a match."
			>
				<Example>
					<div className="w-60">
						<Select value={font} onValueChange={setFont}>
							<SelectTrigger placeholder="Choose a font" aria-label="Font" />
							<SelectContent>
								<SelectItem value="sans">Sans-serif</SelectItem>
								<SelectItem value="serif">Serif</SelectItem>
								<SelectItem value="mono">Monospace</SelectItem>
								<SelectItem value="cursive">Cursive</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</Example>
			</Section>

			<Section
				title="Grouped"
				description="Labels split a long list. A check marks the current choice."
			>
				<Example>
					<div className="w-60">
						<Select value={weight} onValueChange={setWeight}>
							<SelectTrigger placeholder="Choose a weight" aria-label="Weight" />
							<SelectContent>
								<SelectGroup>
									<SelectGroupLabel>Text</SelectGroupLabel>
									<SelectItem value="regular">Regular</SelectItem>
									<SelectItem value="medium">Medium</SelectItem>
								</SelectGroup>
								<SelectGroup>
									<SelectGroupLabel>Display</SelectGroupLabel>
									<SelectItem value="semibold">Semibold</SelectItem>
									<SelectItem value="bold">Bold</SelectItem>
								</SelectGroup>
							</SelectContent>
						</Select>
					</div>
				</Example>
			</Section>

			<Section
				title="Sizes"
				description="Medium for a form, small for a toolbar, extra small for a tool panel."
			>
				<Example
					code={`<SelectTrigger size="md" placeholder="Blend mode" />
<SelectTrigger size="sm" placeholder="Blend mode" />
<SelectTrigger size="xs" placeholder="Blend mode" />`}
				>
					<Stack gap={1} className="w-60">
						{(["md", "sm", "xs"] as const).map((size) => (
							<Select key={size}>
								<SelectTrigger size={size} placeholder="Blend mode" aria-label={`Blend mode, ${size}`} />
								<SelectContent>
									<SelectItem value="normal">Normal</SelectItem>
									<SelectItem value="multiply">Multiply</SelectItem>
									<SelectItem value="screen">Screen</SelectItem>
								</SelectContent>
							</Select>
						))}
					</Stack>
				</Example>
			</Section>

			<Section title="Disabled" description="The whole select, or single options.">
				<Example>
					<div className="flex w-full flex-wrap items-start justify-center gap-4">
						<div className="w-60">
							<Select disabled defaultValue="us">
								<SelectTrigger aria-label="Region, locked" />
								<SelectContent>
									<SelectItem value="us">US East</SelectItem>
									<SelectItem value="eu">EU West</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div className="w-60">
							<Select>
								<SelectTrigger placeholder="Choose a region" aria-label="Region" />
									<SelectContent>
										<SelectItem value="us">US East</SelectItem>
										<SelectItem value="eu">EU West</SelectItem>
										<SelectItem value="ap" disabled>
											Asia Pacific
										</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={selectMeta} />
		</>
	)
}
