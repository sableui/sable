import { Bubble, bubbleMeta } from "@sableui/react"
import { type ComponentProps } from "react"
import { as, type PreviewEntry } from "../preview-kit"

const entry: PreviewEntry = {
	meta: bubbleMeta,
	text: "All 42 tests passed.",
	only: ["variant", "align", "tail"],
	render: (values, text) => (
		<Bubble {...as<ComponentProps<typeof Bubble>>(values)}>{text}</Bubble>
	),
}

export default entry
