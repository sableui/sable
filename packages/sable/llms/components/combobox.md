# Combobox

**Status:** stable

Autocomplete over Base UI Combobox — type-to-filter, roving focus, ARIA combobox/listbox wiring, collision-aware positioning, Esc/outside dismissal. A search input (with chevron trigger) plus a portal-rendered popup of filterable items.

**Keywords:** combobox, autocomplete, typeahead, search select, filter, suggestions, picker

## Usage

Use Combobox when users choose from a list that benefits from typing, filtering, or autocomplete — one value, or several with `multiple` and ComboboxChips (tags, collaborators, categories). Use Select for short finite sets, a Checkbox group when every choice should stay visible, and CommandMenu for global actions.

### Best practices

- Do: Pass items so internal filtering, empty state, and accessibility wiring have the full option set.
- Do: Use ComboboxEmpty with helpful copy for zero matches.
- Do: For results from a server, pass `filter={null}` so Base UI shows the items as the server returned them, fetch from `onInputValueChange`, and make ComboboxEmpty say which state it is in (searching, no results, type to search). Object items take `itemToStringLabel`.
- Do: Wrap in Field when the combobox is part of a form.
- Do: Reach for ComboboxVirtualList past roughly a thousand rows, and leave filtering to the root. It reads the filtered list through useFilteredItems(), so the rendered rows and the rows Base UI navigates cannot drift apart.
- Do: Use `multiple` with ComboboxChips for several values from a filterable set, and keep chip labels short so the field does not turn into a paragraph.
- Don't: Use Combobox for tiny option sets where Select or Radio would be easier to scan. → use **Select**, **Radio**
- Don't: Use Combobox as a command launcher. Use CommandMenu for actions and navigation. → use **CommandMenu**
- Don't: Take filtering over with filteredItems in order to virtualize. Base UI ignores filteredItems while the untouched field still holds the selected item's label, so the list you render and the list it indexes diverge — and the symptom is clicking one row and getting another.

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| Root | yes | Owns selected value, input value, filtering, and open state. |
| Input | yes | The searchable text field and trigger. |
| Chips | no | The field for `multiple`, used in place of Input: one removable chip per selected item plus the text input, in one wrapping shell. |
| Content | yes | The positioned popup surface. |
| List | yes | The listbox inside the popup. Takes a render function that receives each filtered item. |
| Item | yes | A selectable suggestion row. |
| Empty | no | Fallback shown when filtering returns no items. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| ComboboxInput | Base UI Combobox.Input props (minus the native `size` attribute) + size?: "md" \| "sm" \| "xs" + toggleLabel?: string + className | The search field, styled like Input, wrapped with an InputGroup + chevron Trigger that toggles the popup. The chevron flips while the popup is open (data-[popup-open] on the toggle); `toggleLabel` (default "Toggle suggestions") names it. `size` is the field ladder shared with Input, SelectTrigger, SearchInput, NumberField and DatePicker: `md` the form field, `sm` the toolbar field one rung down beside an `sm` Select. `size="xs"` is the property-grid rung and mirrors SelectTrigger's `xs` exactly — same height, radius and inset surface — so a combobox and a select in one panel are the same shape holding different content (a font-family picker directly above a font-weight select is the case it exists for). Note the type: the native numeric `size` attribute is omitted rather than shadowed, because intersecting a string union onto it resolves to `never` and breaks every call site. |
| ComboboxChips | Base UI Combobox.Input props (minus the native `size` attribute) + size?: "md" \| "sm" \| "xs" + chipLabel?: (item) => string + removeLabel?: (label) => string + toggleLabel?: string + className | The field for a `multiple` combobox, used in place of ComboboxInput. Each selected item renders as a soft `sm` Badge with a ghost `icon-xs` Button that removes it (named by `removeLabel(label)`, default "Remove {label}"), followed by the text input; the shell wraps and grows as chips are added. `chipLabel` turns an item into its chip text — defaults to the item for strings/numbers and its `label` field for objects. Keyboard is Base UI's: Backspace in an empty field removes the last chip, ←/→ move between chips, Backspace/Delete removes the highlighted one. `size` takes the same rungs as ComboboxInput. |
| ComboboxContent | Base UI Popup props + { side?: Side; align?: Align; sideOffset?: number; scroll?: boolean; className?: string } | Portal + Positioner + Popup — it does not render a list, so put a ComboboxList (or ComboboxVirtualList) inside it. Width matches the input via --anchor-width. side is which side of the input the popup renders against (auto-flips on collision), align its alignment along that side, sideOffset the gap in px. Defaults to side='bottom', align='start', sideOffset=6, scroll=true. Pass scroll={false} when a ComboboxVirtualList inside owns the scrolling. |
| ComboboxList | Base UI Combobox.List props (children: ReactNode \| (item, index) => ReactNode) | The listbox. Required inside ComboboxContent: pass a render function and it is called once per filtered item (or per group when `items` is grouped), so the rendered rows always match Base UI's filtering. |
| ComboboxVirtualList | { itemHeight: number; groupLabelHeight?: number; overscan?: number; children: (item, { index }) => ReactNode; renderGroupLabel?; className?; itemClassName? } | A windowed list: only the rows on screen exist. Fixed row heights (nothing is measured, so late-arriving content changes how a row looks and never where the rows are). Filtering stays Base UI's — the component reads the filtered list through useFilteredItems() — and groups keep their role=group wrapper and label association. Needs virtualized on the root and scroll={false} on ComboboxContent. |
| ComboboxItem | Base UI Combobox.Item props + className (value, disabled, index, onClick) | A suggestion row. Highlights via data-[highlighted]; shows a trailing check (ItemIndicator) when it matches the selected value. |
| ComboboxEmpty | Base UI Combobox.Empty props + className | Fallback shown when the filtered list is empty. Requires the `items` prop on the root. |
| ComboboxGroup | Base UI Combobox.Group props + className | Groups related items under an accessible label auto-associated with the group. |
| ComboboxGroupLabel | Base UI Combobox.GroupLabel props + className | The label for a ComboboxGroup. Auto-associated with the group it sits in. |
| ComboboxValue | Base UI Combobox.Value props | Base UI's Value, unstyled: renders the selected value (or, with a function child, whatever you derive from it). ComboboxChips uses it internally; reach for it to show the selection somewhere other than the field. |
| ComboboxClear | Base UI Combobox.Clear props | Base UI's Clear, unstyled: a button that empties the selection and the input. Render it through a ghost icon Button (render={<Button variant="ghost" size="icon-xs" />}) with an aria-label, beside the field. |
| ComboboxItemIndicator | Base UI Combobox.ItemIndicator props | Base UI's ItemIndicator, unstyled: shows its children only while the item is selected. ComboboxItem already draws a check with it; use it directly only in a custom item layout. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| Combobox (Root) | Base UI Combobox.Root props (items, value, defaultValue, onValueChange, inputValue, onInputValueChange, open, onOpenChange, multiple, autoHighlight, filter, disabled) | — | Groups all parts and owns selection + filter state. Pass `items` (flat array or groups) to enable internal filtering and ComboboxEmpty. |
| items | readonly any[] \| readonly ComboboxItemGroup[] | — | The pool of options, flat or grouped ({ value, items }). Drives type-to-filter and is required for ComboboxEmpty to render its fallback. |
| multiple | boolean | false | Select several items instead of one. `value` / `defaultValue` / `onValueChange` become arrays, choosing an item toggles its membership, and the popup stays open between picks. Pair it with ComboboxChips in place of ComboboxInput; every other part is unchanged. |
| filter | null \| ((item, query, itemToString?) => boolean) | Base UI's locale-aware contains | How items match the query. `null` turns matching off, for items a server already filtered: pair it with `onInputValueChange` to fetch. |
| highlightMatches | boolean | true | Paints the typed text wherever it appears in a row's label, on the `highlight` / `highlight-foreground` pair, through the CSS Custom Highlight API — no `<mark>` in the row, and the accessible name is unchanged. Only typed text counts: a field still holding the selected item's label lists everything and lights nothing. A literal, case-insensitive match within the label; a `filter` that matches differently leaves rows it kept unpainted. `false` turns it off. |
| onInputValueChange | (inputValue: string, eventDetails) => void | — | Fires as the reader types. The place to fetch results for a server-backed combobox. |
| itemToStringLabel | (item) => string | item.label for { value, label } items | The text an object item shows in the input once chosen, and is matched by. Needed for object items without a `label` field. |
| virtualized | boolean | false | Tells Base UI the DOM holds only part of the list. Required when using ComboboxVirtualList. |

