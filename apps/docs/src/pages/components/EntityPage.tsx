import { Avatar, Button, Entity, entityMeta, Icon, MenuItem, OverflowMenu, StatusDot } from "@sableui/react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

function RowMenu({ label }: { label: string }) {
	return (
		<OverflowMenu label={label}>
			<MenuItem>Send message</MenuItem>
			<MenuItem>View profile</MenuItem>
		</OverflowMenu>
	)
}

export function EntityPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Entity" lede={ledeFor(entityMeta)} />

			<ComponentPlayground meta={entityMeta} />

			<Section
				title="Basic"
				description="An avatar, a name and a short detail, with an action at the end."
			>
				<Example>
					<div className="w-full max-w-md">
						<Entity
							leading={<Avatar fallback="AM" alt="Alex Morgan" />}
							title="Alex Morgan"
							subtitle="@alex"
							action={<RowMenu label="More actions" />}
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="List"
				description="Rows stack on their own, with no dividers needed."
			>
				<Example>
					<div className="flex w-full max-w-md flex-col">
						<Entity
							leading={<Avatar fallback="AL" alt="Ada Lovelace" status={<StatusDot tone="success" />} />}
							title="Ada Lovelace"
							subtitle="Online"
						/>
						<Entity
							leading={<Avatar fallback="GH" alt="Grace Hopper" />}
							title="Grace Hopper"
							subtitle="@grace"
							action={
								<Button variant="ghost" size="sm">
									Follow
								</Button>
							}
						/>
						<Entity
							leading={<Avatar fallback="AT" alt="Alan Turing" />}
							title="Alan Turing"
							subtitle="Last seen 2h ago"
							action={<RowMenu label="More actions" />}
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="Rows that navigate"
				description="Pass interactive and render your router's link: the whole row is the target, and the trailing action stays its own control."
			>
				<Example>
					<div className="flex w-full max-w-md flex-col">
						<Entity
							interactive
							selected
							render={<a href="#people-ada-lovelace" />}
							leading={<Avatar fallback="AL" alt="" />}
							title="Ada Lovelace"
							subtitle="Engineering"
							action={<RowMenu label="More actions for Ada Lovelace" />}
						/>
						<Entity
							interactive
							render={<a href="#grace" />}
							leading={<Avatar fallback="GH" alt="" />}
							title="Grace Hopper"
							subtitle="Research"
							action={<RowMenu label="More actions for Grace Hopper" />}
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="Long text"
				description="Text truncates so the action stays in place. Set titleWrap to give the title a second line."
			>
				<Example>
					<div className="flex w-full max-w-72 flex-col gap-4">
						<Entity
							titleWrap
							leading={<Avatar fallback="MK" alt="Mara Kim" />}
							title="Fix currency rounding in the invoice export"
							subtitle="Mara Kim"
							action={<RowMenu label="More actions for the invoice export fix" />}
						/>
						<Entity
							leading={<Avatar fallback="LR" alt="" />}
							title="A remarkably long display name that will not fit"
							subtitle="@an-equally-verbose-handle-that-overflows"
							action={<RowMenu label="More actions" />}
						/>
					</div>
				</Example>
			</Section>

			<Section
				title="Icon, no action"
				description="For things that aren't people, lead with an icon. The action is optional."
			>
				<Example>
					<div className="w-full max-w-md">
						<Entity
							leading={<Icon name="gear" className="text-lg text-muted-foreground" />}
							title="Settings"
							subtitle="Theme, notifications, account"
						/>
					</div>
				</Example>
			</Section>

			<MetaFooter meta={entityMeta} />
		</>
	)
}
