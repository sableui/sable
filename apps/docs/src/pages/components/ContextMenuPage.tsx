import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuGroupLabel,
	ContextMenuItem,
	ContextMenuLinkItem,
	contextMenuMeta,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuSubmenu,
	ContextMenuSubmenuTrigger,
	ContextMenuTrigger,
	Icon,
} from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

export function ContextMenuPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Context Menu"
				lede={ledeFor(contextMenuMeta)}
			/>

			<Section
				title="Basic"
				description="Opens at the pointer on right click or long press."
			>
				<Example>
					<ContextMenu>
						<ContextMenuTrigger className="flex h-32 w-full items-center justify-center rounded-md border border-dashed border-border bg-card text-body-sm text-muted-foreground select-none">
							Right-click or long-press here
						</ContextMenuTrigger>
						<ContextMenuContent>
							<ContextMenuItem>Cut</ContextMenuItem>
							<ContextMenuItem>Copy</ContextMenuItem>
							<ContextMenuItem>Paste</ContextMenuItem>
							<ContextMenuSeparator />
							<ContextMenuItem variant="destructive">
								Delete
							</ContextMenuItem>
						</ContextMenuContent>
					</ContextMenu>
				</Example>
			</Section>

			<Section
				title="Grouped"
				description="A label gathers related actions."
			>
				<Example>
					<ContextMenu>
						<ContextMenuTrigger className="flex h-32 w-full items-center justify-center rounded-md border border-dashed border-border bg-card text-body-sm text-muted-foreground select-none">
							Right-click or long-press here
						</ContextMenuTrigger>
						<ContextMenuContent>
							<ContextMenuGroup>
								<ContextMenuGroupLabel>Layout</ContextMenuGroupLabel>
								<ContextMenuItem>Move up</ContextMenuItem>
								<ContextMenuItem>Move down</ContextMenuItem>
							</ContextMenuGroup>
							<ContextMenuSeparator />
							<ContextMenuItem>Duplicate</ContextMenuItem>
						</ContextMenuContent>
					</ContextMenu>
				</Example>
			</Section>

			<Section
				title="With icons and a disabled item"
				description="Takes the same icon, description and shortcut as a Menu item."
			>
				<Example>
					<ContextMenu>
						<ContextMenuTrigger className="flex h-32 w-full items-center justify-center rounded-md border border-dashed border-border bg-card text-body-sm text-muted-foreground select-none">
							Right-click or long-press here
						</ContextMenuTrigger>
						<ContextMenuContent>
							<ContextMenuItem icon={<Icon name="check" />} shortcut="R">
								Mark as read
							</ContextMenuItem>
							<ContextMenuItem icon={<Icon name="copy" />} description="Copy the message as Markdown">
								Copy text
							</ContextMenuItem>
							<ContextMenuSeparator />
							<ContextMenuItem disabled icon={<Icon name="xmark" />}>
								Remove
							</ContextMenuItem>
						</ContextMenuContent>
					</ContextMenu>
				</Example>
			</Section>

			<Section
				title="Submenus, choices and links"
				description="Every Menu part has a ContextMenu name. Checkbox and radio rows keep the menu open."
			>
				<Example>
					<ContextMenu>
						<ContextMenuTrigger className="flex h-32 w-full items-center justify-center rounded-md border border-dashed border-border bg-card text-body-sm text-muted-foreground select-none">
							Right-click or long-press the file
						</ContextMenuTrigger>
						<ContextMenuContent>
							<ContextMenuItem icon={<Icon name="edit" />} shortcut="F2">
								Rename
							</ContextMenuItem>
							<ContextMenuSubmenu>
								<ContextMenuSubmenuTrigger icon={<Icon name="folder" />} value="Desktop">
									Move to
								</ContextMenuSubmenuTrigger>
								<ContextMenuContent side="inline-end">
									<ContextMenuItem>Desktop</ContextMenuItem>
									<ContextMenuItem>Documents</ContextMenuItem>
								</ContextMenuContent>
							</ContextMenuSubmenu>
							<ContextMenuSeparator />
							<ContextMenuGroup>
								<ContextMenuGroupLabel>View</ContextMenuGroupLabel>
								<ContextMenuCheckboxItem defaultChecked>Show extension</ContextMenuCheckboxItem>
								<ContextMenuRadioGroup defaultValue="name">
									<ContextMenuRadioItem value="name">Sort by name</ContextMenuRadioItem>
									<ContextMenuRadioItem value="date">Sort by date</ContextMenuRadioItem>
								</ContextMenuRadioGroup>
							</ContextMenuGroup>
							<ContextMenuSeparator />
							<ContextMenuLinkItem href="https://sableui.com" target="_blank">
								Help
							</ContextMenuLinkItem>
							<ContextMenuItem variant="destructive" icon={<Icon name="trash" />}>
								Delete
							</ContextMenuItem>
						</ContextMenuContent>
					</ContextMenu>
				</Example>
			</Section>

			<MetaFooter meta={contextMenuMeta} />
		</>
	)
}
