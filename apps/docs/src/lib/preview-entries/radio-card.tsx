import { RadioCard, radioCardMeta, RadioGroup } from "@sableui/react"
import { type ComponentProps } from "react"
import { as, attrs, type PreviewEntry } from "../preview-kit"

const entry: PreviewEntry = {
	meta: radioCardMeta,
	only: ["tone", "disabled"],
	render: (values) => {
		const props = as<Omit<ComponentProps<typeof RadioCard>, "value">>(values)
		return (
			<RadioGroup defaultValue="standard" className="grid w-full max-w-md gap-3 sm:grid-cols-2">
				<RadioCard {...props} value="standard" title="Standard" description="Free, 3 to 5 days" />
				<RadioCard {...props} value="express" title="Express" description="$12, next day" />
			</RadioGroup>
		)
	},
	snippet: (values) => {
		const a = attrs(radioCardMeta, values, ["tone", "disabled"])
		return `<RadioGroup defaultValue="standard" className="grid gap-3 sm:grid-cols-2">
	<RadioCard${a} value="standard" title="Standard" description="Free, 3 to 5 days" />
	<RadioCard${a} value="express" title="Express" description="$12, next day" />
</RadioGroup>`
	},
}

export default entry
