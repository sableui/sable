"use client"

import { useId } from "react"
import { Card, CardContent } from "../components/card"
import { cn } from "../lib/cn"
import { Grid, Region, Stack } from "../layout"

// ---block-code---
const intro = {
	title: "A design system with the rules written down",
	lede: "The decisions a senior designer would make are encoded once, so every screen your team or your agent builds starts from them.",
}

const features = [
	{ title: "Behavior built in", body: "Focus management, keyboard navigation, and ARIA come from Base UI primitives under every control." },
	{ title: "Semantic tokens end to end", body: "Re-theme the whole product, light and dark, from one preset without touching a component." },
	{ title: "Whole pages to start from", body: "Landing, dashboard, settings, auth, and list-detail shells to copy and adapt." },
	{ title: "Documentation agents can read", body: "registry.json, llms.txt, and a CLI hand agents the exact props, examples, and rules." },
	{ title: "Lint for design rules", body: "sable-lint flags raw colors, hand-built controls, and motion that ignores reduced motion." },
	{ title: "Motion people can turn off", body: "Named recipes run on one scale variable, so reduced motion stops every transition at once." },
]

export interface FeatureGridBlockProps {
	className?: string
}

export function FeatureGridBlock({ className }: FeatureGridBlockProps) {
	const titleId = useId()
	return (
		<Region as="section" aria-labelledby={titleId} max="wide" className={cn("w-full py-16 sm:py-24", className)}>
			<Stack gap={10}>
				<Stack gap={3} className="max-w-2xl">
					<h2 id={titleId} className="text-balance text-heading-1 wrap-anywhere">
						{intro.title}
					</h2>
					<p className="text-body-lg text-muted-foreground wrap-anywhere">{intro.lede}</p>
				</Stack>
				<Grid cols={{ base: 1, sm: 2, lg: 3 }} gap={4}>
					{features.map((feature) => (
						<Card key={feature.title} render={<article />} className="h-full">
							<CardContent className="flex flex-col gap-2">
								<h3 className="text-title-lg wrap-anywhere">{feature.title}</h3>
								<p className="text-body-sm text-muted-foreground wrap-anywhere">{feature.body}</p>
							</CardContent>
						</Card>
					))}
				</Grid>
			</Stack>
		</Region>
	)
}
