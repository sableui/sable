"use client"

import { type ReactNode, useState } from "react"
import { Attachment } from "../components/attachment"
import { Button } from "../components/button"
import { Checkbox } from "../components/checkbox"
import { FileDropzone } from "../components/file-dropzone"
import { Field } from "../components/form"
import { Select, SelectContent, SelectItem, SelectTrigger } from "../components/select"
import { Stepper, StepperItem } from "../components/stepper"
import { Icon } from "../icon"
import { Region, Row, Stack } from "../layout"

// ---pattern-code---

const steps = ["File", "Columns", "Check"]

const fields = [
	{ value: "name", label: "Company name" },
	{ value: "site", label: "Website" },
	{ value: "owner", label: "Owner" },
	{ value: "city", label: "City" },
	{ value: "skip", label: "Do not import" },
]

// What the file holds: its header, one real value from it, and the field we guessed.
const columns = [
	{ header: "Account", sample: "Oru Kitchen", guess: "name" },
	{ header: "URL", sample: "orukitchen.example", guess: "site" },
	{ header: "Rep", sample: "Mara Lindqvist", guess: "owner" },
	{ header: "Town", sample: "Bristol", guess: "city" },
	{ header: "Legacy ID", sample: "00481", guess: "skip" },
]

const questions = [
	{ title: "Which file?", lead: "A spreadsheet export or the file your last CRM gave you. One company per row." },
	{ title: "Which column is which?", lead: "We matched what we could from the headings. Change any that are wrong." },
	{ title: "Ready to import", lead: "Nothing has been added yet. This is what will happen." },
]

