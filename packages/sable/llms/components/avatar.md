# Avatar

**Status:** stable

A person's picture or a company's logo, circular or square, over Base UI Avatar — automatic image-load tracking with an initials, glyph or SVG-mark fallback. Ergonomic Avatar plus low-level AvatarRoot/AvatarImage/AvatarFallback parts, and AvatarGroup for an overlapping stack with a "+N" overflow count.

**Keywords:** avatar, profile, user, identity, initials, fallback, group, team, stack, overflow, collaborators, facepile, monogram, project mark, workspace icon, org logo, company logo, merchant logo, brand mark, logo, logo tile, svg logo, merchant, brand, assignee

## Usage

Use Avatar to represent a person, team, or account with a compact visual identity. Wrap several in AvatarGroup for collaborators, assignees, or attendees — it overlaps them, rings each in the surface colour, and collapses the rest into a "+N" count; use the low-level parts only when you need custom image/fallback layout.

### Best practices

- Do: Use `variant="art"` where people without photos sit side by side — a member list, an activity feed, a chat. Seeded by the person, each gets their own colour, so faces stay tellable apart at a glance; the neutral fallback makes everyone the same grey circle.
- Do: Provide meaningful alt text for profile images, or an empty alt when the adjacent text already names the person.
- Do: Use initials or a simple glyph fallback so missing images still communicate identity.
- Do: Pick the size by the job: 2xs (20px) or xs (24px) in a compact workspace row (an assignee in an issue list, a project mark in a nav item), sm in dense rows and tables, md (the default) beside one line of text, lg in a row with a title and subtitle, xl (96px) for a profile header beside the person's name, 2xl (160px) for an artist or profile hero and roster portraits. Keep one size within a list or group.
- Do: Use AvatarGroup for a stack of people, and give it an aria-label with the real count ("12 collaborators"). Set `surface` (or `--avatar-group-ring`) to whatever the group sits on, so the separating ring matches a card or popover, not the page. When it shares a row with actions, set `fit` so it gives up avatars to the "+N" count before the row has to wrap.
- Do: Use `shape="square"` for what is not a person (a workspace, a project, an org, a team), with `tone` set to a palette family so each one keeps its own colour: `<Avatar shape="square" tone="teal" fallback="N" alt="Northwind storefront" size="xs" />`. Circles mean people; keep that distinction across the app.
- Do: Mark a company or a merchant with one Avatar per row: `<Avatar shape="square" src={company.logo} fit="contain" tone="auto" seed={company.name} fallback="N" alt="" />`. The logo shows when there is one; without it, or if it fails to load, the initials sit on a colour picked from the name, the same one everywhere that company appears.
- Do: Draw a logo you have as an SVG through `fallback`, sized in em so it follows the avatar: `<Avatar shape="square" tone="blue" alt="Harbor" fallback={<HarborMark className="size-[1.75em]" />} />`. A mark drawn in `currentColor` takes the tone's ink on the tone's wash. Look for the real mark before settling for initials: a list of companies is recognised by its logos.
- Don't: Do not stand in for an AI agent with initials like "AI" or a glyph fallback. "AI" in a circle reads as a person called A. I. An agent's turns take AgentAvatar, whose states also show the agent working. → use **AgentAvatar** *Enforced by sable-lint: agent-initials.*
- Don't: Hand-build a stack with negative margins and per-avatar ring classes, or fake the overflow as an Avatar with "+4" initials — screen readers hear "plus 4" with no context. Use AvatarGroup's `max`/`total`, or AvatarGroupCount.
- Don't: Use avatars as decoration without nearby identity context. They should help users recognize a person or account.
- Don't: Overload a dense table with large avatars; use sm or omit images when scanning data is more important.
- Don't: Resize an Avatar with size classes (`className="size-5"`, `className="size-40"`) — the initials, the status indicator and the image fade stay at the size they were drawn for. Use size="2xs"/"xs" for dense rows and size="xl"/"2xl" for portraits, which scale all three. Don't hand-build a tinted initials tile for a project or workspace mark either: that is Avatar shape="square" with a tone. Past 160px, or for a cover, it is media: an AspectBox, not an avatar.

