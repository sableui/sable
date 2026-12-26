import { Button } from "@sableui/react"
import { useState } from "react"
import { Markdown, slugifyHeading } from "../components/Markdown"
import { PageHeader } from "../components/docs-ui"
import UPDATES from "../generated/guides/changelog.md?raw"

/** One entry per release, newest first; each opens on its own `## 0.34.0`. */
const RELEASES = UPDATES.replace(/\r\n/g, "\n")
	.split(/^(?=## )/m)
	.filter((entry) => entry.startsWith("## "))
const PAGE = 5

/** How many releases to open with: enough to reach the one a link names. */
function initialCount(): number {
	const id = window.location.hash.slice(1)
	const linked = id ? RELEASES.findIndex((entry) => slugifyHeading(entry.slice(3, entry.indexOf("\n"))) === id) : -1
	return Math.max(PAGE, linked + 1)
}

export function WhatsNewPage() {
	// Every release at once ran past 65,000px. The Markdown twin has them all.
	const [count, setCount] = useState(initialCount)
	return (
		<>
			<PageHeader title="What's new" lede="Every Sable release, newest first." />
			<Markdown source={RELEASES.slice(0, count).join("")} />
			{count < RELEASES.length ? (
				<Button variant="secondary" className="mt-14" onClick={() => setCount(count + PAGE * 2)}>
					Show older releases
				</Button>
			) : null}
		</>
	)
}
