import {
	Button,
	DatePicker,
	type DateRange,
	datePickerMeta,
	Field,
	Form,
	PanelSection,
	PropertyRow,
} from "@sableui/react"
import { useState, useSyncExternalStore } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

/**
 * The reader's zone, named — "your local timezone" names nothing. Read on the
 * client only: the page is prerendered, and the build machine's zone is not the
 * reader's.
 */
const noopSubscribe = () => () => {}
function useTimeZone() {
	return useSyncExternalStore(
		noopSubscribe,
		() => Intl.DateTimeFormat().resolvedOptions().timeZone,
		() => "your local time zone",
	)
}

export function DatePickerPage() {
	const timeZone = useTimeZone()
	const [date, setDate] = useState<Date>()
	const [scheduled, setScheduled] = useState<Date>()
	const [when, setWhen] = useState<Date>()
	const [launch, setLaunch] = useState<Date>()
	const [due, setDue] = useState<Date | undefined>(() => new Date(2026, 9, 23))
	const [stay, setStay] = useState<DateRange>()
	const [opens, setOpens] = useState<Date>()
	const [submitted, setSubmitted] = useState<string>()

	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Date Picker"
				lede={ledeFor(datePickerMeta)}
			/>

			<Section
				title="Basic"
				description="Picking a day fills the button and closes the calendar."
			>
				<Example>
					<DatePicker value={date} onValueChange={setDate} />
				</Example>
			</Section>

			<Section
				title="Custom placeholder"
				description="The empty label can say what the date is for."
			>
				<Example>
					<DatePicker
						value={scheduled}
						onValueChange={setScheduled}
						placeholder="Schedule for…"
					/>
				</Example>
			</Section>

			<Section
				title="Date and time"
				description="With granularity set to minute, an hour and minute row joins the calendar. The popover stays open until you're done."
			>
				<Example>
					<DatePicker granularity="minute" value={when} onValueChange={setWhen} />
				</Example>
			</Section>

			<Section
				title="Scheduled launch"
				description="Past days are disabled, the first pick lands at noon, and minutes step by 15."
			>
				<Example>
					<DatePicker
						granularity="minute"
						value={launch}
						onValueChange={setLaunch}
						minDate={new Date()}
						defaultTime="12:00"
						minuteStep={15}
						placeholder="Schedule the launch"
					/>
				</Example>
			</Section>

			<Section
				title="Date range"
				description='Set mode="range" to hold both ends in one control. Pick them in either order.'
			>
				<Example>
					<DatePicker
						mode="range"
						value={stay}
						onValueChange={setStay}
						minDate={new Date()}
						placeholder="Check-in – check-out"
					/>
				</Example>
			</Section>

			<Section title="Time only" description='Set granularity="time" for the hour and minute row with no calendar.'>
				<Example>
					<DatePicker
						granularity="time"
						value={opens}
						onValueChange={setOpens}
						minuteStep={15}
						defaultTime="09:00"
						placeholder="Opening time"
					/>
				</Example>
			</Section>

			<Section
				title="In a form"
				description="Give the picker a name and it submits its value. A required picker blocks the submit while it is empty and takes focus."
			>
				<Example>
					<Form
						className="w-full max-w-sm"
						onSubmit={(event) => {
							event.preventDefault()
							const data = new FormData(event.currentTarget)
							setSubmitted(
								[...data.entries()].map(([key, value]) => `${key}=${String(value)}`).join(", "),
							)
						}}
					>
						<Field label="Stay" required>
							<DatePicker mode="range" name="stay" minDate={new Date()} />
						</Field>
						<Field label="Arrival time">
							<DatePicker name="arrival" granularity="time" minuteStep={30} defaultTime="15:00" />
						</Field>
						<Button type="submit" className="self-start">
							Book stay
						</Button>
						<p className="text-body-sm text-muted-foreground" aria-live="polite">
							{submitted ? `Submitted: ${submitted}` : null}
						</p>
					</Form>
				</Example>
			</Section>

			<Section title="In a toolbar" description='Use size="sm" to match the small selects and buttons in a filter row.'>
				<Example>
					<DatePicker size="sm" aria-label="From date" placeholder="From" />
				</Example>
			</Section>

			<Section title="With a label" description="Helper text names the time zone.">
				<Example>
					<Field
						className="w-full max-w-sm"
						label="Publish at"
						description={`Times are in ${timeZone}.`}
					>
						<DatePicker granularity="minute" defaultTime="09:00" />
					</Field>
				</Example>
			</Section>

			<Section
				title="In a tool panel"
				description='Use size="xs" for the inset fill of the fields beside it, and formatOptions to set how the date reads.'
			>
				<Example
					code={`<PanelSection title="Properties">
	<PropertyRow label="Due date">
		<DatePicker size="xs" aria-label="Due date" value={due} onValueChange={setDue} formatOptions={{ month: "short", day: "numeric" }} />
	</PropertyRow>
</PanelSection>`}
				>
					<div data-density="compact" className="sable-frame sable-frame-tool w-64 overflow-hidden bg-panel">
						<PanelSection title="Properties" className="border-t-0">
							<PropertyRow label="Due date">
								<DatePicker
									size="xs"
									aria-label="Due date"
									value={due}
									onValueChange={setDue}
									formatOptions={{ month: "short", day: "numeric" }}
									className="w-28"
								/>
							</PropertyRow>
						</PanelSection>
					</div>
				</Example>
			</Section>

			<Section
				title="Disabled"
				description="The field dims and the calendar won't open."
			>
				<Example>
					<DatePicker disabled placeholder="Unavailable" />
				</Example>
			</Section>

			<MetaFooter meta={datePickerMeta} />
		</>
	)
}
