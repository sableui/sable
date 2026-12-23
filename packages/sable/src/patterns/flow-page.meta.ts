import type { PatternMeta } from "../lib/meta"

export const flowPageMeta: PatternMeta = {
	name: "FlowPage",
	summary:
		"A multi-step task on a page of its own (a three-step CSV import): a pinned bar with the way out, the task's name and a Stepper; one question per step in a readable column; a running summary beside it of what has been decided; a pinned foot with Back and the one way forward; and a finished state.",
	intent:
		"Reach for this for any task a person leaves the app shell to finish in a few ordered steps: an import, onboarding, sending money, creating a project, a checkout. Not for one short form (use AuthPage's column) or for sections that can be visited in any order (use SettingsPage).",
	notes: [
		"The flow leaves the app shell. The bar holds only what the task needs: the exit, the task's name and the position. Navigation would offer ways out that lose the work.",
		"The Stepper sits in the bar, not above the heading, so it frames every step without being the largest thing on the page. Below lg it gives way to the words \"Step 1 of 3\".",
		"Each step's h1 is the question (\"Which file?\"), not the step's name again. The step name is already in the bar.",
		"The content is two columns from lg: the step, capped at a readable width, and a summary of what has been chosen so far. A lone 480px column on a 1440px screen reads as unfinished; the summary gives the rest of the page a job. Below lg it stacks under the step.",
		"The summary shows values, not instructions: the file, the row count, the columns in use, where the records go. Values not yet set stay in the list in muted ink so the list does not jump as it fills.",
		"The foot is an ActionBar: Back as a ghost button on the start edge, one primary on the end edge, and a line saying what the step will and will not do. It is pinned, so Continue is never below the fold, on any step, at any height. Its top edge shows only while the step scrolls beneath it, and it pads for the phone's home indicator. On a phone the line sits above the buttons.",
		"The last step's button says what it does with the number (\"Import 48 companies\"), and the step before it shows the outcome as figures, including what will be left out and why.",
		"Earlier steps in the Stepper take `onSelect` so they can be reopened; later ones do not, so nothing looks reachable that is not.",
		"The primary is disabled only while the step has no answer at all (no file). Wrong answers are reported on the step, not by a dead button.",
		"The finished state replaces the whole flow: what happened in one heading, the one next place to go, and a way to get at anything that was left out.",
	],
	a11y: [
		"One <main> with one h1 per step; the bar is a <header>, the foot a group named \"Import\", and the summary an <aside> labelled \"This import so far\".",
		"The Stepper is an ordered list with aria-current=\"step\" and a hidden status word on every step; the phone's \"Step 1 of 3\" says the same in text.",
		"The close button's accessible name says that closing discards the import.",
		"Each column's Select is named for the column it maps, so the list reads without the visual arrow.",
		"The sticky bar and foot are opaque, so content never shows through them. ActionBar sets the page's bottom scroll padding to its own height, so a field reached with Tab stops above the foot.",
	],
}