### Anatomy

| Part | Required | Description |
| --- | --- | --- |
| Root | yes | The circular frame that clips the image, owns size, and contains image plus fallback. |
| Image | no | The loaded profile image, cropped to fill the root. |
| Fallback | yes | Initials, a glyph, or short text shown while loading, on error, or when no image exists. |
| Group | no | AvatarGroup: the overlapping stack. Sets one size for every avatar and rings each in the surface colour. |
| Count | no | AvatarGroupCount: the "+N" avatar ending a group, read as "and N more". Rendered automatically by `max`/`total`. |

## Subcomponents

| Name | Type | Description |
| --- | --- | --- |
| AvatarRoot | Base UI Avatar.Root props + size + shape + tone + className | Low-level circular frame for full composition control — clips the image and holds the `size` axis. Wraps AvatarImage and AvatarFallback. |
| AvatarImage | Base UI Avatar.Image props + fit?: "cover" \| "contain" + className | The profile image. Fills and crops the frame, or fits inside it with fit="contain"; hidden by Base UI until it loads. |
| AvatarFallback | Base UI Avatar.Fallback props (delay) + className | Shown when no image is available — typically initials or a glyph. Accepts a delay prop. |
| AvatarGroup | { size?: "2xs" \| "xs" \| "sm" \| "md" \| "lg"; surface?: "background" \| "card" \| "popover" \| "muted"; max?: number; fit?: boolean; total?: number; countLabel?: (count: number) => string; "aria-label"?: string; className?: string; children: ReactNode } | Overlapping stack (role=group) — name it with aria-label ("12 collaborators"). `size` applies to every avatar inside. `max` shows that many and collapses the rest into a "+N" count; `total` is the real head-count when you only pass some people. `fit` shows only as many avatars as fit the width the group is given (it fills the space left in a flex row) and folds the rest into the count, so a tight row reads "MO SR +5" instead of wrapping. The separating ring reads the inherited `--avatar-group-ring` (default: the page background); `surface` sets it to card, popover, or muted. |
| AvatarGroupCount | { count: number; label?: string; size?: "2xs" \| "xs" \| "sm" \| "md" \| "lg"; className?: string } | The "+N" avatar. Shows "+4" and reads "and 4 more" (override with label). AvatarGroup renders it for you from max/total; use it directly only when composing the stack yourself. |

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| src | string | — | Image source. When omitted, still loading, or failed, the fallback shows. |
| alt | string | "" | Alt text for the image. Without an image it becomes the avatar's accessible name (role=img), so the initials are never read out as the name. |
| fallback | ReactNode | — | Initials, a glyph, or a logo drawn as an SVG, rendered when no image is displayed. Size an SVG in em (`size-[1.75em]`) and it scales with the avatar. |
| fallbackDelay | number | — | Delay before showing the fallback, in ms — avoids a flash on fast loads. |
| status | ReactNode | — | A presence indicator pinned to the bottom-end edge, usually <StatusDot tone="success" />. It sits outside the clipped circle and wears a ring in the surface colour (--avatar-group-ring, else the page background). Use this instead of absolutely positioning a dot over an Avatar. |
| size | "2xs" \| "xs" \| "sm" \| "md" \| "lg" \| "xl" \| "2xl" | "md" | Square footprint: 20px / 24px for compact workspace rows; 32px / 40px / 48px for rows; 96px / 160px for portraits (a profile header, an artist hero, a roster tile). The initials, a status indicator and its cut-out ring scale with it, and at the portrait sizes the photo fades in over the resting surface. |
| cutout | boolean | false | Ring the avatar in the colour of the surface it sits on (--avatar-group-ring, else the card or section's surface, else the page), so where it overlaps a banner or cover it reads as cut out of it. The ring is 2px at row sizes and thickens with the portrait. Use it instead of ring-* classes on an Avatar. |
| fit | "cover" \| "contain" | "cover" | How the image fills the frame. cover crops it to fill, for a photo. contain fits the whole image inside, for a logo, which then needs no safe area built into the file. |
| shape | "circle" \| "square" | "circle" | The frame's corner. circle is a person. square is what is not a face — a workspace, a project, an org, a team — with a radius from the theme's steps that grows with the size (4px at 20–24px to 20px at 160px), so a square theme stays square. A status indicator sits on the square's corner. |
| tone | "neutral" \| "auto" \| "red" \| "orange" \| "yellow" \| "green" \| "teal" \| "blue" \| "purple" \| "pink" | "neutral" | The fallback's colour. neutral is the muted surface; a palette family paints its wash behind the initials and its deep ink on them (a soft Badge's pair, held to contrast in every theme), for a category colour such as one per project. auto picks the family from `seed` (else the fallback text, else `alt`), never red, and always the same one for that name: for a list of companies or merchants, where nobody assigns the colours. Ignored by variant="art", which colours by seed. |
| variant | "neutral" \| "art" | "neutral" | What the fallback looks like. neutral: initials on the muted surface. art: initials over a two-colour GradientArt (variant="linear") seeded by the person, so each person without a photo gets their own stable colour from the theme. |
| seed | string \| number | — | What the art variant and tone="auto" take their colour from. Defaults to the fallback text, then `alt`, so a person keeps one colour wherever they appear; pass a user id, or a company's full name, to tell apart two that share initials. |

