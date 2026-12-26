import {
	Avatar,
	Button,
	Icon,
	Menu,
	MenuContent,
	MenuItem,
	MenuSeparator,
	MenuTrigger,
	NotificationBadge,
	Sidebar,
	SidebarAccount,
	SidebarBrand,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarItem,
	sidebarMeta,
	SidebarNav,
} from "@sableui/react"
import { useState } from "react"
import {
	Example,
	ledeFor,
	MetaFooter,
	PageHeader,
	Section,
} from "../../components/docs-ui"

/** `variant="inline"` keeps the rail visible and filling this height. */
function Frame({ children }: { children: React.ReactNode }) {
	return (
		<Example flush className="flex h-96 overflow-hidden">
			{children}
		</Example>
	)
}

function Nav({ collapsed }: { collapsed?: boolean }) {
	return (
		<SidebarNav>
			<SidebarItem icon={<Icon name="user" />} label="Profile" active />
			<SidebarItem
				icon={<Icon name="bell" />}
				label="Notifications"
				badge={collapsed ? undefined : <NotificationBadge count={3} />}
			/>
			<SidebarItem icon={<Icon name="gear" />} label="Settings" />
		</SidebarNav>
	)
}

function CollapsibleDemo() {
	const [collapsed, setCollapsed] = useState(false)
	return (
		<Frame>
			<Sidebar variant="inline" collapsed={collapsed}>
				<SidebarHeader>
					<SidebarBrand mark={<Avatar shape="square" size="xs" fallback="F" alt="" />} label="Forma Studio" />
				</SidebarHeader>
				<Nav collapsed={collapsed} />
				<SidebarFooter>
					<Button
						variant="ghost"
						size="icon"
						onClick={() => setCollapsed((c) => !c)}
						aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
					>
						<Icon name={collapsed ? "chevron-right" : "chevron-left"} />
					</Button>
				</SidebarFooter>
			</Sidebar>
			<p className="min-w-0 flex-1 p-6 text-title-sm">Profile</p>
		</Frame>
	)
}

export function SidebarPage() {
	return (
		<>
			<PageHeader
				title="Sidebar"
				lede={ledeFor(sidebarMeta)}
			/>

			<Section
				title="Basic"
				description="A header, a scrolling list of destinations, and a footer pinned to the bottom."
			>
				<Frame>
					<Sidebar variant="inline">
						<SidebarHeader>
							<SidebarBrand mark={<Avatar shape="square" size="xs" fallback="F" alt="" />} label="Forma Studio" />
						</SidebarHeader>
						<Nav />
						<SidebarFooter>
							<SidebarItem icon={<Icon name="logout" />} label="Sign out" />
						</SidebarFooter>
					</Sidebar>
					<p className="min-w-0 flex-1 p-6 text-title-sm">Profile</p>
				</Frame>
			</Section>

			<Section
				title="Groups and an account menu"
				description="SidebarGroup labels a run of items. SidebarAccount ends the rail with the account menu."
			>
				<Frame>
					<Sidebar variant="inline">
						<SidebarHeader>
							<SidebarBrand mark={<Avatar shape="square" size="xs" fallback="F" alt="" />} label="Forma Studio" />
						</SidebarHeader>
						<SidebarNav>
							<SidebarItem icon={<Icon name="inbox" />} label="Inbox" badge={<span className="text-ui-num">4</span>} />
							<SidebarGroup label="Workspace">
								<SidebarItem icon={<Icon name="folder" />} label="Projects" active />
								<SidebarItem icon={<Icon name="users" />} label="Clients" />
							</SidebarGroup>
						</SidebarNav>
						<SidebarFooter>
							<Menu>
								<MenuTrigger
									render={
										<SidebarAccount
											avatar={<Avatar size="xs" fallback="EL" alt="" />}
											label="Emma Lee"
											detail="Forma Studio"
										/>
									}
								/>
								<MenuContent side="top" align="start">
									<MenuItem>Settings</MenuItem>
									<MenuItem>Keyboard shortcuts</MenuItem>
									<MenuSeparator />
									<MenuItem>Sign out</MenuItem>
								</MenuContent>
							</Menu>
						</SidebarFooter>
					</Sidebar>
					<p className="min-w-0 flex-1 p-6 text-title-sm">Projects</p>
				</Frame>
			</Section>

			<Section title="Collapsible" description="Shrinks to icons, and the labels move into tooltips.">
				<CollapsibleDemo />
			</Section>

			<MetaFooter meta={sidebarMeta} />
		</>
	)
}
