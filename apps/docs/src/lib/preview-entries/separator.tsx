import { Separator, separatorMeta } from "@sableui/react"
import { type ComponentProps } from "react"
import { as, type PreviewEntry } from "../preview-kit"

const entry: PreviewEntry = {
	meta: separatorMeta,
	only: ["orientation"],
	render: (values) => {
		const vertical = values.orientation === "vertical"
		return (
		<div
			className={
				vertical
					? "flex h-24 items-center gap-4"
					: "w-full max-w-sm"
			}
		>
			<span className="text-body-sm text-muted-foreground">{vertical ? "Left" : "Above"}</span>
			<Separator {...as<ComponentProps<typeof Separator>>(values)} />
			<span className="text-body-sm text-muted-foreground">{vertical ? "Right" : "Below"}</span>
		</div>
		)
	},
}

export default entry