## Tokens used

`highlight`, `highlight-foreground`, `field-border`, `field`, `foreground`, `muted-foreground`, `ring`, `destructive`, `popover`, `popover-foreground`, `border`, `accent`, `accent-foreground`, `primary-mark`, `secondary`, `secondary-foreground`

## Motion

- **arrival** · ComboboxContent · `motion-pop` — The list grows from the field it filters, its origin on Base UI's anchor. With several comboboxes in a form, that is what attaches the open list to the one being typed in.
- **response** · ComboboxItem · `motion-interactive` — A row's ink eases as the pointer or the arrow keys reach it, so moving through a long filtered list reads as continuous movement rather than rows blinking.
- **response** · Highlight · _custom (outside the recipe layer)_ — One highlight travels to the active row (lib/highlight-glide: a measured translate on the motion tokens) instead of each row painting its own fill. When the list re-filters under the caret, the highlight sliding to the new match is what shows the keyboard target moved.
- **response** · Toggle · `motion-interactive` — The chevron toggle at the field's edge eases its ink on hover; the change is what tells you it is a separate target from the text box.
- **transition** · Toggle · `motion-interactive` — The chevron turns 180° as the list opens and closes (motion-interactive lists `rotate`), in step with the popup, so it reads as one control changing direction.
- **transition** · ComboboxContent · `motion-pop` — Closing shrinks back toward the field, returning the eye to the input that now holds the value.
- **activity** · Root · _no motion_ — Combobox ships no loading part. A list fetched as you type shows a Spinner (motion-spin) in ComboboxEmpty or the content — where the results will land — and only the caller knows a fetch is in flight.

