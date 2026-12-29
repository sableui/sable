import { GuardrailSection } from "../../components/GuardrailSection"
import {
	Button,
	Icon,
	Kbd,
	KbdGroup,
	Menu,
	MenuContent,
	MenuGroup,
	MenuGroupLabel,
	MenuItem,
	MenuLinkItem,
	menuMeta,
	MenuSeparator,
	MenuTrigger,
} from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function MenuPage() {
	return (
		<>
			<PageHeader title="Menu" lede={ledeFor(menuMeta)} />

			<Section title="Basic">
				<Example>
					<Menu>
						<MenuTrigger
							render={
								<Button variant="secondary">
									Options
									<Icon name="chevron-down" className="text-sm" />
								</Button>
							}
						/>
						<MenuContent>
							<MenuItem>Edit</MenuItem>
							<MenuItem>Duplicate</MenuItem>
							<MenuItem>Share</MenuItem>
							<MenuSeparator />
							<MenuItem variant="destructive">Delete</MenuItem>
						</MenuContent>
					</Menu>
				</Example>
			</Section>

			<Section
				title="Grouped"
				description="A small label heads a set of related items."
			>
				<Example>
					<Menu>
						<MenuTrigger
							render={
								<Button variant="secondary">
									Account
									<Icon name="chevron-down" className="text-sm" />
								</Button>
							}
						/>
						<MenuContent>
							<MenuGroup>
								<MenuGroupLabel>Signed in as ada</MenuGroupLabel>
								<MenuItem>Profile</MenuItem>
								<MenuItem>Settings</MenuItem>
							</MenuGroup>
							<MenuSeparator />
							<MenuItem>Sign out</MenuItem>
						</MenuContent>
					</Menu>
				</Example>
			</Section>

			<Section
				title="Icons and disabled items"
				description="An icon can lead the label. Unavailable items stay in place, dimmed."
			>
				<Example>
					<Menu>
						<MenuTrigger
							render={
								<Button variant="ghost" size="icon" aria-label="More actions">
									<Icon name="ellipsis" className="text-base" />
								</Button>
							}
						/>
						<MenuContent>
							<MenuItem>
								<Icon name="inbox" className="text-sm" />
								Mark as unread
								</MenuItem>
							<MenuItem>
								<Icon name="bell" className="text-sm" />
								Mute notifications
							</MenuItem>
							<MenuSeparator />
							<MenuItem disabled>
								<Icon name="trash" className="text-sm" />
								Delete thread
							</MenuItem>
						</MenuContent>
					</Menu>
				</Example>
			</Section>

			<Section
				title="Keyboard shortcuts"
				description="The keys line up at the end of the row, so the menu teaches them. The shortcut is only a label; bind the key yourself."
			>
				<Example
					code={
						'<Menu>\n\t<MenuTrigger render={<Button variant="secondary">Edit</Button>} />\n\t<MenuContent>\n\t\t<MenuItem shortcut="Ctrl Z">Undo</MenuItem>\n\t\t<MenuItem shortcut="Ctrl Shift Z">Redo</MenuItem>\n\t\t<MenuSeparator />\n\t\t<MenuItem shortcut={<KbdGroup><Kbd variant="ghost" mod /><Kbd variant="ghost">D</Kbd></KbdGroup>}>Duplicate</MenuItem>\n\t</MenuContent>\n</Menu>'
					}
				>
					<Menu>
						<MenuTrigger
							render={
								<Button variant="secondary">
									Edit
									<Icon name="chevron-down" className="text-sm" />
								</Button>
							}
						/>
						<MenuContent>
							<MenuItem shortcut="Ctrl Z">Undo</MenuItem>
							<MenuItem shortcut="Ctrl Shift Z">Redo</MenuItem>
							<MenuSeparator />
							<MenuItem
								shortcut={
									<KbdGroup>
										<Kbd variant="ghost" mod />
										<Kbd variant="ghost">D</Kbd>
									</KbdGroup>
								}
							>
								Duplicate
							</MenuItem>
						</MenuContent>
					</Menu>
				</Example>
			</Section>

			<Section
				title="Links"
				description="MenuLinkItem is a real link, so it middle-clicks and copies. An external one is marked and announced."
			>
				<Example>
					<Menu>
						<MenuTrigger
							render={
								<Button variant="secondary">
									Resources
									<Icon name="chevron-down" className="text-sm" />
								</Button>
							}
						/>
						<MenuContent>
							<MenuLinkItem href="#llms">llms.txt</MenuLinkItem>
							<MenuLinkItem href="https://github.com" target="_blank">
								Source on GitHub
							</MenuLinkItem>
						</MenuContent>
					</Menu>
				</Example>
			</Section>

			<GuardrailSection page="menu" />
			<MetaFooter meta={menuMeta} />
		</>
	)
}
