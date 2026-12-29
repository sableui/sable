import { Icon, SideNav, SideNavItem } from "@sableui/react"
import { useState } from "react"

const pages = [
	{ label: "Profile", icon: "user" },
	{ label: "Security", icon: "lock" },
	{ label: "Notifications", icon: "bell" },
] as const

export function SettingsNav() {
	const [current, setCurrent] = useState("Profile")
	return (
		<SideNav aria-label="Settings" className="w-full max-w-xs rounded-lg border border-border p-2">
			{pages.map(({ label, icon }) => (
				<SideNavItem
					key={label}
					label={label}
					icon={<Icon name={icon} />}
					active={current === label}
					onClick={() => setCurrent(label)}
				/>
			))}
		</SideNav>
	)
}
