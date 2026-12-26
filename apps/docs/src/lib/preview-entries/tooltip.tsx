import { Button, Tooltip, TooltipContent, tooltipMeta, TooltipTrigger } from "@sableui/react"
import { attrs, type PreviewEntry } from "../preview-kit"

const entry: PreviewEntry = {
	meta: tooltipMeta,
	only: ["side"],
	render: (values) => (
		<Tooltip>
			<TooltipTrigger render={<Button variant="secondary">Share</Button>} />
			<TooltipContent side={values.side as "top" | "right" | "bottom" | "left"}>
				Anyone with the link can view
			</TooltipContent>
		</Tooltip>
	),
	snippet: (values) => `<Tooltip>
	<TooltipTrigger render={<Button variant="secondary">Share</Button>} />
	<TooltipContent${attrs(tooltipMeta, values, ["side"])}>Anyone with the link can view</TooltipContent>
</Tooltip>`,
}

export default entry
