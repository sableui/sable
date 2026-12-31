# Task: keep the layout still while it loads and updates

A layout shift is content that moves when the person did not move it: the page
assembling itself in four jumps, a button sliding down just before the tap, a
row of text twitching as a number changes. It is the defect a developer never
sees, because their machine has a warm cache, a fast connection, the fonts
installed and data that returns in 40ms. Run this pass during the finish
checklist for any surface that loads data, images or web fonts, and in an audit.

Movement the person asked for, as they ask, is the interface responding: an
accordion opening, a row expanding, an item being added. It is a shift when
nothing they did explains it: data arriving, a font swapping, a banner
appearing, a response landing a second after the click.

## Rules

1. **Look at it slow and cold.** Throttle the network to slow 4G, disable the
   cache, and load each route at a phone width (390px) and a desktop width
   (1440px). A pass on a fast machine with a warm cache proves nothing.
2. **Fix the cause.** Every fix makes the final size known before the content
   arrives: reserved space, explicit dimensions, matched font metrics,
   fixed-width figures, a skeleton the size of the content. Never hide the page
   until it is ready, fade content in so the jump looks softer, or delay the
   render. A fade on content that moves is a slower jump.
3. **Do not stop at load.** The shifts that cause a wrong click happen later.
   Check each of these on every surface that has it:
   - Submit a form with errors. Does the message push the button down?
   - Press every button whose label changes (Save to Saving, Copy to Copied).
   - Let every counter, timer, price and relative time update.
   - Hover and select every tab and link. Does anything turn bold, gain a
     border or grow?
   - Open every dialog and menu. Does the page behind move sideways?
   - Filter, sort and paginate. Does the list collapse to a spinner and back?
   - Scroll to the end of an endless list and wait.
   - Leave the app open past a toast, a banner or a cookie notice.
4. **Measure, then watch.** The browser reports most shifts (the Layout
   Instability API, or the Layout Shifts track in a performance recording) with
   the elements that moved. It misses movement done with transforms, anything
   inside a cross-origin frame, an element that grows without pushing anything,
   and text whose width changes in place. A recording finds those.
5. **Name what changed size, not what moved.** The report names the element
   that moved. The cause is nearly always the thing above or beside it. Group
   findings by cause: twelve shifted rows on six pages are often one avatar
   without a size.

For an `unreserved-image` warning, include the relevant stylesheets in the
paths you grade. Sable checks the image and its parent against simple CSS
selectors. A percentage height depends on the container, and styles passed
through a component may be invisible to the check. Delay the image request
and compare the space before and after it loads at each affected width.

With browser tooling, record the load:

```js
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.hadRecentInput) continue // within 500ms of an input: judge by rule 3
    console.log(entry.value, entry.sources.map((s) => [s.node, s.previousRect, s.currentRect]))
  }
}).observe({ type: "layout-shift", buffered: true })
```

Without it, reason from the table below and say which findings were measured
and which were inferred.

## Causes and their fixes

