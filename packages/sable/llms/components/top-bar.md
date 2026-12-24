# TopBar

**Status:** stable

Desktop top bar for an app whose primary navigation runs across the top: brand, current-aware nav links, a global search slot and account actions on one sticky row. Shown from lg (or at every width), on the page, rail, ink or brand surface.

**Keywords:** top bar, topbar, top nav, top navigation, desktop header, app header, app bar, navbar, horizontal navigation, global search, team switcher, chrome

## Usage

Use TopBar when a product's primary navigation runs across the top on desktop: a few areas, a global search and the account on one row, as banks and payment tools do. Pass it to AppShell's `header` slot. Below lg, AppHeader is the bar and BottomNav carries the destinations; put both beside it, or set visibility="always" to keep this bar's brand and actions on a phone too. Choose Sidebar instead when there are more than about seven areas, or when they nest. Use NavigationMenu for a marketing site's header and WorkspaceBar for a tool's chrome.

### Best practices

- Do: Give every destination in the nav a place in a BottomNav. The nav and search slots are hidden below lg at either visibility, so without one a phone has no way to move between areas.
- Do: Pick the surface to suit the product: page for the quietest frame, rail to match a Sidebar, ink or brand when the bar carries the identity. The links, ghost buttons and search trigger inside re-ink themselves.
- Do: Order the actions from general to personal, with the account or team menu last, and keep them to icon buttons plus at most one filled action.
- Don't: Do not put a desktop bar in AppHeader. AppHeader is hidden from lg, so the bar disappears on the screens it was made for. TopBar is the desktop bar.
- Don't: Do not repeat the same destinations in a TopBar and a Sidebar. With both, the bar holds the product's areas and the rail holds the pages of the current one. → use **Sidebar**
- Don't: Do not put a page's own title, filters or actions in it. The bar stays across every route, so they would follow the user to pages where they mean nothing. → use **PageHeader**
- Don't: Do not use TopBarLink to switch views inside one page. It is a link with aria-current, not a tab with a panel. → use **Tabs**

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| TopBar | yes | The sticky <header>: brand, nav, search and actions slots on one row. |
| TopBarBrand | no | The mark and product name, usually a link home. |
| TopBarNav | no | The labelled <nav>. Scrolls sideways under an edge fade if the links outgrow the row. |
| TopBarLink | no | One destination, with the current state. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| TopBarBrand | { label: ReactNode; mark?: ReactNode; render?: useRender.RenderProp } + div props | The mark (24px) and product name. render makes it the link home, e.g. render={<Link to="/" />}. |
| TopBarNav | { "aria-label"?: string } + nav props | The nav landmark, named "Primary" unless aria-label says otherwise. Holds TopBarLinks and the one fill that glides to the current link. |
| TopBarLink | { active?: boolean; render?: useRender.RenderProp } + anchor props | One destination. active applies the current fill and aria-current="page". An <a href> by default; render={<Link to="/payments" />} uses your router. A count goes in the children, after the text. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| brand | ReactNode | — | The product's mark and name, usually TopBarBrand. A team or account switcher can follow it in the same slot. |
| nav | ReactNode | — | Primary navigation: a TopBarNav of TopBarLinks. Shown from lg only; below it the destinations belong in a BottomNav. |
| search | ReactNode | — | The global search trigger, usually <CommandMenuTrigger size="sm">. Fills a fixed-width column before the actions, from lg only. For search as an icon, or search on a phone, put a Button in actions. |
| actions | ReactNode | — | Trailing slot: notifications, help, the account or team menu. |
| surface | "page" \| "rail" \| "ink" \| "brand" | "page" | What the bar is painted on; everything inside inks against it. "page": the page's own surface. "rail": the theme's --sidebar-* set, as Sidebar uses. "ink": the theme's dark surface in light and dark mode (a dark island, so menus opened from it are dark too). "brand": primary, with primary-foreground as the ink; the current link inverts so it keeps the pair's contrast. |
| divided | boolean | true | The hairline under the bar. Turn it off when the content below should run on from the bar. |
| visibility | "desktop" \| "always" | "desktop" | "desktop" shows the bar from lg; pair it with an AppHeader for smaller screens. "always" shows it at every width, with the brand and actions only below lg, so no AppHeader is needed. |
| motion | "full" \| "subtle" \| "off" | "full" | How much motion the bar uses. subtle drops the current-page glide, off stills it. It never overrides a reader's reduce-motion setting. |

## Tokens used

`background`, `foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `border`, `ring`, `primary`, `primary-mark`, `primary-text`, `primary-foreground`, `sidebar`, `sidebar-foreground`, `sidebar-accent`, `sidebar-accent-foreground`, `sidebar-border`, `sidebar-ring`

## Motion

- **arrival** · Root · _no motion_ — The bar is the app's frame, present from first paint. Animating it in on a route change would look like the app restarting.
- **response** · TopBarLink · `motion-interactive` — The hover fill and ink ease, so crossing the row reads as the pointer travelling rather than links flashing.
- **transition** · TopBarNav · `motion-glide` — The current-page fill is one element that travels to the new link, so a page change reads as the marker moving. It lands in place on first paint, and each link keeps its own fill as the server-render fallback. Expressive: subtle moves it at once.
- **activity** · Root · _no motion_ — Navigation has no working state of its own. A slow route shows its pending state in the page that is loading.

## Accessibility

- Renders a <header>, and TopBarNav a <nav> named "Primary". Give each nav landmark on the page a different name.
- The current link carries aria-current="page"; the fill is not the only cue.
- Links and actions are ordinary tab stops in reading order: brand, nav, search, actions. AppShell's skip link comes before them and lands main below the sticky bar.
- On the brand surface nothing is muted at rest, because a theme guarantees contrast on primary for its full foreground only.

## Related

- Components: AppShell, AppHeader, BottomNav, Sidebar, NavigationMenu, CommandMenu, PageHeader, Workspace
- Patterns: DashboardPage

## Examples

### Top-bar app, desktop and phone

```tsx
import { AppHeader, AppShell, Avatar, BottomNav, BottomNavItem, Button, CommandMenuTrigger, Icon, Page, PageHeader, TopBar, TopBarBrand, TopBarLink, TopBarNav } from "@sableui/react"
// <Link> = your router's link (react-router, next/link, @tanstack/router, …)

<AppShell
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
</AppShell>
```

### One ink bar at every width

```tsx
import { Button, Icon, Menu, MenuContent, MenuItem, MenuTrigger, TopBar, TopBarBrand, TopBarLink, TopBarNav } from "@sableui/react"
// <Link> = your router's link (react-router, next/link, @tanstack/router, …)

<TopBar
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
/>
```

### Areas across the top, pages down the side

```tsx
import { AppShell, BottomNav, BottomNavItem, Icon, Page, PageHeader, Sidebar, SidebarItem, SidebarNav, TopBar, TopBarBrand, TopBarLink, TopBarNav } from "@sableui/react"
// <Link> = your router's link (react-router, next/link, @tanstack/router, …)

// AppShell publishes the bar's height, so the Sidebar sticks below it.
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
</AppShell>
```
