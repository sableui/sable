import { Button, Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, sheetMeta, SheetTitle, SheetTrigger } from "@sableui/react"
import { attrs, type PreviewEntry } from "../preview-kit"

const entry: PreviewEntry = {
	meta: sheetMeta,
	only: ["side"],
	render: (values) => (
		<Sheet>
			<SheetTrigger render={<Button variant="secondary">View order 4821</Button>} />
			<SheetContent side={values.side as "right" | "left" | "top" | "bottom"}>
				<SheetHeader>
					<SheetTitle>Order 4821</SheetTitle>
					<SheetDescription>Paid on December 3. Ships to Rotterdam on Friday.</SheetDescription>
				</SheetHeader>
				<SheetFooter>
					<SheetClose render={<Button variant="secondary">Close</Button>} />
					<SheetClose render={<Button>Print packing slip</Button>} />
				</SheetFooter>
			</SheetContent>
		</Sheet>
	),
	snippet: (values) => `<Sheet>
	<SheetTrigger render={<Button variant="secondary">View order 4821</Button>} />
	<SheetContent${attrs(sheetMeta, values, ["side"])}>
		<SheetHeader>
			<SheetTitle>Order 4821</SheetTitle>
			<SheetDescription>Paid on December 3. Ships to Rotterdam on Friday.</SheetDescription>
		</SheetHeader>
		<SheetFooter>
			<SheetClose render={<Button variant="secondary">Close</Button>} />
			<SheetClose render={<Button>Print packing slip</Button>} />
		</SheetFooter>
	</SheetContent>
</Sheet>`,
}

export default entry
