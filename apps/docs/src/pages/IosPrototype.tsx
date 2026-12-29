import { GuardrailSection } from "../components/GuardrailSection"
import { CodeBlock } from "@sableui/react"
import { PageHeader, Section } from "../components/docs-ui"
import { Prose, TEXT_LINK } from "../components/Markdown"
import { IosPhonePreview } from "../components/IosPhonePreview"

const NATIVE_CSS = `@import "tailwindcss";
@import "@sableui/react/styles.css";
@import "@sableui/react/themes.css"; /* or one preset: theme/<id>.css */
@import "@sableui/react/ios/styles.css";
@source "../node_modules/@sableui/react/dist";`

export function IosPrototypePage() {
	// The prototype takes this page's look: preset, Customize changes, mode, icons.
	return (
		<>
			<PageHeader
				title="iOS prototypes"
				lede="Clickable iPhone prototypes for demos and presentations, built from your Sable components and preset inside real iOS chrome."
			/>
			<div className="grid min-w-0 items-start gap-8 lg:grid-cols-2">
				<div className="min-w-0">
					<Section title="What you get">
						<Prose>{"Ask your agent to “build this as an iOS prototype.” Every screen is Sable: cards, lists, settings rows, switches, inputs, search, buttons and toasts, in your preset. The iOS adapter adds only the system chrome around them: status bar, navigation bar, tab bar and sheet presentation. It runs in the browser; it is not a native app."}</Prose>
						<Prose>{"Fieldnotes is an invented sample. It takes this site’s current look, so switch the preset or tune it in Customize and the phone follows. Open a note, switch tabs, search, or add a note."}</Prose>
					</Section>
					<Section title="One document, one preset">
						<Prose>{"The prototype is its own page, framed here in an iframe. It loads Sable’s styles, a preset and the iOS adapter together, so the chrome and your components follow the same colors, fonts and light or dark mode."}</Prose>
						<CodeBlock filename="native/styles.css" code={NATIVE_CSS} />
						<CodeBlock code="pnpm add konsta" />
						<Prose>{"The adapter draws the chrome with Konsta UI, an optional peer installed only for an iOS prototype. Apps never import it directly."}</Prose>
					</Section>
					<Section title="What the adapter replaces">
						<CodeBlock code={"sable target ios --component BottomNav --json\nsable target ios --component Switch --json\nsable target ios --component Button --json"} />
						<Prose>{"Only chrome: BottomNav becomes the iOS tab bar, AppHeader the navigation bar. Switch, Card and nearly everything else stay Sable. A Button is an adapter control only inside the navigation bar."}</Prose>
					</Section>
					<p className="mt-14 max-w-(--measure-prose) text-caption text-muted-foreground">
						Targets iOS 27 on a 6.3″ iPhone. The browser approximates the platform’s look and motion. Chrome by{" "}
						<a className={TEXT_LINK} href="https://konstaui.com/react">Konsta UI</a> (MIT).
					</p>
				</div>
				<IosPhonePreview
					src="/native.html"
					title="Fieldnotes iOS prototype"
					className="h-[min(56rem,max(28rem,calc(100dvh-var(--nav-height,56px)-6rem)))]"
				/>
			</div>
			<GuardrailSection page="ios-prototype" />
		</>
	)
}