## Variants

- **size**: 2xs, xs, sm, md, lg, xl, 2xl
- **shape**: circle, square
- **variant**: neutral, art

## Tokens used

`muted`, `muted-foreground`, `background`, `card`, `popover`, `overlay-foreground`

## Motion

- **arrival** · Image · `motion-fade` — At the portrait sizes (xl, 2xl) the photo replacing the initials is a visible pop across one of the page's largest elements; fading it in reads as the picture arriving, not the layout glitching. Row sizes swap instantly — too small to register, and a list of fading faces would shimmer.
- **response** · Root · _no motion_ — An avatar is not interactive itself; a link or button wrapping it owns the response.
- **transition** · Root · _no motion_ — It has no states of its own to move between beyond the image arriving.
- **activity** · Root · _no motion_ — Loading shows the fallback, which is already a finished resting state rather than a spinner.

## Accessibility

- Base UI tracks the image loading status and swaps to the fallback on missing/loading/error — no manual onError wiring.
- Provide meaningful alt text via the alt prop; pass an empty alt for decorative avatars.
- The fallback (initials/glyph) gives a non-image identity cue for screen readers and slow connections.
- AvatarGroup renders role=group; give it an aria-label naming the whole set ("12 collaborators"), since the visible stack only shows some of them.
- The "+N" count is hidden from screen readers and replaced by "and N more" (AvatarGroupCount `label`, or AvatarGroup `countLabel`).

## Related

- Components: Entity, StatusDot, Badge, Row
- Patterns: DashboardPage, ListDetailPage

## Examples

### Company or merchant marks

```tsx
import { Avatar, CardList, Entity } from "@sableui/react"

<CardList>{merchants.map((m) => <Entity key={m.id} leading={<Avatar shape="square" src={m.logo} fit="contain" tone="auto" seed={m.name} fallback={m.name[0]} alt="" />} title={m.name} subtitle={m.category} />)}</CardList>
```

### SVG logo on a tinted tile

```tsx
import { Avatar } from "@sableui/react"

<Avatar
	shape="square"
	tone="blue"
	alt="Harbor"
	fallback={
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-[1.75em]">
			<path d="M4 4h5v6h6V4h5v16h-5v-6H9v6H4z" />
		</svg>
	}
/>
```

### With image

