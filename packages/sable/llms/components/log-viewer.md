# LogViewer

**Status:** stable

A build, deploy or request log in its own scrolling frame: numbers, times and levels in columns, an error on a full-width band, following for a running stream, search, and copy for a line or the whole log. Opens at the first error.

**Keywords:** log, logs, log viewer, build log, build logs, deploy log, request log, log output, log stream, tail, follow, stdout

## Usage

Use LogViewer for lines a machine wrote, in order: a build's output, a deploy, a service's requests. Give it the lines and it decides where to open, how to follow and what a phone shows.

### Best practices

- Do: Set `level` from your data. It inks the line, names it in words and puts an error on a band, and it is what lets a failed log open at the failure instead of at line 1.
- Do: Pass `follow` only while the work is running, for example `follow={status === "building"}`. The reader can scroll up to hold their place and return with one press.
- Do: Say what went wrong above the log, in a sentence with the fix. The log is the evidence; a person should not have to read it to learn that a variable is missing.
- Do: Keep `wrap` on for messages people read, and turn it off for output that lines up in columns. Put a status code, method or service in `tag` so it stays beside the time when a long path wraps.
- Do: Give each line an `id` when you drop old lines to cap a stream, so someone reading further up is not moved.
- Don't: Do not use it for source code or a command to copy. → use **CodeBlock**
- Don't: Do not use it for what people did to a record, or for requests that each open, sort and compare by column. → use **Timeline**, **DataTable**
- Don't: Do not mark routine lines as warnings to add colour. When half the log is inked, the one line that matters is hidden again.

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | string | — | Names the scrolling region: "Build log". Required. |
| lines | readonly { text: string; level?: "info" \| "warning" \| "error"; time?: string; tag?: string; number?: number; id?: string \| number }[] | — | The log, oldest line first. time is already formatted. tag is one short fact beside it, such as a status code. number defaults to the line's place and may repeat. id is a stable identity, needed only when old lines are dropped from the front and their numbers are missing or repeat. Text is plain: strip terminal colour codes first. Past 500 lines only those near the viewport are in the DOM. |
| lineNumbers | boolean | true | Show line numbers. They are left out of selected and copied text. |
| wrap | boolean | true | Wrap long messages under themselves. false keeps each on one line and scrolls the log sideways. |
| follow | boolean | false | Keep the newest line in view as lines arrive. Lets go when the reader scrolls up, shows Jump to latest, and resumes at the end. |
| onFollowChange | (following: boolean) => void | — | Called when following lets go or resumes. |
| initialScroll | "error" \| "top" \| "bottom" | "error" | Where the log opens when it is not following. error is the first error with the lines before it in view, or the top when there is none. |
| searchable | boolean | false | Show a search field in the header. |
| query | string | — | The search text, controlled. Works without searchable, from a FilterBar or a field of your own. |
| onQueryChange | (query: string) => void | — | Called as the search text changes. |
| searchBehavior | "filter" \| "highlight" | "filter" | filter leaves only matching lines, with their own numbers. highlight keeps every line and steps through the matches with Enter, Shift+Enter or the header's buttons. Clearing either returns to the line that was in view. |
| showCopy | boolean | true | Show copy for the whole log in the header, and for one line under the pointer or keyboard focus. |
| actions | ReactNode | — | Controls for the end of the header, such as a download. |
| searchLabel | string | "Search log" | Placeholder and accessible name of the search field. |
| warningLabel | string | "Warning" | The word on a warning line. |
| errorLabel | string | "Error" | The word on an error line. |
| countLabel | (lines: number, errors: number) => string | "214 lines, 2 errors" | The header's summary. |
| matchCountLabel | (matches: number, lines: number, current: number) => string | "3 of 214 lines", or "1 of 3 matches" | The header's summary during a search. current is the match being shown, or 0 in a filtered log. |
| previousMatchLabel | string | "Previous match" | Accessible name of the previous match button. |
| nextMatchLabel | string | "Next match" | Accessible name of the next match button. |
| copyLabel | string | "Copy log" ("Copy matching lines" while filtered) | Accessible name of the header's copy button. |
| copyLineLabel | (number: number) => string | (number) => `Copy line ${number}` | Accessible name of a line's copy button. |
| copiedLabel | string | "Copied" | Announced once text is copied. |
| jumpToLatestLabel | string | "Jump to latest" | The button that resumes following. |
| emptyLabel | string | "No output yet." | Shown while there are no lines. |
| noMatchesLabel | (query: string) => string | (query) => `No line contains “${query}”.` | Shown when a filter matches nothing. |
| className | string | — | Sizes the whole viewer. It is at most 30rem tall by default; max-h-96 or h-full changes that, and the lines scroll inside. |

## Tokens used

`border`, `muted`, `muted-foreground`, `foreground`, `destructive`, `tone-warning`, `ring`, `popover`, `highlight`

## Motion

- **arrival** · Line · _no motion_ — Lines can arrive many times a second. Animating each would keep the text moving under someone trying to read it.
- **response** · Copy and match buttons · `motion-interactive` — The controls are quiet icons beside text. Their hover fill says which one a press will reach.
- **transition** · Copy glyph · `motion-icon-swap` — The mark turning into a check is the only visible proof that the text was copied.
- **activity** · Root · _no motion_ — New lines are the activity. Following and every jump move the scroll at once, so nothing here needs a reduced-motion form; put a Spinner or InlineStatus beside the log's heading while it runs.

## Accessibility

- The lines sit in a focusable, labelled region with role="log" and aria-live="off": it is announced as a log and scrolls with the arrow and page keys, but a running stream is not read out line by line.
- Warnings and errors carry the word as well as the ink, in every layout.
- Line copy is one tab stop, not one per line: Tab from the log reaches the button on the first line in view and Up and Down move it.
- Following stops as soon as the reader scrolls up and never pulls them back; Jump to latest is an ordinary button after the log in tab order, and focus returns to the log when it is used.
- The match count is announced after a search. The line count is not announced while lines arrive.
- With more than 500 lines the browser's own find sees only the lines near the viewport. Turn on searchable for a log that can grow that long.

## Related

- Components: CodeBlock, FilterBar, FactList, Timeline, DataTable

## Examples

### A failed build

```tsx
import { LogViewer } from "@sableui/react"

<LogViewer
	label="Build log"
	searchable
	lines={[
		{ time: "0.0s", text: "Cloning github.example/merrow/trip-planner (main, bcc73e6)" },
		{ time: "5.4s", text: "pnpm install --frozen-lockfile" },
		{ time: "11.7s", level: "warning", text: "1 outdated subdependency found: whatwg-encoding@3.1.1" },
		{ time: "47.4s", level: "error", text: "Error: MAP_TILES_KEY is required when NODE_ENV is production" },
		{ time: "47.4s", level: "error", text: "    at src/env.ts:14" },
	]}
/>
```

### Following a running build

```tsx
import { LogViewer } from "@sableui/react"

<LogViewer label="Build log" lines={lines} follow={status === "building"} className="max-h-96" />
```

### Requests

```tsx
import { LogViewer } from "@sableui/react"

<LogViewer
	label="Requests"
	lineNumbers={false}
	searchable
	lines={[
		{ time: "14:32:07", tag: "200", text: "GET /api/routes?from=fell-road&to=quayside" },
		{ time: "14:32:09", tag: "504", level: "error", text: "GET /api/departures/market-cross  upstream timed out after 10s" },
	]}
/>
```
