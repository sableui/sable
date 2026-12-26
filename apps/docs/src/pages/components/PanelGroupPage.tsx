import {
	MediaImage,
	Panel,
	PanelGroup,
	panelGroupMeta,
	PanelResizer,
	PanelSection,
	PropertyRow,
	Switch,
	usePanelWidth,
} from "@sableui/react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

function PanelGroupDemo() {
	const [leftWidth, setLeftWidth, leftBounds] = usePanelWidth(200, {
		storageKey: "sable-docs:panel-group:left",
		min: 160,
		max: 300,
	})

	return (
		<div data-density="compact" className="flex h-72 flex-col overflow-hidden bg-panel">
			<PanelGroup>
				<Panel label="Layers" width={leftWidth}>
					<PanelSection title="Layers">
						<PropertyRow label="Backdrop">
							<Switch defaultChecked />
						</PropertyRow>
						<PropertyRow label="Overlay">
							<Switch />
						</PropertyRow>
					</PanelSection>
				</Panel>
				<PanelResizer
					side="left"
					width={leftWidth}
					onWidthChange={setLeftWidth}
					label="Resize layers panel"
					{...leftBounds}
				/>
				<Panel
					label="Canvas"
					scroll={false}
					className="grid place-items-center bg-canvas"
				>
					<MediaImage seed="Field notes" className="size-32 rounded-md" />
				</Panel>
			</PanelGroup>
		</div>
	)
}

export function PanelGroupPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Panel Group" lede={ledeFor(panelGroupMeta)} />

			<Section
				title="Basic"
				description="Drag the divider to resize the panel, or focus it and use the arrow keys."
			>
				<Example flush className="overflow-hidden">
					<PanelGroupDemo />
				</Example>
			</Section>

			<MetaFooter meta={panelGroupMeta} />
		</>
	)
}
