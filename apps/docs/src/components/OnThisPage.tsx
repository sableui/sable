import { SideNav, SideNavGroup, SideNavItem, useActiveSection } from "@sableui/react"
import { type RefObject, useEffect, useMemo, useState } from "react"
import { scrollToHeading } from "./Markdown"

interface Entry {
	id: string
	text: string
}

/**
 * The page's sections, beside the text: where the reader is, and a jump to any
 * other. A guide runs several screens long and the sidebar only names pages.
 *
 * It reads the rendered page instead of taking a list: a `Section` and a
 * guide's h2 both mark themselves with `data-toc`, so every page gets a rail
 * without declaring one, and a heading inside a live demo is never listed.
 */
export function OnThisPage({ container }: { container: RefObject<HTMLElement | null> }) {
	const [entries, setEntries] = useState<Entry[]>([])
	useEffect(() => {
		const root = container.current
		if (!root) return
		let frame = 0
		let last = ""
		const read = () => {
			frame = 0
			const found = Array.from(root.querySelectorAll<HTMLElement>("[data-toc]"))
				.filter((node) => node.id && !node.closest("[data-docs-example]"))
				.map((node) => ({ id: node.id, text: node.dataset.toc ?? "" }))
			const key = found.map((entry) => `${entry.id}\t${entry.text}`).join("\n")
			if (key === last) return
			last = key
			setEntries(found)
		}
		read()
		// A code-split page arrives after this mounts; live demos mutate all the
		// time, so reads are held to one a frame and compared before setting state.
		const observer = new MutationObserver(() => {
			if (!frame) frame = requestAnimationFrame(read)
		})
		observer.observe(root, { childList: true, subtree: true })
		return () => {
			observer.disconnect()
			if (frame) cancelAnimationFrame(frame)
		}
	}, [container])
	const ids = useMemo(() => entries.map((entry) => entry.id), [entries])
	const active = useActiveSection(ids)
	// One section is the page itself: nothing to jump between.
	if (entries.length < 2) return null
	return (
		<SideNav aria-label="On this page">
			<SideNavGroup label="On this page">
				{entries.map((entry) => (
					<SideNavItem
						key={entry.id}
						label={entry.text}
						active={active === entry.id}
						// Quieter than the sidebar beside the page: the rail is a second map.
						className="text-muted-foreground data-[active]:text-foreground"
						onClick={() => scrollToHeading(entry.id)}
					/>
				))}
			</SideNavGroup>
		</SideNav>
	)
}