export function FlowPage() {
	const [step, setStep] = useState(0)
	const [file, setFile] = useState<string | null>(null)
	const [mapping, setMapping] = useState<Record<string, string>>(Object.fromEntries(columns.map((c) => [c.header, c.guess])))
	const [update, setUpdate] = useState(true)
	const [done, setDone] = useState(false)

	const mapped = columns.filter((c) => mapping[c.header] !== "skip").length
	const last = step === steps.length - 1
	const question = questions[step]

	if (done) {
		return (
			<main className="flex min-h-dvh flex-col items-center justify-center bg-background p-6">
				<Stack gap={3} align="center" className="max-w-sm text-center">
					<Icon name="circle-check" className="text-4xl text-success" />
					<h1 className="text-heading-2">48 companies imported</h1>
					<p className="text-body-md text-muted-foreground">Three that were already here have been updated. Two rows had no name and were left out.</p>
					<Row gap={2} justify="center" wrap className="pt-2">
						<Button>See the companies</Button>
						<Button variant="ghost">Download the two rows</Button>
					</Row>
				</Stack>
			</main>
		)
	}

	return (
		<main className="flex min-h-dvh flex-col bg-background">
			{/* The frame: the way out, what this is, and how far along. It never scrolls away. */}
			<header className="sticky top-0 z-10 border-b border-border bg-background">
				<Region max="content" className="flex h-14 items-center gap-3">
					<Button variant="ghost" size="icon-sm" bleed="start" aria-label="Close and discard this import">
						<Icon name="xmark" />
					</Button>
					<p className="min-w-0 truncate text-title-sm">Import companies</p>
					{/* On a phone the step names would crowd the title, so the count says it. */}
					<p className="ms-auto text-body-sm text-muted-foreground lg:hidden">
						Step {step + 1} of {steps.length}
					</p>
					<Stepper current={step} aria-label="Import steps" className="ms-auto hidden w-lg lg:flex">
						{steps.map((title, i) => (
							<StepperItem key={title} title={title} onSelect={i < step ? () => setStep(i) : undefined} />
						))}
					</Stepper>
				</Region>
			</header>

			<Region max="content" className="flex-1 py-10 lg:py-14">
				<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-16">
					{/* One question a step. The heading is the question, not the step's name again. */}
					<Stack gap={6} className="min-w-0 max-w-xl">
						<Stack gap={1.5}>
							<h1 className="text-heading-2">{question.title}</h1>
							<p className="text-body-lg text-muted-foreground">{question.lead}</p>
						</Stack>

						{step === 0 ? (
							file ? (
								<Attachment
									name={file}
									meta="53 rows, 5 columns"
									icon="file-text"
									actions={
										<Button variant="ghost" size="sm" onClick={() => setFile(null)}>
											Replace
										</Button>
									}
								/>
							) : (
								<Stack gap={3}>
									<FileDropzone
										accept=".csv"
										acceptLabel="a CSV file"
										label="Drop a CSV here or browse"
										description="Up to 10,000 rows. The first row is read as headings."
										onFilesAccepted={(files) => setFile(files[0]?.name ?? "companies.csv")}
									/>
									<p className="text-body-sm text-muted-foreground">
										No file to hand?{" "}
										<Button variant="link" size="sm" onClick={() => setFile("sample-companies.csv")}>
											Try a sample of 53
										</Button>
									</p>
								</Stack>
							)
						) : null}

						{step === 1 ? (
							<ul className="divide-y divide-border border-y border-border">
								{columns.map((column) => (
									<li key={column.header} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 py-3">
										<Stack gap={0} className="min-w-0">
											<span className="truncate text-label-md">{column.header}</span>
											<span className="truncate text-body-sm text-muted-foreground">{column.sample}</span>
										</Stack>
										<Icon name="arrow-right" className="text-muted-foreground" />
										<Select
											items={fields}
											value={mapping[column.header]}
											onValueChange={(value) => setMapping({ ...mapping, [column.header]: String(value) })}
										>
											<SelectTrigger aria-label={`Field for ${column.header}`} />
											<SelectContent>
												{fields.map((field) => (
													<SelectItem key={field.value} value={field.value}>
														{field.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</li>
								))}
							</ul>
						) : null}

						{step === 2 ? (
							<Stack gap={5}>
								<dl className="grid grid-cols-3 gap-6 border-y border-border py-5">
									<Outcome figure="48" label="new companies" />
									<Outcome figure="3" label="already here" />
									<Outcome figure="2" label="left out, no name" />
								</dl>
								<Field label="Update the 3 that are already here" description="Their owner and city take the file's values. Notes and deals are untouched." orientation="horizontal">
									<Checkbox checked={update} onCheckedChange={(value: boolean) => setUpdate(value)} />
								</Field>
							</Stack>
						) : null}
					</Stack>

					{/* The running record of what has been decided, so the page is never a lone column in a void. */}
					<aside aria-label="This import so far" className="lg:border-s lg:border-border lg:ps-10">
						<Stack gap={4}>
							<h2 className="text-label-md text-muted-foreground">This import</h2>
							<dl className="flex flex-col gap-3">
								<Fact term="File" value={file ?? "Not chosen yet"} quiet={!file} />
								<Fact term="Rows" value={file ? "53" : "–"} quiet={!file} />
								<Fact term="Columns used" value={step > 0 ? `${mapped} of ${columns.length}` : "–"} quiet={step === 0} />
								<Fact term="Goes to" value="Companies, owned by you" />
							</dl>
							<p className="text-body-sm text-muted-foreground">You can undo an import for 30 days from Settings.</p>
						</Stack>
					</aside>
				</div>
			</Region>

			{/* The foot holds the two ways on. It stays in view, so Continue is never below the fold. */}
			<footer className="sticky bottom-0 border-t border-border bg-background pb-[env(safe-area-inset-bottom,0px)]">
				<Region max="content" className="flex h-16 items-center gap-3">
					{step > 0 ? (
						<Button variant="ghost" bleed="start" onClick={() => setStep(step - 1)}>
							Back
						</Button>
					) : null}
					<p className="ms-auto hidden text-body-sm text-muted-foreground sm:block">{last ? "This adds records to your workspace." : "Nothing is imported until the last step."}</p>
					{/* The last step's button says what it does, with the number. */}
					<Button className="max-sm:ms-auto" disabled={!file} onClick={() => (last ? setDone(true) : setStep(step + 1))}>
						{last ? "Import 48 companies" : "Continue"}
					</Button>
				</Region>
			</footer>
		</main>
	)
}

function Outcome({ figure, label }: { figure: string; label: string }) {
	return (
		<div className="flex flex-col-reverse gap-1">
			<dt className="text-body-sm text-muted-foreground">{label}</dt>
			<dd className="text-heading-3 tabular-nums">{figure}</dd>
		</div>
	)
}

function Fact({ term, value, quiet = false }: { term: string; value: ReactNode; quiet?: boolean }) {
	return (
		<div className="flex items-baseline justify-between gap-4">
			<dt className="text-body-sm text-muted-foreground">{term}</dt>
			<dd className={quiet ? "min-w-0 truncate text-body-sm text-muted-foreground" : "min-w-0 truncate text-body-sm"}>{value}</dd>
		</div>
	)
}
