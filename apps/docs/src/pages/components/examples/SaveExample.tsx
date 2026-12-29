import { Button } from "@sableui/react"
import { useEffect, useState } from "react"

export function SaveExample() {
	const [state, setState] = useState("idle")
	const saving = state === "saving"

	useEffect(() => {
		if (!saving) return
		// Simulate a save request in this example.
		const timer = setTimeout(() => setState("saved"), 1800)
		return () => clearTimeout(timer)
	}, [saving])

	return (
		<div role="group" aria-label="Save example" className="grid justify-items-center gap-3">
			<div className="flex flex-wrap justify-center gap-2">
				<Button loading={saving} loadingLabel="Saving" onClick={() => setState("saving")}>
					Save changes
				</Button>
				<Button variant="secondary" loading={saving} render={<a href="/input" />}>
					View Input
				</Button>
			</div>
			<p role="status" className="min-h-6 text-body-sm text-muted-foreground">
				{saving ? "Saving changes…" : state === "saved" ? "Changes saved" : ""}
			</p>
		</div>
	)
}
