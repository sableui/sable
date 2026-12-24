# Task: building a tool (workspace register)

An editor, a canvas app, a console, or a records workspace (an issue tracker, a
support queue, a pipeline): anything whose primary interaction is *operating on
something* rather than reading and navigating.

If the primary interaction is reading down a page, you want
[building-a-page.md](./building-a-page.md): a dashboard that scrolls is a page with
dense content. A tracker or inbox where people work through records one at a time,
with the selected one open beside the list, is a workspace.

## The core

- **Decide how it is operated before choosing panels:** the operator's main task,
  what is selected and how they move between things, the most frequent actions, and
  what gives way in a narrow window. Editorial motion and display type do not carry
  over to a surface used all day.
- **Start a records workspace from `TrackerPage`** (`sable pattern TrackerPage
  --skeleton`). An editor or canvas starts from `Workspace`, `PanelGroup`, `Panel`
  and `WorkspaceCanvas`.
- **`Workspace` sets the density.** Every control inside reads the compact ladder
  (`size="md"` is 32px here, 40px on a page), menus and popovers included. Do not
  size them one by one. Dialogs and sheets go back to page size on purpose.
- **Dense is row height and register, not smaller type.** Leave `type-base` alone
  ([setting-a-direction.md](./setting-a-direction.md), "Put it where the build can
  read it"). Chrome text takes the `text-ui-*` tiers; anything read in sentences
  goes in `<Density value="comfortable">`.
- **Use the workspace parts:** `PanelSection` and `PropertyRow` rather than a Card,
  `ScrubField` rather than NumberField, `Tree`, `StatusBar`, `SidebarAccount`, one
  `DataTable groupBy` rather than a table per group.
- **One inspector, rendered once:** `Panel narrow="sheet"` docks on a desktop and
  becomes a sheet on a phone.

What strong lists, records and queues do is in
[designing-an-app.md](./designing-an-app.md); its core applies here too.

## When to read the rest

- **The shell**: writing the frame.
- **A records workspace**: a tracker, support queue or pipeline.
- **What you will need, and what to avoid reaching for**: choosing the part for a
  panel, a property, a view switch or the account.
- **Menus, selects and popovers adapt on their own**: before sizing a popup.
- **The traps, all of which have shipped**: before a canvas, dragging, a tree or
  nested scrolling.
- **Verify**: before the first review.
- **Read next**: the reference pages behind these parts.

## The shell

```tsx
<Workspace                                   {/* h-dvh, sets data-density="compact" */}
  toolbar={<WorkspaceBar>…</WorkspaceBar>}
  statusBar={<StatusBar>…</StatusBar>}
>
  <PanelGroup>
    <Panel label="Layers" width={leftWidth}>…</Panel>
    <PanelResizer side="left" width={leftWidth} onWidthChange={setLeftWidth}
                  label="Resize layers panel" />
    <WorkspaceCanvas>{/* the work surface — clips, never scrolls */}</WorkspaceCanvas>
  </PanelGroup>
</Workspace>
```

Every slot is optional; the body is always the one growing row. A bar that
belongs to one column (a list's breadcrumbs and view switch, with the inspector
running the full height beside it, as in Linear) is a `WorkspaceBar` placed first
inside that column, not the `toolbar` slot.

`Workspace` sets the compact density scope for its whole subtree. Nothing
hardcodes a height: every control reads `--control-*`, so the same
`<Button size="md">` is 40px on a page and 32px here. A `Dialog` opened from
inside resets to comfortable, because a modal is a page-register surface even
when a tool launched it.

## A records workspace

The shape of an issue tracker, a support queue or a CRM pipeline. Every piece
below exists, so the build is composition; `sable pattern TrackerPage
--skeleton` has the whole tree.

```tsx
<Workspace statusBar={<StatusBar>…</StatusBar>} bottomNav={<BottomNav>…</BottomNav>}>
  <PanelGroup>
    <Panel label="Navigation" width={220} narrow="sheet" side="left"
           open={narrow ? navOpen : true} onOpenChange={setNavOpen} scroll={false}>
      <Sidebar variant="inline">
        <SidebarHeader><SidebarBrand mark={…} label="Studio" />{search}</SidebarHeader>
        <SidebarNav>
          <SidebarItem icon={…} label="Inbox" badge={…} />
          <SidebarGroup label="Workspace">{items}</SidebarGroup>
        </SidebarNav>
        <SidebarFooter>
          <Menu>
            <MenuTrigger render={<SidebarAccount avatar={<Avatar size="2xs" … />} label="Emma Lee" detail="Studio" />} />
            <MenuContent side="top" align="start">{settings, appearance, sign out}</MenuContent>
          </Menu>
        </SidebarFooter>
      </Sidebar>
    </Panel>
    <WorkspaceCanvas className="flex flex-col">
      <WorkspaceBar><Breadcrumbs>…</Breadcrumbs></WorkspaceBar>
      <Tabs defaultValue="issues" className="flex min-h-0 flex-1 flex-col">
        <WorkspaceBar><TabsList variant="pill">…</TabsList></WorkspaceBar>
        <TabsPanel value="issues">
          {filters}
          <DataTable groupBy={(r) => r.status} groups={…} isRowSelected={…} onRowClick={…} />
        </TabsPanel>
        <TabsPanel value="overview">…</TabsPanel>
      </Tabs>
    </WorkspaceCanvas>
    <Panel label="Details" width={320} narrow="sheet" open={selected != null}
           onOpenChange={(o) => !o && setSelected(null)} scroll={false}>
      <PanelSection title="Properties"><PropertyRow label="Status">…</PropertyRow></PanelSection>
    </Panel>
  </PanelGroup>
</Workspace>
```

The decisions that keep it one system:

- **One grid down the rail.** SidebarBrand, SidebarItem, SidebarGroup and
  SidebarAccount share the icon and label columns, and inside the compact scope
  they take 32px rows on their own. Do not drop SideNav, an Entity or a stack of
  ghost Buttons into the rail: each brings its own insets.
- **The account is one row and a menu.** Settings, appearance (light, dark,
  system) and sign-out go in the SidebarAccount's menu, not in a Settings button
  above it or a badge beside it. Its detail line ("Studio · Demo") carries what a
  badge would.
- **One table, grouped.** Rows grouped by state are one `DataTable` with
  `groupBy`: one header, columns that line up, a count and an add action per
  group. Not one table per group inside Collapsibles.
- **The inspector renders once.** `Panel narrow="sheet"` docks it on a desktop
  and makes it a Sheet below `lg`. Not a media-query hook plus a second copy in a
  Sheet. The nav rail does the same from the left, and fills its sheet.
- **Reading inside the tool is page-sized.** An overview, a description, notes or
  a docs tab goes in `<Density value="comfortable">`, or its prose renders at the
  11px chrome tier.
- **Tabs when each option has its own panel; a segmented ToggleGroup when it
  redraws the same one.** Issues and Overview are two views: put `Tabs` around
  the bar and the content, `TabsList variant="pill"` in the bar, and one
  `TabsPanel` per tab. List or Board, or grouping by Status or Assignee, changes
  how the same records are drawn: use `<ToggleGroup appearance="segmented">`,
  with no panels. `sable lint` rejects a `TabsList` with no `TabsPanel`
  (`tabs-without-panels`). The board view itself is `Board`, `BoardColumn` and
  `BoardCard`: it owns drag, keyboard moves, announcements and focus, and you draw
  the card. Put `BoardMoveItems` in each card's menu so a move never needs a drag.
  In a bar the pill fill takes the compact
  `--button-radius`, about 5px. Underline tabs are the page-section idiom.
- **Reading text in an inspector is page-sized too.** A description or a
  comment goes in `<Density value="comfortable">` at `text-body-sm`.
- **Ship both modes, and a way to switch.** The look is a preset with light and
  dark; SableThemeProvider applies it, and the account menu or a Settings dialog
  holds the mode switch.
- **"Compact and technical" is density, not a smaller `type-base`.** The Workspace
  scope already gives 32px controls and 11 to 12px chrome type. Choose row heights
  per table; for 13px rows in the chrome, the preset's `type-ui-*` tokens are in
  [setting-a-direction.md](./setting-a-direction.md), "Put it where the build can
  read it".
- **State has a shape.** A status with more than on and off (partly done, in
  review) can be an app-owned glyph, but give it a label (`role="img"`,
  `aria-label`) and colour it from the palette (`var(--yellow-500)`) so it
  follows the mode.

## What you will need, and what to avoid reaching for

| you want | use | NOT |
|---|---|---|
| a property grid | `PanelSection` + `PropertyRow` / `PropertyPair` | `Card` — in 240px it spends its border and inset on nothing |
| a numeric property | `ScrubField` | `NumberField` — its two steppers put a ~112px floor on a ~44px slot |
| a numeric property with two bounds (opacity, strength) | `SliderField size="xs"` | a `Slider` beside a `ScrubField`: two controls and a 6px rail for one number |
| a layers / object list | `Tree`, with `selectionFollowsFocus` when the arrows should select | a hand-nested list — no selection model or keyboard; ArrowUp/Down handled on each row |
| the app's menus (File, Edit, View) | `Menubar` + `MenubarTrigger`, items with `shortcut` | one `Menu` per title side by side — ←/→ never leave the open menu |
| an empty panel section | `TreeEmpty` | `EmptyState` — `px-6 py-12` around a `size-12` disc |
| a colour property | `ColorField` | `<input type="color">` — OS dialog, ignores the theme, wrong size |
| ambient document facts | `StatusBar` | a toolbar — status is glanced at, not operated |
| chrome typography | `text-ui-md` / `-sm` / `-body` / `-section` / `-micro` / `-num` | `text-body-*` — page tiers, ~1/3 too large here |
| a title in a panel | `text-title-lg` (14px `text-ui-title` in compact) | a heading tier, or a page-tier override on `:root` |
| a top bar over one column | `WorkspaceBar` first in the column, with `Breadcrumbs` | a hand-built `<header>` with `/` spans |
| nav groups in a rail | `SidebarGroup` | `SideNav` + `SideNavGroup` — another set of columns |
| the account at the foot of a rail | `SidebarAccount` as a `MenuTrigger` | an Entity + a Settings Button + a Badge |
| views with their own content, in a bar | `Tabs` + `TabsList variant="pill"` + a `TabsPanel` each | underline tabs, a `TabsList` without panels |
| the same records drawn another way | `ToggleGroup appearance="segmented"` | Tabs, a hand-built segmented row |
| rows grouped by state | `DataTable groupBy` + `groups` | a DataTable per group in Collapsibles |
| a date property | `DatePicker size="xs"` | `<input type="date">` — OS format, wrong size |
| a person in a row | `Avatar size="2xs"` / `"xs"`, `AvatarGroup` for several | a class on Avatar to shrink it |
| a project or workspace mark | `Avatar shape="square" tone="…"` | a tinted `<span>` |
| an inspector on a phone | `Panel narrow="sheet"` | a media-query hook and a second render in a Sheet |
| a reading tab | `<Density value="comfortable">` | prose in chrome tiers |

## Menus, selects and popovers adapt on their own

`Menu`, `Select`, `Popover`, `Tooltip` and `ContextMenu` pick up the workspace's
density automatically — including **across the portal**. Their popups mount at
the document root, so CSS could never reach them; they re-apply `data-density`
from React context instead.

**Do not size them per call site.** That was necessary before v0.41 — Glitch
carried 14 such overrides and had them inconsistent — and it is now drift.

A **modal** is deliberately different: `Dialog`, `Sheet` and
`DestructiveActionModal` stay page-register even when a tool opens them, because
a modal is its own surface rather than part of the control that opened it.

## The traps, all of which have shipped

- **A portaled surface still fires your canvas's pointer handlers.** Every Sable
  popup — `Dialog`, `Menu`, `Select`, `Popover`, `Tooltip`, `ContextMenu` —
  portals to `document.body`. But React propagates events through the **component
  tree, not the DOM tree**, so if the component that renders your canvas also
  renders the dialog, every press inside that dialog re-enters your pan/drag/
  marquee handler.

  The symptom is specific and misleading: **pointerdown-driven controls work while
  click-driven ones do not.** A combobox opens (pointerdown) but you cannot pick
  an option (click); buttons, switches and Cancel are dead; typing and Escape are
  fine. That is a global handler calling `setPointerCapture` on pointerdown, which
  retargets `pointerup` away from the button, so the browser never synthesises a
  `click`. Nothing is prevented and nothing errors — it reads exactly like a
  broken component.

  Guard by **containment in your own surface**, not by a marker on ancestors:

  ```tsx
  // ✗ walks DOM ancestors — a portaled popup's ancestors are <body>/<html>,
  //   so the marker is never found and the guard passes everything through
  if ((e.target as Element).closest("[data-no-pan]")) return

  // ✓ a pan is a press inside the thing being panned. Portals fail this by
  //   construction, and so does every future popup you have not written yet
  if (!viewportRef.current?.contains(e.target as Node)) return
  ```

  Test it with a popup **open over a live document**, not on an empty canvas — a
  disabled pan cannot exhibit the bug, so a green run there proves nothing.

- **`min-h-0` is the precondition for scrolling.** `overflow-y-auto` only
  activates if every flex ancestor can shrink. One missing `min-h-0` up the chain
  and the panel grows instead of scrolling — silently.
- **Never override a control height with a selector.** `[data-density] button {
  height: … }` loses to any equal-specificity utility. Redefine `--control-*` in a
  density scope instead. CI-enforced (`raw-control-height`).
- **Tree geometry has one invariant:** `--tree-indent` must equal
  `--tree-column`. A smaller step puts a child's content LEFT of its parent's and
  the nesting reads inverted. Use `treeIndent(depth)`; never hand-write an inset.
- **No pills in chrome.** The compact scope flattens `--button-radius` to ~5px —
  one of two page-register rules the workspace register deliberately reverses.
  `TabsList variant="pill"` takes that radius too, so in a bar it is a segment.
- **Drag with window listeners, not `setPointerCapture`.** Capture throws for an
  inactive pointer id and the throw aborts the handler mid-gesture, silently.
- **An unmapped `<Icon name>` renders nothing.** A development build warns and
  names the nearest names, and Lucide or Heroicons spellings resolve, but check
  with `sable icon <name>` before you write one, through a wrapper too.

## Verify

Lint, types and tests as for any page
([building-a-page.md](./building-a-page.md), "Verify"). Then measure in the
browser. Every number in the workspace register came from measuring Figma and Paper
in-page, and every register bug found so far was found by reading computed values,
not by looking at a screenshot.

Also complete a real flow with a live document, by keyboard, in a narrow viewport
and with reduced motion ([reviewing-a-design.md](./reviewing-a-design.md) has how to
record it).

## Read next

- `DESIGN.md → Registers` — doctrine, measured numbers, the two reversals
- `sable pattern TrackerPage --skeleton` — the records workspace, whole
- `llms/components/workspace.md`, `panel-group.md`, `panel-section.md`,
  `sidebar.md`, `data-table.md`, `tree.md`, `scrub-field.md`, `status-bar.md`,
  `color-field.md`
- `llms/reference/token-intent.md` — which token to reach for
