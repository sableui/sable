import { CheckboxCard, checkboxCardMeta } from "@sableui/react"
import { type ComponentProps } from "react"
import { as, type PreviewEntry } from "../preview-kit"

const entry: PreviewEntry = {
	meta: checkboxCardMeta,
	only: ["tone"],
	// Checked from the start: the tone colors only a checked card.
	fixed: ["defaultChecked", 'title="Weekly summary"', 'description="Emailed every Monday at 9:00"'],
	render: (values) => (
		<div className="w-full max-w-xs">
			<CheckboxCard
				{...as<ComponentProps<typeof CheckboxCard>>(values)}
				defaultChecked
				title="Weekly summary"
				description="Emailed every Monday at 9:00"
			/>
		</div>
	),
}

export default entry