```tsx
import { Avatar } from "@sableui/react"

<Avatar src="/pfp.png" alt="Alex Morgan" fallback="AM" />
```

### Fallback only

```tsx
import { Avatar } from "@sableui/react"

<Avatar fallback="AM" alt="Alex Morgan" />
```

### Art fallback

```tsx
import { Avatar } from "@sableui/react"

<Avatar variant="art" fallback="AM" alt="Alex Morgan" />
```

### Sizes

```tsx
import { Avatar } from "@sableui/react"

<Avatar src="/pfp.png" alt="Alex Morgan" fallback="AM" size="sm" />
<Avatar src="/pfp.png" alt="Alex Morgan" fallback="AM" size="md" />
<Avatar src="/pfp.png" alt="Alex Morgan" fallback="AM" size="lg" />
```

### Profile portrait

```tsx
import { Avatar, StatusDot } from "@sableui/react"

<div className="flex flex-col items-center gap-3 text-center">
	<Avatar variant="art" size="2xl" fallback="LV" alt="Lena Vale" status={<StatusDot tone="success" />} />
	<div className="flex flex-col gap-1">
		<h1 className="text-heading-1">Lena Vale</h1>
		<p className="text-body-sm text-muted-foreground">1.2M monthly listeners</p>
	</div>
</div>
```

### Dense row sizes

```tsx
import { Avatar } from "@sableui/react"

<Avatar fallback="EL" alt="Emma Lee" size="2xs" />
<Avatar fallback="EL" alt="Emma Lee" size="xs" />
```

### Project marks

```tsx
import { Avatar } from "@sableui/react"

<Avatar shape="square" tone="teal" size="xs" fallback="N" alt="Northwind storefront" />
<Avatar shape="square" tone="orange" size="xs" fallback="H" alt="Harbor brand refresh" />
<Avatar shape="square" tone="purple" size="xs" fallback="L" alt="Lumen editorial" />
```

### Low-level parts

```tsx
import { AvatarFallback, AvatarImage, AvatarRoot } from "@sableui/react"

<AvatarRoot size="lg"><AvatarImage src="/pfp.png" alt="Mara Okafor" /><AvatarFallback>MO</AvatarFallback></AvatarRoot>
```

### Group with overflow

```tsx
import { Avatar, AvatarGroup } from "@sableui/react"

<AvatarGroup aria-label="6 collaborators" max={3} size="sm" surface="card"><Avatar src="/ana.png" alt="Ana Chen" fallback="AC" /><Avatar src="/mika.png" alt="Mika Lee" fallback="ML" /><Avatar fallback="JL" alt="Jo Lund" /><Avatar fallback="AK" alt="Ari Kim" /><Avatar fallback="SR" alt="Sam Reyes" /><Avatar fallback="MO" alt="Mo Ortiz" /></AvatarGroup>
```

### Group of a larger set

```tsx
import { Avatar, AvatarGroup } from "@sableui/react"

<AvatarGroup aria-label="12 attendees" total={12} countLabel={(n) => `and ${n} more attendees`}><Avatar fallback="MO" alt="Mo Ortiz" /><Avatar fallback="SR" alt="Sam Reyes" /><Avatar fallback="JL" alt="Jo Lund" /></AvatarGroup>
```

### Composed count

```tsx
import { Avatar, AvatarGroup, AvatarGroupCount } from "@sableui/react"

<AvatarGroup aria-label="7 reviewers"><Avatar fallback="AC" alt="Ana Chen" /><Avatar fallback="ML" alt="Mika Lee" /><AvatarGroupCount count={5} label="and 5 more reviewers" /></AvatarGroup>
```

### With status

```tsx
import { Avatar, Entity, StatusDot } from "@sableui/react"

<Entity leading={<Avatar src="/pfp.png" alt="Nova Reed" fallback="NR" status={<StatusDot tone="success" />} />} title="Nova Reed" subtitle="Online" />
```
