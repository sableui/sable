# AppShell

**Status:** stable

The application frame: slots for status banners, a mobile header, a desktop sidebar, main content, a mobile bottom nav, a persistent dock (a now-playing or call bar), and floating overlays — plus a built-in skip link and #main-content target.

**Keywords:** app shell, layout, frame, sidebar, header, bottom nav, mobile, banners, main, dock, player bar, now playing, persistent, inset, inset frame, floating panel, rounded content, scroll container

## Usage

Use AppShell as the outer product frame for authenticated or app-like experiences. It coordinates responsive chrome slots and guarantees a skip link plus main landmark; put route content inside the children and let TopBar, AppHeader, Sidebar, BottomNav, and Banner own their own semantics.

### Best practices

- Do: Use AppShell once around the route tree or major app area so the skip link and main landmark stay stable.
- Do: Pass app-wide outage or status messages through banners so they remain above the frame.
- Do: Use Region inside the main content to choose each route's reading width.
- Do: Wrap EVERY return of a route in its own Page or Region — including early returns for loading, empty and error states. AppShell's <main> deliberately carries no padding (it is a frame, and padding belongs to the region that chose the width), so a route that returns a bare spinner or error renders flush against the chrome. This is the most common conversion bug: the happy path gets a Page, the three early returns do not.
- Do: Use frame="inset" for dense, multi-pane product apps — a CRM, an issue tracker, an AI workspace — where framing the content as one raised panel on the rail's ground helps it read as the workspace and the rail as chrome. Keep the Sidebar on surface="rail" so its tint is the ground. Inset moves the page scroll from the window to <main id="main-content"> on desktop: point scroll listeners, scroll restoration and scroll-to-top at that element, not window.
- Don't: Nest AppShell inside route cards or panels. It is page chrome, not local content.
- Don't: Wrap a route in its own h-full overflow-y-auto box inside an inset shell. main is already the page's scroll container; a second one traps the scrollbar inside a smaller box and breaks sticky headers and the skip link's scroll target. Scroll a genuinely separate pane (a list beside a detail view) with Scroller. → use **Scroller**
- Don't: Combine frame="inset" with a full-width header bar above the rail. The inset ground is the rail running the full height of the window; a bar across the top cuts it off. Use the flush frame with Sidebar surface="page" for that layout.
- Don't: Put a desktop bar in AppHeader. AppHeader is mobile only and hides itself at lg, so the bar vanishes on desktop. A product with its navigation across the top passes TopBar to the header slot, beside an AppHeader for phones. → use **TopBar**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| Banners | no | Full-width app status messages rendered above the shell. |
| Header | no | Top chrome: AppHeader on a phone, TopBar on desktop, or both in a fragment. |
| Sidebar | no | Desktop navigation chrome, usually Sidebar. |
| Main | yes | The route content landmark with id main-content. With frame="inset", from lg it is a rounded, bordered panel that scrolls inside itself. |
| Bottom nav | no | Mobile fixed navigation with reserved bottom space. |
| Dock | no | Persistent bottom chrome that outlives routes — a now-playing bar, a call bar. Sticky above the bottom nav; the desktop Sidebar shortens to clear it. |
| Aside | no | A panel beside the page that stays open while a person works: a play queue, a conversation. AppShellAside, docked where there is room and a Sheet where there is not. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| AppShellAside | { open: boolean; onOpenChange: (open: boolean) => void; title: ReactNode; dockFrom?: "sm" \| "md" \| "lg" \| "xl" \| "2xl"; closeLabel?: string; children?: ReactNode } + <aside> props | The panel for the `aside` slot, with its heading and close button. Docked from `dockFrom` (xl by default) it narrows the page and leaves focus where it was; below, the same content is a Sheet. Narrowing the window past the breakpoint closes it, since a docked panel must not become a modal nobody opened; start it closed on a small screen for the same reason. Each form mounts its own children, so keep state worth keeping above it. --app-shell-aside-width sets the docked width (20rem). className, style, ref and the other attributes go to whichever panel is mounted, the <aside> or the Sheet; only role stays with the <aside>, since the Sheet has to remain a dialog. Put aria-expanded on the button that toggles it. |
| SkipLink | ComponentProps<"a"> | AppShell's skip link on its own, for a layout that is not an AppShell (a storefront with a top header). Put it first in the body and give the page's <main> the matching id: `<SkipLink />` then `<main id="main-content" tabIndex={-1}>`. `href` defaults to #main-content, the label to "Skip to content". |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| banners | ReactNode | — | Full-width status banners pinned in flow above the frame (offline / chain-down). |
| header | ReactNode | — | Top chrome above the body row. AppHeader is the mobile bar and hides itself at lg; TopBar is the desktop one. Pass both in a fragment for a top-bar app. Pass TopBar directly, not in a wrapper element: the shell publishes its height as --top-bar-height, which the app Sidebar sticks below. |
| sidebar | ReactNode | — | Desktop side navigation (e.g. Sidebar); expected to hide itself below lg. Leading column of the body row. |
| bottomNav | ReactNode | — | Mobile bottom navigation (e.g. BottomNav); fixed to the bottom edge. main reserves space for it. |
| dock | ReactNode | — | Persistent chrome kept on screen across routes (a now-playing bar, an active-call bar, an upload tray). Full width, sticky to the bottom edge and above bottomNav on mobile; its height is published as --dock-height and the app Sidebar subtracts it. In flow, so main needs no reserved space. The contents paint their own surface and top border, and name themselves (e.g. <section aria-label="Player">). Mount AppShell in a layout that survives navigation, or the playback restarts. |
| aside | ReactNode | — | A panel beside the page: an AppShellAside. It docks at the end of the body row from its breakpoint, clears the dock and the top bar, and is a Sheet below it. In an inset shell it is a second raised panel. |
| overlays | ReactNode | — | Floating overlays — a message launcher, FAB, or modal mount points. |
| frame | "flush" \| "inset" | "flush" | How the desktop frame (lg and up) holds the content; below lg both are the same mobile layout with page scroll. "flush": main sits on the page beside the rail and the document scrolls. "inset": the shell fills the viewport and paints the shell-ground token (one step off the rail's surface, tunable with --theme-shell-ground) behind the rail and around the panel; main becomes a rounded-lg panel with a hairline border and shadow-sm, inset by a spacing step from the window edges, that scrolls inside itself (scrollbar-quiet) while the rail stays put. The Sidebar in the sidebar slot drops its right border and fills the row. main stays the #main-content focus target (tabIndex -1 in both frames, so the skip link lands focus in the scroller) and the inline-size query container; sticky children stick to the panel's top; banners and the dock stay in flow, so the panel's bottom gap sits above a dock. With Sidebar surface="page" the ground is the page colour and the panel's border alone lifts it. |
| mainId | string | "main-content" | The id of the main landmark, which the built-in skip link targets. Change it when another shell on the page already uses main-content (a Workspace nested inside), so the ids do not collide. |
| skipLinkLabel | string | "Skip to content" | Text for the built-in skip link. |

## Tokens used

`background`, `foreground`, `primary`, `primary-foreground`, `sidebar`, `shell-ground`, `border`

## Accessibility

- Renders a skip link to #main-content as the first focusable element.
- Wraps content in a <main id="main-content"> landmark.
- Slot components own their own ARIA (nav landmarks, labels).
- The dock follows <main> in DOM order, so keyboard and screen-reader users reach the player after the page content, not before it.
- With frame="inset", <main> is the desktop scroll container and takes tabIndex -1: the skip link moves focus into it, so PageDown and the arrow keys scroll the content, without adding a tab stop.

## Related

- Components: AppHeader, TopBar, Sidebar, SideNav, BottomNav, Banner, PlayerBar, Queue, Sheet
- Patterns: DashboardPage, FeedPage, SettingsPage

## Examples

### A panel docked beside the page

```tsx
import { AppShell, AppShellAside, Button, Textarea, TopBar, TopBarBrand } from "@sableui/react"

function Shell({ children }) {
	const [open, setOpen] = useState(false)
	return (
		<AppShell
			header={
				<TopBar
					brand={<TopBarBrand label="Tidewater" render={<a href="/" />} />}
					actions={<Button variant="ghost" aria-expanded={open} onClick={() => setOpen(!open)}>Notes</Button>}
				/>
			}
			aside={
				<AppShellAside open={open} onOpenChange={setOpen} title="Notes">
					<Textarea aria-label="Notes" className="flex-1" />
				</AppShellAside>
			}
		>
			{children}
		</AppShell>
	)
}
```

### Full frame

```tsx
import { AppHeader, AppShell, Banner, BottomNav, BottomNavItem, Icon, PageHeader, Region, Sidebar, SidebarItem, SidebarNav } from "@sableui/react"
// <Link> = your router's link (react-router, next/link, @tanstack/router, …)

<AppShell
  banners={<Banner tone="warning">Sync is delayed — changes may be slow to appear.</Banner>}
  header={<AppHeader title="Studio" />}
  sidebar={
    <Sidebar>
      <SidebarNav>
        <SidebarItem icon={<Icon name="home" />} label="Home" active render={<Link to="/" />} />
        <SidebarItem icon={<Icon name="bell" />} label="Notifications" render={<Link to="/notifications" />} />
        <SidebarItem icon={<Icon name="gear" />} label="Settings" render={<Link to="/settings" />} />
      </SidebarNav>
    </Sidebar>
  }
  bottomNav={
    <BottomNav>
      <BottomNavItem icon={<Icon name="home" />} label="Home" active render={<Link to="/" />} />
      <BottomNavItem icon={<Icon name="bell" />} label="Alerts" render={<Link to="/notifications" />} />
    </BottomNav>
  }
>
  <Region max="feed">
    <PageHeader title="Home" description="Latest posts from people you follow." />
  </Region>
</AppShell>
```

### Inset frame

```tsx
import { AppHeader, AppShell, BottomNav, BottomNavItem, Button, Card, CardContent, Icon, Page, PageHeader, Sidebar, SidebarBrand, SidebarHeader, SidebarItem, SidebarNav, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@sableui/react"
// <Link> = your router's link (react-router, next/link, @tanstack/router, …)

<AppShell
  frame="inset"
  header={<AppHeader title="Pipeline" />}
  sidebar={
    <Sidebar>
      <SidebarHeader>
        <SidebarBrand mark={<Icon name="gem" variant="solid" />} label="Relay" render={<Link to="/" />} />
      </SidebarHeader>
      <SidebarNav>
        <SidebarItem icon={<Icon name="inbox" />} label="Inbox" render={<Link to="/inbox" />} />
        <SidebarItem icon={<Icon name="user" />} label="People" active render={<Link to="/people" />} />
        <SidebarItem icon={<Icon name="folder" />} label="Companies" render={<Link to="/companies" />} />
      </SidebarNav>
    </Sidebar>
  }
  bottomNav={
    <BottomNav>
      <BottomNavItem icon={<Icon name="inbox" />} label="Inbox" render={<Link to="/inbox" />} />
      <BottomNavItem icon={<Icon name="user" />} label="People" active render={<Link to="/people" />} />
      <BottomNavItem icon={<Icon name="folder" />} label="Companies" render={<Link to="/companies" />} />
    </BottomNav>
  }
>
  <Page max="wide" gap={4} className="py-6">
    <PageHeader
      title="People"
      description="Everyone in your pipeline, newest first."
      actions={<Button><Icon name="plus" />Add person</Button>}
    />
    <Card>
      <CardContent flush>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Company</TableHead>
              <TableHead numeric>Deals</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Ada Lovelace</TableCell>
              <TableCell>Northwind</TableCell>
              <TableCell numeric>4</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Grace Hopper</TableCell>
              <TableCell>Harbor Labs</TableCell>
              <TableCell numeric>2</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </Page>
</AppShell>
```

### SkipLink in a layout of your own

```tsx
import { Button, Icon, PageHeader, Region, SkipLink } from "@sableui/react"
// <Link> = your router's link (react-router, next/link, @tanstack/router, …)

<>
  <SkipLink />
  <header className="flex items-center justify-between px-(--page-inset) py-4">
    <Link to="/">Alder & Lune</Link>
    <Button variant="ghost" size="icon" aria-label="Search"><Icon name="search" /></Button>
  </header>
  <main id="main-content" tabIndex={-1}>
    <Region max="wide">
      <PageHeader title="Lighting" />
    </Region>
  </main>
</>
```

### Minimal (sidebar + content only)

```tsx
import { AppShell, Icon, PageHeader, Region, Sidebar, SidebarItem, SidebarNav } from "@sableui/react"
// <Link> = your router's link (react-router, next/link, @tanstack/router, …)

<AppShell
  sidebar={
    <Sidebar>
      <SidebarNav>
        <SidebarItem icon={<Icon name="home" />} label="Dashboard" active render={<Link to="/" />} />
      </SidebarNav>
    </Sidebar>
  }
>
  <Region max="wide">
    <PageHeader title="Dashboard" />
  </Region>
</AppShell>
```

### Route content width

```tsx
import { AppShell, Card, CardContent, CardHeader, CardTitle, Field, Icon, Input, PageHeader, Region, Sidebar, SidebarItem, SidebarNav } from "@sableui/react"

<AppShell sidebar={<Sidebar><SidebarNav><SidebarItem icon={<Icon name="home" />} label="Home" active /></SidebarNav></Sidebar>}><Region max="content"><PageHeader title="Settings" description="Manage account and workspace preferences." /><Card><CardHeader><CardTitle>Profile</CardTitle></CardHeader><CardContent><Field label="Display name"><Input defaultValue="Nova" /></Field></CardContent></Card></Region></AppShell>
```
