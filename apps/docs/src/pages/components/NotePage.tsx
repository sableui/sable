import { Button, Note, noteMeta } from "@sableui/react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function NotePage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Note" lede={ledeFor(noteMeta)} />

			<ComponentPlayground meta={noteMeta} />

			<Section
				title="Tones"
				description="Each tone pairs its color with a matching icon, so color is never the only signal."
			>
				<Example className="flex-col items-stretch">
					<Note tone="info">
						Reports refresh every hour from your connected sources.
					</Note>
					<Note tone="warning">
						Your credit balance is low. Top up before exporting.
					</Note>
					<Note tone="success">Payment confirmed and the receipt is in your inbox.</Note>
					<Note tone="destructive">
						The payment was declined and was not submitted again.
					</Note>
					<Note tone="neutral">
						Drafts are saved locally until you publish them.
					</Note>
				</Example>
			</Section>

			<Section title="With a title" description="A short title above the message.">
				<Example className="flex-col items-stretch">
					<Note tone="warning" title="Low balance">
						Add credits to cover the export, or switch to a paid plan.
					</Note>
					<Note tone="success" title="Published">
						Your report is live and viewable by anyone with the link.
					</Note>
				</Example>
			</Section>

			<Section
				title="With an action"
				description="One quiet remedy, when the reader can fix the problem."
			>
				<Example
					className="flex-col items-stretch"
					code='<Note tone="warning" action={{ label: "Unload chat model", onClick: unloadChatModel }}>The chat model is using most of the memory. Generating now may be slow or fail.</Note>'
				>
					<Note
						tone="warning"
						action={{ label: "Unload chat model", onClick: () => {} }}
					>
						The chat model is using most of the memory. Generating now may be slow or fail.
					</Note>
					<Note
						tone="info"
						title="Small exports are free"
						action={{ label: "See export limits", href: "/note" }}
					>
						Reports under 100 rows don't use credits.
					</Note>
					<Note
						tone="destructive"
						action={{ label: "Retry upload", onClick: () => {} }}
					>
						Three files failed to upload.
					</Note>
				</Example>
			</Section>

			<Section
				title="With buttons"
				description="When the remedy is the next thing to do, use a real Button, with at most one quieter button beside it."
			>
				<Example
					className="flex-col items-stretch"
					code={`<Note
	tone="destructive"
	title="Figma was declined for $135.00 on Dec 21"
	actions={
		<>
			<Button size="sm" onClick={raiseLimit}>Raise limit to $675</Button>
			<Button size="sm" variant="outline" onClick={pauseCard}>Pause the card</Button>
		</>
	}
>
	Three new seats took this card past its $600 monthly limit. Figma will try again on Dec 24.
</Note>`}
				>
					<Note
						tone="destructive"
						title="Figma was declined for $135.00 on Dec 21"
						actions={
							<>
								<Button size="sm">Raise limit to $675</Button>
								<Button size="sm" variant="outline">Pause the card</Button>
							</>
						}
					>
						Three new seats took this card past its $600 monthly limit. Figma will try again on Dec 24.
					</Note>
				</Example>
			</Section>

			<MetaFooter meta={noteMeta} />
		</>
	)
}
