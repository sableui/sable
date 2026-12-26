import {
	AppHeader,
	AppShell,
	Avatar,
	BottomNav,
	BottomNavItem,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CommandMenuTrigger,
	Icon,
	Page,
	PageHeader,
	Sidebar,
	SidebarItem,
	SidebarNav,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	TopBar,
	TopBarBrand,
	TopBarLink,
	TopBarNav,
} from "@sableui/react"

/**
 * TopBar in an AppShell at full size, served at `/preview/top-bar-app` and
 * embedded scaled on the Top Bar page. Areas run across the top, the current
 * area's pages down a Sidebar, and the list is long enough to scroll, so the
 * rail can be seen sticking below the bar.
 */
const AREAS = [
	{ icon: "home", label: "Home" },
	{ icon: "transfer", label: "Payments", active: true },
	{ icon: "credit-card", label: "Cards" },
	{ icon: "chart", label: "Reports" },
] as const

const PAYEES = ["Northwind Freight", "Harbor Labs", "Paper Moon Print", "Saltworks", "Bluewater Energy", "Signal Studio"]
const payments = Array.from({ length: 28 }, (_, i) => ({
	id: `pay_${i}`,
	payee: PAYEES[i % PAYEES.length],
	account: i % 3 === 0 ? "Reserve" : "Operating",
	amount: 180 + ((i * 611953 + 274635) % 942000) / 100,
}))
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export function TopBarPreview() {
	return (
		<AppShell
			header={
				<>
					<TopBar
						surface="ink"
						brand={<TopBarBrand mark={<Icon name="bank" />} label="Ledger" render={<a href="#main-content" />} />}
						nav={
							<TopBarNav aria-label="Primary">
								{AREAS.map((area) => (
									<TopBarLink key={area.label} href="#main-content" active={"active" in area}>
										{area.label}
									</TopBarLink>
								))}
							</TopBarNav>
						}
						search={<CommandMenuTrigger size="sm" shortcut={false} />}
						actions={
							<>
								<Button variant="ghost" size="icon" aria-label="Notifications">
									<Icon name="bell" />
								</Button>
								<Avatar variant="art" size="sm" fallback="NO" alt="Nadia Osei" />
							</>
						}
					/>
					<AppHeader title="Ledger" actions={<Avatar variant="art" size="sm" fallback="NO" alt="Nadia Osei" />} />
				</>
			}
			sidebar={
				<Sidebar surface="page">
					<SidebarNav aria-label="Payments">
						<SidebarItem label="All payments" active render={<a href="#main-content" />} />
						<SidebarItem label="Scheduled" render={<a href="#main-content" />} />
						<SidebarItem label="Recipients" render={<a href="#main-content" />} />
					</SidebarNav>
				</Sidebar>
			}
			bottomNav={
				<BottomNav aria-label="Primary">
					{AREAS.map((area) => (
						<BottomNavItem
							key={area.label}
							icon={<Icon name={area.icon} />}
							label={area.label}
							showLabel
							active={"active" in area}
							render={<a href="#main-content" />}
						/>
					))}
				</BottomNav>
			}
		>
			<Page max="wide" gap={4} className="py-6">
				<PageHeader
					title="Payments"
					actions={
						<Button>
							<Icon name="send" />
							Send money
						</Button>
					}
				/>
				<Card>
					<CardHeader>
						<CardTitle render={<h2 />}>Sent this month</CardTitle>
					</CardHeader>
					<CardContent flush>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Recipient</TableHead>
									<TableHead>From</TableHead>
									<TableHead numeric>Amount</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{payments.map((payment) => (
									<TableRow key={payment.id}>
										<TableCell>{payment.payee}</TableCell>
										<TableCell className="text-muted-foreground">{payment.account}</TableCell>
										<TableCell numeric>{usd.format(payment.amount)}</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			</Page>
		</AppShell>
	)
}