## Accessibility

- Base UI provides role=combobox/listbox/option, roving tabindex, arrow-key navigation, and type-to-filter.
- Esc and outside-press dismiss; focus returns to the input on close.
- The chevron Trigger carries an aria-label and toggles the suggestions popup.
- ComboboxEmpty announces filter results politely; keep it mounted (do not conditionally render it).
- Animate open/close via data-[starting-style]/data-[ending-style] attributes.
- With `multiple`, the listbox is multi-selectable and each chip's remove button is labeled by `removeLabel` (default `Remove {label}`); Backspace in an empty field removes the last chip and ←/→ move between chips, so every chip is reachable without a pointer.
- ComboboxVirtualList gives every rendered row aria-setsize (the full filtered count) and aria-posinset, so a screen reader is told the size of the list rather than the size of the window.
- A highlight that lands on a row the window has not rendered is scrolled into view by the root, which forwards it to the list; Base UI's own scrollIntoView only reaches rows that exist.

## Related

- Components: Select, Checkbox, CommandMenu, Field, SearchInput, Badge
- Patterns: SettingsPage, ListDetailPage

## Examples

### Basic

```tsx
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@sableui/react"

<Combobox items={fruits}><ComboboxInput aria-label="Search fruit" placeholder="Search fruit…" /><ComboboxContent><ComboboxEmpty>No matches.</ComboboxEmpty><ComboboxList>{(item) => (<ComboboxItem key={item} value={item}>{item}</ComboboxItem>)}</ComboboxList></ComboboxContent></Combobox>
```

### Controlled value

```tsx
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@sableui/react"

<Combobox items={fruits} value={value} onValueChange={setValue}><ComboboxInput aria-label="Fruit" /><ComboboxContent><ComboboxList>{(item) => (<ComboboxItem key={item} value={item}>{item}</ComboboxItem>)}</ComboboxList></ComboboxContent></Combobox>
```

### Multiple selection

```tsx
import { Combobox, ComboboxChips, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList } from "@sableui/react"

<Combobox multiple items={tags} value={value} onValueChange={setValue}><ComboboxChips aria-label="Add tags" placeholder="Add tags…" /><ComboboxContent><ComboboxEmpty>No matching tags.</ComboboxEmpty><ComboboxList>{(item) => (<ComboboxItem key={item} value={item}>{item}</ComboboxItem>)}</ComboboxList></ComboboxContent></Combobox>
```

### Async search (server results)

```tsx
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@sableui/react"

<Combobox items={results} filter={null} itemToStringLabel={(person) => person.name} value={person} onValueChange={setPerson} onInputValueChange={setQuery}><ComboboxInput aria-label="Search people" placeholder="Search people…" /><ComboboxContent><ComboboxEmpty>{searching ? "Searching…" : query ? "No one matches." : "Type a name to search."}</ComboboxEmpty><ComboboxList>{(item) => (<ComboboxItem key={item.id} value={item}>{item.name}</ComboboxItem>)}</ComboboxList></ComboboxContent></Combobox>
```

### Virtualized (long list)

```tsx
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxVirtualList } from "@sableui/react"

<Combobox virtualized items={districts} value={district} onValueChange={setDistrict}><ComboboxInput aria-label="Search districts" placeholder="Search districts…" /><ComboboxContent scroll={false}><ComboboxEmpty>No district matches.</ComboboxEmpty><ComboboxVirtualList itemHeight={32}>{(item) => item.label}</ComboboxVirtualList></ComboboxContent></Combobox>
```

### Inside Field

```tsx
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, Field } from "@sableui/react"

<Field label="Creator" description="Search by display name."><Combobox items={creators} value={creator} onValueChange={setCreator}><ComboboxInput placeholder="Search creators" /><ComboboxContent><ComboboxEmpty>No creators found.</ComboboxEmpty><ComboboxList>{(item) => (<ComboboxItem key={item.id} value={item}>{item.name}</ComboboxItem>)}</ComboboxList></ComboboxContent></Combobox></Field>
```
