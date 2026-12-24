import type { ComponentMeta } from "../../lib/meta"

export const topBarMeta: ComponentMeta = {
	name: "TopBar",
	summary:
		"Desktop top bar for an app whose primary navigation runs across the top: brand, current-aware nav links, a global search slot and account actions on one sticky row. Shown from lg (or at every width), on the page, rail, ink or brand surface.",
	status: "stable",
	keywords: [
		"top bar",
		"topbar",
		"top nav",
		"top navigation",
		"desktop header",
		"app header",
		"app bar",
		"navbar",
		"horizontal navigation",
		"global search",
		"team switcher",
		"chrome",
	],
	usage: {
		description:
			"Use TopBar when a product's primary navigation runs across the top on desktop: a few areas, a global search and the account on one row, as banks and payment tools do. Pass it to AppShell's `header` slot. Below lg, AppHeader is the bar and BottomNav carries the destinations; put both beside it, or set visibility=\"always\" to keep this bar's brand and actions on a phone too. Choose Sidebar instead when there are more than about seven areas, or when they nest. Use NavigationMenu for a marketing site's header and WorkspaceBar for a tool's chrome.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Give every destination in the nav a place in a BottomNav. The nav and search slots are hidden below lg at either visibility, so without one a phone has no way to move between areas.",
			},
			{
				guidance: "do",
				description:
					"Pick the surface to suit the product: page for the quietest frame, rail to match a Sidebar, ink or brand when the bar carries the identity. The links, ghost buttons and search trigger inside re-ink themselves.",
			},
			{
				guidance: "do",
				description:
					"Order the actions from general to personal, with the account or team menu last, and keep them to icon buttons plus at most one filled action.",
			},
			{
				guidance: "dont",
				description:
					"Do not put a desktop bar in AppHeader. AppHeader is hidden from lg, so the bar disappears on the screens it was made for. TopBar is the desktop bar.",
			},
			{
				guidance: "dont",
				description:
					"Do not repeat the same destinations in a TopBar and a Sidebar. With both, the bar holds the product's areas and the rail holds the pages of the current one.",
				instead: ["Sidebar"],
			},
			{
				guidance: "dont",
				description:
					"Do not put a page's own title, filters or actions in it. The bar stays across every route, so they would follow the user to pages where they mean nothing.",
				instead: ["PageHeader"],
			},
			{
				guidance: "dont",
				description:
					"Do not use TopBarLink to switch views inside one page. It is a link with aria-current, not a tab with a panel.",
				instead: ["Tabs"],
			},
		],
		anatomy: [
			{ name: "TopBar", required: true, description: "The sticky <header>: brand, nav, search and actions slots on one row." },
			{ name: "TopBarBrand", required: false, description: "The mark and product name, usually a link home." },
			{ name: "TopBarNav", required: false, description: "The labelled <nav>. Scrolls sideways under an edge fade if the links outgrow the row." },
			{ name: "TopBarLink", required: false, description: "One destination, with the current state." },
		],
	},
	related: {
		components: ["AppShell", "AppHeader", "BottomNav", "Sidebar", "NavigationMenu", "CommandMenu", "PageHeader", "Workspace"],
		patterns: ["DashboardPage"],
	},
	props: [
		{ name: "brand", type: "ReactNode", description: "The product's mark and name, usually TopBarBrand. A team or account switcher can follow it in the same slot." },
		{ name: "nav", type: "ReactNode", description: "Primary navigation: a TopBarNav of TopBarLinks. Shown from lg only; below it the destinations belong in a BottomNav." },
		{ name: "search", type: "ReactNode", description: "The global search trigger, usually <CommandMenuTrigger size=\"sm\">. Fills a fixed-width column before the actions, from lg only. For search as an icon, or search on a phone, put a Button in actions." },
		{ name: "actions", type: "ReactNode", description: "Trailing slot: notifications, help, the account or team menu." },
		{
			name: "surface",
			type: '"page" | "rail" | "ink" | "brand"',
			default: '"page"',
			description:
				"What the bar is painted on; everything inside inks against it. \"page\": the page's own surface. \"rail\": the theme's --sidebar-* set, as Sidebar uses. \"ink\": the theme's dark surface in light and dark mode (a dark island, so menus opened from it are dark too). \"brand\": primary, with primary-foreground as the ink; the current link inverts so it keeps the pair's contrast.",
		},
		{ name: "divided", type: "boolean", default: "true", description: "The hairline under the bar. Turn it off when the content below should run on from the bar." },
		{
			name: "visibility",
			type: '"desktop" | "always"',
			default: '"desktop"',
			description:
				"\"desktop\" shows the bar from lg; pair it with an AppHeader for smaller screens. \"always\" shows it at every width, with the brand and actions only below lg, so no AppHeader is needed.",
		},
		{
			name: "motion",
			type: '"full" | "subtle" | "off"',
			default: '"full"',
			description: "How much motion the bar uses. subtle drops the current-page glide, off stills it. It never overrides a reader's reduce-motion setting.",
		},
	],
	subcomponents: [
		{
			name: "TopBarBrand",
			type: "{ label: ReactNode; mark?: ReactNode; render?: useRender.RenderProp } + div props",
			description: "The mark (24px) and product name. render makes it the link home, e.g. render={<Link to=\"/\" />}.",
		},
		{
			name: "TopBarNav",
			type: '{ "aria-label"?: string } + nav props',
			description: "The nav landmark, named \"Primary\" unless aria-label says otherwise. Holds TopBarLinks and the one fill that glides to the current link.",
		},
		{
			name: "TopBarLink",
			type: "{ active?: boolean; render?: useRender.RenderProp } + anchor props",
			description: "One destination. active applies the current fill and aria-current=\"page\". An <a href> by default; render={<Link to=\"/payments\" />} uses your router. A count goes in the children, after the text.",
		},
	],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "The bar is the app's frame, present from first paint. Animating it in on a route change would look like the app restarting.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "TopBarLink",
			why: "The hover fill and ink ease, so crossing the row reads as the pointer travelling rather than links flashing.",
		},
		{
			slot: "transition",
			recipe: "motion-glide",
			part: "TopBarNav",
			why: "The current-page fill is one element that travels to the new link, so a page change reads as the marker moving. It lands in place on first paint, and each link keeps its own fill as the server-render fallback. Expressive: subtle moves it at once.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "Navigation has no working state of its own. A slow route shows its pending state in the page that is loading.",
		},
	],
	a11y: [
		"Renders a <header>, and TopBarNav a <nav> named \"Primary\". Give each nav landmark on the page a different name.",
		"The current link carries aria-current=\"page\"; the fill is not the only cue.",
		"Links and actions are ordinary tab stops in reading order: brand, nav, search, actions. AppShell's skip link comes before them and lands main below the sticky bar.",
		"On the brand surface nothing is muted at rest, because a theme guarantees contrast on primary for its full foreground only.",
	],
	tokensUsed: [
		"background",
		"foreground",
		"muted",
		"muted-foreground",
		"accent",
		"accent-foreground",
		"border",
		"ring",
		"primary",
		"primary-mark",
		"primary-text",
		"primary-foreground",
		"sidebar",
		"sidebar-foreground",
		"sidebar-accent",
		"sidebar-accent-foreground",
		"sidebar-border",
		"sidebar-ring",
	],
	examples: [
		{
			label: "Top-bar app, desktop and phone",
			code: `<AppShell
  header={
    <>
      <TopBar
        brand={<TopBarBrand mark={<Icon name="bank" />} label="Ledger" render={<Link to="/" />} />}
        nav={
          <TopBarNav aria-label="Primary">
            <TopBarLink active render={<Link to="/" />}>Home</TopBarLink>
            <TopBarLink render={<Link to="/payments" />}>Payments</TopBarLink>
            <TopBarLink render={<Link to="/cards" />}>Cards</TopBarLink>
          </TopBarNav>
        }
        search={<CommandMenuTrigger size="sm" onOpen={() => setSearchOpen(true)} />}
        actions={
          <>
            <Button variant="ghost" size="icon" aria-label="Notifications"><Icon name="bell" /></Button>
            <Avatar size="sm" fallback="NO" alt="Nadia Osei" />
          </>
        }
      />
      <AppHeader title="Ledger" actions={<Avatar size="sm" fallback="NO" alt="Nadia Osei" />} />
    </>
  }
  bottomNav={
    <BottomNav aria-label="Primary">
      <BottomNavItem icon={<Icon name="home" />} label="Home" showLabel active render={<Link to="/" />} />
      <BottomNavItem icon={<Icon name="transfer" />} label="Payments" showLabel render={<Link to="/payments" />} />
      <BottomNavItem icon={<Icon name="credit-card" />} label="Cards" showLabel render={<Link to="/cards" />} />
    </BottomNav>
  }
>
  <Page max="wide">
    <PageHeader title="Home" />
  </Page>
</AppShell>`,
		},
		{
			label: "One ink bar at every width",
			code: `<TopBar
  surface="ink"
  visibility="always"
  brand={<TopBarBrand mark={<Icon name="gem" />} label="Relay" render={<Link to="/" />} />}
  nav={
    <TopBarNav aria-label="Primary">
      <TopBarLink render={<Link to="/deals" />}>Deals</TopBarLink>
      <TopBarLink active render={<Link to="/people" />}>People</TopBarLink>
    </TopBarNav>
  }
  actions={
    <Menu>
      <MenuTrigger render={<Button variant="ghost" size="sm">Relay Inc.<Icon name="chevron-down" /></Button>} />
      <MenuContent align="end">
        <MenuItem>Switch team</MenuItem>
        <MenuItem>Sign out</MenuItem>
      </MenuContent>
    </Menu>
  }
/>`,
		},
		{
			label: "Areas across the top, pages down the side",
			code: `// AppShell publishes the bar's height, so the Sidebar sticks below it.
<AppShell
  header={
    <TopBar
      visibility="always"
      brand={<TopBarBrand label="Harbor" render={<Link to="/" />} />}
      nav={
        <TopBarNav aria-label="Areas">
          <TopBarLink active render={<Link to="/billing" />}>Billing</TopBarLink>
          <TopBarLink render={<Link to="/reports" />}>Reports</TopBarLink>
        </TopBarNav>
      }
    />
  }
  sidebar={
    <Sidebar surface="page">
      <SidebarNav aria-label="Billing">
        <SidebarItem label="Invoices" active render={<Link to="/billing/invoices" />} />
        <SidebarItem label="Subscriptions" render={<Link to="/billing/subscriptions" />} />
      </SidebarNav>
    </Sidebar>
  }
  bottomNav={
    <BottomNav aria-label="Areas">
      <BottomNavItem icon={<Icon name="receipt" />} label="Billing" showLabel active render={<Link to="/billing" />} />
      <BottomNavItem icon={<Icon name="chart" />} label="Reports" showLabel render={<Link to="/reports" />} />
    </BottomNav>
  }
>
  <Page max="wide">
    <PageHeader title="Invoices" />
  </Page>
</AppShell>`,
		},
	],
}