| What you see | Cause | Fix |
|---|---|---|
| Every page reflows a few pixels early in the load | The web font swaps in over a fallback with different metrics | Sable's bundled themes declare a metric-matched fallback face (`"Figtree Fallback"`) and name it second in each stack, so the swap changes letterforms and not line breaks. An app or preset with its own font needs its own: `size-adjust` and `ascent-override` generated from the font files, never guessed |
| Content below an image jumps when it loads | The image has no size before it arrives | `AspectBox` around `MediaImage`, or `width` and `height` on the element. Store dimensions for uploaded images |
| An avatar slot goes from nothing to its size | Only the loaded image has a size | `Avatar`: the fallback and the photo share one box |
| A video or embed pops to its real size | The default replaced-element size, or a script that injects unknown height | `AspectBox`, or a wrapper with the usual rendered height |
| A section appears between others after load | A block rendered only once data says it exists | Reserve its space, render it on the server, or put it where it pushes nothing |
| A small spinner becomes a tall list | The loading state is far smaller than the content | `Skeleton` rows in the shape of the content, as many as the page size |
| Rows grow slightly when the skeleton is replaced | The bar is sized to the font, not the line | Render the real row in a loading state so the two cannot drift |
| Filtering or paging collapses the list and rebuilds it | Data is cleared while the next page loads | Keep the previous rows on screen with a quiet pending mark (`placeholderData: keepPreviousData` in TanStack Query) |
| Table columns re-flow when rows arrive | Column widths follow content | Set column widths; `tabular-nums` on numeric columns |
| A chart's plot slides sideways when data changes | The axis follows its longest label | Set the chart's `yAxisWidth` where data swaps in place |
| Text beside a number jitters as it updates | Proportional figures | `tabular-nums`, `text-ui-num`, or `NumberTicker` |
| A count going from 9 to 10 pushes its neighbours | The string got longer | A `min-w` in `ch` for the realistic maximum, or place it where growth pushes nothing |
| A button resizes when its label or spinner changes | Its width follows the current label | `Button loading` keeps the width (a `loadingLabel` does not). For a swapped label, `motion-size` eases the change, or stack the labels in one grid cell and hide the inactive ones with `invisible` |
| A tab or link nudges when it turns bold | Bold text is wider | Mark selection with colour or an indicator, not weight; `Tabs` does |
| A card nudges 1px on hover or selection | A border exists only in that state | A transparent border in every state, or a ring |
| The submit button moves when an error appears | The message enters the flow | Reserve a line under the field, or place errors where they push nothing |
| "Saved" appears beside a button and pushes it | Inline status inserted into the flow | Reserve the line it lands on, or use a toast |
| The page shifts sideways when a dialog opens or a list grows long | The scrollbar appears or disappears | Sable holds `scrollbar-gutter: stable` while a modal is open. For a page that becomes scrollable when data arrives, set it on `html` |
| A full-height section resizes while scrolling on a phone | `dvh` follows the browser toolbar | `min-h-svh` for page sections; `h-dvh` for an app shell and full-screen overlays |
| "Sign in" swaps to an avatar after load | Session read only on the client | Read it on the server, or hold the signed-in layout's size |
| The theme, sidebar or layout flips after load | State resolved on the client | The theme script in the head (`sable docs color-mode`); a cookie for a collapsed sidebar; CSS media queries for layout, never a JS media query |
| A relative time changes after hydration | Server and client computed it at different instants | Pass the same `now` to `RelativeTime` on both |
| The line you are reading moves as content loads above | Items inserted above the viewport | Do not insert above the reader: show a "3 new" control and insert on press. `MessageScroller` keeps position for prepended history |

Test overlays and long lists with scrollbars always visible. Overlay scrollbars
hide that whole class of shift from you, and not from a Windows user.

## Report

| # | Severity | Where | What moved | Cause | Fix |
|---|---|---|---|---|---|
| 1 | Mis-tap | `/projects`, phone | "New project", 64px down at 2.1s | The usage banner loads above it with no reserved space | Reserve the banner's height while it loads (`Banner.tsx:22`) |
| 2 | Jump | every route | The whole page, 3px at 1.4s | The web font swaps over an unmatched fallback | A metric-matched fallback face (`app.css:8`) |
| 3 | Jitter | `/billing` | The plan total and the button beside it | Proportional figures as the price updates | `tabular-nums` (`Price.tsx:14`) |

**Mis-tap**: a control moves while it can be pressed. **Jump**: visible content
moves with nothing the person did to explain it. **Jitter**: small or repeated
movement. Give each row its `file:line`. Then say what could not be fixed in
the app's code (a third-party embed, an ad slot) and what reduces it. Re-record
the same route under the same throttling after each fix; a fix you cannot show
is not yet a fix. Report what was not exercised as untested.

Reference: [Emil Kowalski's fix-layout-shift guidance](https://github.com/emilkowalski/skills/tree/main/skills/fix-layout-shift),
[web.dev on layout shift](https://web.dev/articles/cls). Adapted as reference
material, never installed or invoked. See [third-party notices](../../THIRD_PARTY_NOTICES.md).
