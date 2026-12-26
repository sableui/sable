import { type ThemeMode, ThemeSwitcher, themeSwitcherMeta } from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function ThemeSwitcherPage() {
	const [theme, setTheme] = useState<ThemeMode>("system")

	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Theme Switcher"
				lede={ledeFor(themeSwitcherMeta)}
			/>

			<Section title="Basic" description="Light, dark, or follow the system.">
				<Example>
					<ThemeSwitcher value={theme} onValueChange={setTheme} />
				</Example>
			</Section>

			<Section
				title="Subtle motion"
				description="The pill lands in place instead of gliding, for a header that already has a lot moving."
			>
				<Example>
					<ThemeSwitcher value={theme} onValueChange={setTheme} motion="subtle" />
				</Example>
			</Section>

			<MetaFooter meta={themeSwitcherMeta} />
		</>
	)
}
