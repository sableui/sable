import { GuardrailSection } from "../../components/GuardrailSection"
import { SettingsNav } from "./examples/SettingsNav"
import settingsCode from "./examples/SettingsNav.tsx?raw"
import {
	Icon,
	SideNav,
	SideNavGroup,
	SideNavItem,
	sideNavMeta,
} from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

// Rows sit 8px (p-2) inside the rounded-lg chrome, so each takes its
// radius minus that inset, concentric at every radius setting.
const ROW = "rounded-concentric-lg/2"

export function SideNavPage() {
	return (
		<>
			<PageHeader title="Side nav" lede={ledeFor(sideNavMeta)} />

			<Section title="Basic" description="Name each group of links. Select a page to change the current item.">
				<Example code={settingsCode}>
					<SettingsNav />
				</Example>
			</Section>

			<Section title="Grouped" description="Labeled sections, typical for settings.">
				<Example
					code={`<div className="w-full max-w-60">
  <SideNav aria-label="Settings sections">
    <SideNavGroup label="Account">
      <SideNavItem label="Profile" active />
      <SideNavItem label="Security" />
    </SideNavGroup>
    <SideNavGroup label="Workspace">
      <SideNavItem label="Members" />
      <SideNavItem label="Billing" />
    </SideNavGroup>
  </SideNav>
</div>`}
				>
					<div className="w-full max-w-60">
						<SideNav aria-label="Settings sections">
							<SideNavGroup label="Account">
								<SideNavItem label="Profile" active />
								<SideNavItem label="Security" />
							</SideNavGroup>
							<SideNavGroup label="Workspace">
								<SideNavItem label="Members" />
								<SideNavItem label="Billing" />
							</SideNavGroup>
						</SideNav>
					</div>
				</Example>
			</Section>

			<Section title="In a sidebar" description="Larger rows, with the sidebar's active style.">
				<Example
					code={`<div className="w-full max-w-60 rounded-lg bg-sidebar p-2 text-sidebar-foreground">
  <SideNav size="lg" activeVariant="sidebar" aria-label="Workspace">
    <SideNavItem icon={<Icon name="grid" />} label="Overview" active className="rounded-concentric-lg/2" />
    <SideNavItem icon={<Icon name="component" />} label="Components" className="rounded-concentric-lg/2" />
    <SideNavItem icon={<Icon name="gear" />} label="Settings" className="rounded-concentric-lg/2" />
  </SideNav>
</div>`}
				>
					<div className="w-full max-w-60 rounded-lg bg-sidebar p-2 text-sidebar-foreground">
						<SideNav size="lg" activeVariant="sidebar" aria-label="Workspace">
							<SideNavItem icon={<Icon name="grid" />} label="Overview" active className={ROW} />
							<SideNavItem icon={<Icon name="component" />} label="Components" className={ROW} />
							<SideNavItem icon={<Icon name="gear" />} label="Settings" className={ROW} />
						</SideNav>
					</div>
				</Example>
			</Section>

			<GuardrailSection page="side-nav" />
			<MetaFooter meta={sideNavMeta} />
		</>
	)
}
