import { CodeBlock, Grid, Icon } from "@sableui/react"
import { brandIconNames, brandIconSet } from "@sableui/react/icons/brands"
import { reiconIconNames } from "@sableui/react/icons/reicon"
import { reiconSolidIconNames, reiconSolidIconSet } from "@sableui/react/icons/reicon-solid"
import type { ReactNode } from "react"
import { InlineCode, PageHeader, Section } from "../components/docs-ui"
import { Specimen } from "./foundation-specimen"

const SIZES = ["text-base", "text-lg", "text-2xl", "text-4xl"]

/** A catalog of icons: one column grid for every set, so they scan alike. */
function IconGrid({ names, render }: { names: readonly string[]; render: (name: string) => ReactNode }) {
	return (
		<Grid cols={{ base: 3, sm: 4, md: 6, lg: 8 }} gap={[4, 1]}>
			{names.map((name) => (
				<div key={name} className="flex min-w-0 flex-col items-center gap-2 text-center">
					<span className="text-2xl text-foreground">{render(name)}</span>
					<code className="max-w-full text-mono-sm wrap-break-word text-muted-foreground">{name}</code>
				</div>
			))}
		</Grid>
	)
}

export function IconsPage() {
	return (
		<>
			<PageHeader
				title="Icons"
				lede="Your app chooses one icon set, and every component follows it. Reicon ships with Sable, and you can extend or replace it."
			/>

			<Section title="Outline" description="Each icon is named for what it means.">
				<IconGrid names={reiconIconNames} render={(name) => <Icon name={name} title={name} />} />
			</Section>

			{/* The solid and brand sets are drawn through the set directly, so this
			    catalog does not depend on the docs app composing them into its provider. */}
			<Section
				title="Solid"
				description="Sable's components already fill the icons that need it, such as a pressed like. Add the solid set to fill any other."
			>
				<IconGrid
					names={reiconSolidIconNames}
					render={(name) => reiconSolidIconSet({ name, variant: "solid", title: name })}
				/>
				<CodeBlock
					className="mt-4"
					code={`import { composeIconSets, IconProvider } from "@sableui/react"
import { reiconIconSet } from "@sableui/react/icons/reicon"
import { reiconSolidIconSet } from "@sableui/react/icons/reicon-solid"

<IconProvider set={composeIconSets(reiconSolidIconSet, reiconIconSet)}>
  <App />
</IconProvider>

<Icon name="bell" variant="solid" />`}
				/>
			</Section>

			<Section
				title="Brand marks"
				description="Logos for social links, sign-in and integrations. They take the color of the text around them."
			>
				<IconGrid names={brandIconNames} render={(name) => brandIconSet({ name, variant: "brands", title: name })} />
				<p className="mt-4 text-body-md text-muted-foreground">
					LinkedIn, Slack, Microsoft and OpenAI marks are excluded pending artwork permission. The remaining marks
					retain Reicon's MIT notice. Follow each brand's usage guidelines.
				</p>
			</Section>

			<Section title="Sizing" description="Icons scale with the text around them.">
				<div className="flex flex-wrap items-end gap-8">
					{SIZES.map((size) => (
						<Specimen key={size} token={size}>
							<Icon name="bell" className={size} />
						</Specimen>
					))}
				</div>
			</Section>

			<Section
				title="Use another icon package"
				description="Map Sable's names to your package in an `IconSet`, then wrap your app once. Return `null` for a name you do not have, and pass on the size, color, animation and label props."
			>
				<CodeBlock
					code={`import { IconProvider, type IconSet } from "@sableui/react"
import { myIconSet } from "./icons"

<IconProvider set={myIconSet}>
  <App />
</IconProvider>`}
				/>
				<p className="text-body-md text-muted-foreground">
					A full replacement maps every name under <InlineCode>iconContract</InlineCode> in{" "}
					<InlineCode>registry.json</InlineCode>. To keep Reicon and add your own, use{" "}
					<InlineCode>composeIconSets(myIconSet, reiconIconSet)</InlineCode>.
				</p>
			</Section>
		</>
	)
}
