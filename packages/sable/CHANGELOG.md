# What's new

## Unreleased

- **A new build offers to show three directions first.** Your agent builds your main screen three different ways, each with a name and a sentence of intent, and you pick one or mix them. It took about 17 minutes in the one project we timed. It is skipped when you supply a brief, a design or a preset, or ask for no choice.
- **The creative brief records your pick.** After you choose, the agent writes `design/brief.md` from it, so later screens and sessions hold the direction. A brief you write yourself still leads. `sable brief --template` has a place for the pick and for later decisions.
- **New guide: `sable docs deciding-the-details`.** The judgments an experienced designer makes unasked: action order, menus, explaining text, labels and figures, fit to the window, controls over imagery, modes, movement and loading. Each has its reason, and most say when the opposite is right.
- **Supplied images and references shape the layout, not only the colours.** `sable docs setting-a-direction --section "Study what was supplied"`.
- **Reviews look at more than the default size:** a large window, a phone, open and selected states, and a recording where something moves. A later reviewer can no longer quietly reverse a decision you made.
- **`sable check` says what it verified and what nobody has judged.** A pass is about the code. It lists what `sable inspect` last measured and names direction, hierarchy and composition as unjudged. The score is no longer printed; it stays in `--json` with its meaning. Standing gaps fold into one line and dot folders are no longer read as app source.
- **`sable inspect` measures 1920 and 2560 as well as a laptop and a phone.** Put `data-sable-fits` on a screen that must fit the window, and it reports anything that scrolls or is cut.
- **`sable inspect` finds large letters cut by their own box,** text tight against a round end, a heading that repeats the screen's largest text, and a label that wraps beside its number.
- **`sable capture --record` films a load or an interaction** and measures what a still misses: changes that are taken back, the largest jump and the longest frame.
- **`sable capture` is gentler and clearer.** It opens two pages at once, slows down when a server drops requests, adds two large sizes by default, and says what a page that never finished was waiting for. `sable doctor` prints the install line for the browser library it needs.
- **`sable lint` flags a menu with a single written-out item** (`single-item-menu`). Show the action as a `Button`. This can newly fail an app's lint.
- **`sable gap` shows the parts closest to your need as it records,** in case your search missed one. `sable docs <command>` prints that command's help.
- **`sable preset --template` takes its fonts from `fonts` alone** and includes the field tokens. A stale font token gets an error that says what to delete.
- **Floating controls can be glass.** Set `data-floating="glass"` on a region, or `theme-floating-glass: 1` in a preset, and `variant="floating"` becomes a blurred tint with no outline. The label holds 4.5:1 over any picture because of the tint, not the blur. Solid stays the default. `Toggle` and `ToggleGroup` take `variant="floating"` too, and `sable-floating` gives the material to a label.
- **Padding follows the corner.** A fully rounded field, or large type in a pill button, gets more room at its ends. Bundled themes are unchanged. Tune it with `theme-round-inset` and `theme-round-inset-type`.
- **Fields can answer the pointer.** `theme-field-hover` sets a field's hover fill. It matches the field until you set it.
- **`ToggleGroup appearance="list"`:** one row per option, with `leading` and `trailing` for a swatch and a count. `onHighlightChange` reports the option being considered, for a preview that goes back by itself.
- **New `ComparisonTable`:** two subjects, the measures down the middle, the difference on the side that wins, and optional bars.
- **`FactList appearance="figures"` and `text-num-display`:** a few large numbers in the display face that never wrap.
- **Faster pages.** Sable no longer styles `<html>` by looking for an open dialog or sheet inside it, which cost about 14ms for every element added or removed on a page of 840 elements.
- **Fixed:** a `ToggleGroup` option with an empty value could not be chosen or shown as chosen, and an indeterminate `Progress` looked finished under reduced motion.
- **Selected text and native controls take your theme's colours** instead of the browser's blue. Your own `::selection` or `accent-color` still wins.
- **`sable inspect` finds quiet text that fades out on a coloured fill.** `text-muted-foreground` on `bg-primary` measures 1.1:1 to 3:1 in every bundled theme. The colour guide now says to use the fill's own ink and rank by size or weight, or to wrap a large coloured area in `ColorScope`. A suggestion, not a failure.
- **`sable inspect` finds a thick coloured stripe down one side of a rounded box** and points to `Note`, `Banner` or a tonal fill. A square-edged quotation is left alone.
- **Guidance:** pick light or dark from where the product is used, raise one flat section with what the product already owns, and catch copy whose sections all end on the same short contrast. Several of these started from a review of [Impeccable](https://impeccable.style) (Apache 2.0), measured and rewritten for Sable.
- **Build guides open with a short core, and one section can be printed at a time.** `sable docs <guide> --section "<heading>"` prints one section and `--detail brief` prints the core and when to read the rest. The Sable skill names the section each step needs, so an app or marketing build is told to read about 60% fewer words before its first line of code.
- **Brand-coloured text stays readable when the brand colour is dark or very pale.** `text-primary` (links, the playing track's title, the current step number) uses a new `primary-text` token: your `primary` where it reads at 4.5:1, otherwise the same hue made lighter in dark mode or deeper in light mode. Themes and presets can set `--theme-primary-text`. Ember's brand text changes slightly in both modes. If your CSS re-points `--primary` with a selector, or puts a light brand colour on a dark band in a light page, set `--primary-text` there too. `sable preset --check` measures it.
- **`Sheet` keeps clear of the status bar and home indicator on phones.** Nothing moves on a desktop. If you padded a sheet for safe areas yourself, remove that padding.
- **A bottom toast sits above a pinned `ActionBar`,** with or without a `BottomNav` beneath it.
- **`NotificationBadge` has a `highlight` tone** that uses the theme's highlight colour. Prefer a count: a bare dot is faint in themes with a pale highlight.
- **`ActionBar` warns in development when it is somewhere it can never pin.**
- **Fixed in today's new parts after a closer look, including in Safari's engine and right-to-left:** `LogViewer` lines keep their order in a right-to-left page and its match count is not cut off on a phone; `FactList`'s copy button never wraps onto its own line; `TaskList` columns hold when rows leave a part out, and with reduced motion a ticked task waits before it leaves; `FlowPage` opens each step at its question with focus there.
- **Fixed:** clickable `DataTable` rows show keyboard focus in Safari, and `SearchInput` no longer shows Safari's second clear icon.
- **Docs:** a Creative brief page under Guides, with the blank brief to copy.
- **`sable brief --template` prints a creative brief to fill in before a build.** Twelve plain questions about the product, its colours and what they mean, imagery, motion, voice, references and what to avoid, each with examples. Save it as `design/brief.md`; the build follows your answers and says where it had to interpret them. The Sable skill now offers three ways to set the look: fill in the brief, answer it together, or see a proposal first. New guide: `sable docs writing-a-creative-brief`.
- **`sable capture` photographs a build's screens.** List the screens and the steps that reach each one, and it takes them at desktop and phone width in light and dark, with contact sheets. `--only` retakes one screen, `--serve` works from a built folder, and any picture that may be wrong (a chart that has not drawn, the wrong colour mode) is named.
- **New `LogViewer`:** a build or request log with line numbers, times and levels. It opens at the first error, follows new lines until you scroll up, searches, copies, and keeps time and level together on a phone. Tested at 50,000 lines.
- **New `FactList`:** a read-only list of terms and values for a record's side rail, with mono values, middle truncation, a placeholder for empty values and a copy button directly after the value.
- **New `ActionBar`:** the actions that finish a page or step, pinned to the foot of what scrolls. It shows an edge only while content is beneath it, clears the tab bar and home indicator, and sits in the flow from a breakpoint up with `staticFrom`. The `FlowPage` pattern uses it.
- **New `TaskList`** (`TaskGroup`, `TaskRow`, `TaskRecord`, `TaskAdd`): a page-width work queue with quiet group headings, linked records, due dates that say how late they are, actions on hover or focus, adding in place, and rows that close up when ticked.
- **Selected and filled controls stay visible in dark mode when the brand colour is dark.** Radios, selection cards, switches, checkbox edges, meters, progress bars and sliders use a new `primary-mark` token: your `primary`, lifted only when a dark-mode primary is too dark to show. Themes and presets can set `--theme-primary-mark`. If your CSS re-points `--primary` for one component with a selector, set `--primary-mark` there too.
- **`sable preset --check` measures the brand colour as a mark** at 3:1 on background, card and muted in both modes and suggests a value that passes. A preset with a very pale light-mode primary may now need a `theme-primary-mark`.
- **`DataTable` and `Table` take `bleed`** for a table on the page rather than in a card: text and row rules line up with the heading above, and only the hover and selected fills run past them.
- **`DataTable` on a phone:** the sort control is one small button that says the sort and opens a menu (`sortLabels` gains `sortedBy`, `isAscending`, `isDescending`), and an empty value no longer takes a line. Columns take `empty` for what an empty cell shows.
- **`DataTable` takes `groupSummaryColumn`,** so a group's total sits in the column it sums. A column's `leading` mark starts on the header's text edge.
- **`TimelineItem` and `Note` take `actions`:** controls at the end of a timeline line, shown on hover, focus and touch; one or two Buttons inside a note.
- **Reviews have a clear stopping point.** "Holds up, if these are fixed" is no longer a pass: a fresh reviewer checks blocking fixes before anything is delivered. Builds are also checked for usefulness at phone width before polish.
- **Guidance from four test builds:** carry the main idea to every screen, say how a direction differs from the builder's habits, say each fact once, show a large object once, handle large colour areas in dark mode, and measure marketing section gaps as a total.
- **Fixed:** reduced motion now holds inside a `ColorScope` and inside any dark or light section of a preset-themed app.
- **Fixed:** `BottomNav` badges sit at the icon's corner with a ring, not on top of the glyph.
- **Fixed:** filled `Board` columns use a stronger tone, so cards no longer disappear into them in dark mode.
- **Changed:** left and right `Sheet`s fill the screen on phones; `Accordion`'s chevron scales with its label; `FilterBar`'s search and filters match the size of its views.
- **`sable inspect`** no longer reports Sable's own link outline and button ring as mismatched focus styles, and finds text cut off at the window edge when the page shell clips it.
- **`sable learn --template` lists every allowed `register` and `mode`.**
- **`FlowPage`: a pattern for a task done in steps.** An import, onboarding, sending money or creating a project now starts from a page with a pinned bar (the way out, the task and a `Stepper`), one question per step, a running summary beside it and a pinned foot with Back and the way forward. Test builds had been assembling a lone narrow column on an empty page. `sable pattern FlowPage` prints it; the app guide's "focused flow" section is rewritten around it.
- **Guidance: a logo is data, never something to draw.** Builds were inventing a logo per sample company. The guides now say to show the record's own file, or `Avatar` initials coloured by name (`tone="auto"` or `variant="art"`).
- **`Table` and `DataTable` sort marks are arrows at the size of the header text.** The chevrons were larger than the label and read as a menu.
- **`Avatar` initials stay inside the circle** when a theme raises its label sizes.
- **`Timeline` marks are 24px on a page (were 32px),** so the mark no longer outweighs its line. Use `size="xs"` for the avatar; a larger one is held to the column.
- **Sable makes room for designs it does not ship.** Three bold player designs on Sable (a metal turntable, a window flooded with each album's colour, a typographic cue sheet) had to work around the rules to exist. Sable still does not ship brushed metal; it now gives it a place to live, so themes, modes, checks and accessibility keep working:
  - **App tokens.** Materials Sable doesn't ship live in your theme as `--app-<material>-<part>`, per mode, and travel in a preset's `appTokens`. `sable token` finds them.
  - **Art regions.** `data-sable-art` marks a drawn object: surface rules rest inside; controls, names and reduced motion are still checked, and `sable check` reports art separately and says so when a region wraps most of the app.
  - **`ColorScope`: colour that comes from the content.** Give it an album cover's colour and everything inside follows, menus and sheets included, with text at 4.5:1 on any cover. `ambient`, `tinted` and `flood` set how much reaches the ground; grey, white and black stay neutral. `deriveColorScope` gives the same tokens without React, and `colorFromArtwork` is an optional sampler that returns null when an image cannot be read.
  - **Draw your own range control.** `useRange` gives a needle, an arm or a filling title a slider's role, spoken value, keys, pointer, touch and focus. `MediaScrubber` takes `render` and `map`.
  - **`Knob`: a rotary control** for volume, pan or a threshold, with drag, wheel, keys, reset, a centre-zero mode and `render`.
- **`sable inspect`** measures text contrast on app materials, and target size and focus in artwork.
- **Fixed:** a finger dragging a `Slider`, `SliderField` or `MediaScrubber` no longer loses it to a container that scrolls sideways.
- **Fixed:** pressing `MediaScrubber`'s thumb without moving it no longer jumps to an earlier seek.

- **Bold designs get a usability gate.** The expressive guide now requires that a novel control is never the only way to do a basic thing, that the direction reaches search, settings and lists, that the common tasks are operated by pointer and keyboard and read back by a reviewer with no notes, and that the design is tried on awkward real content. It also says how to ship alternative directions as switchable styles.

- **Parts for media players.** A real music app built on Sable had nothing to build its player from. New: `PlayerBar` with `PlayerTransport`, `VolumeControl` and `useMediaKeys`, which sits in AppShell's `dock` and folds to one row by its own width; `MediaScrubber`, a seek bar with a buffered range, spoken time and five-second arrow steps; `TrackList`, `TrackRow` and `PlayingIndicator`, rows that play, save and open a menu by pointer or keyboard; and `Queue`, with now playing and next up, reorder, remove and clear. A `motion-equalizer` utility drives the indicator.
- **`AppShellAside`: a panel that docks beside the page.** AppShell's new `aside` slot holds a queue, an inspector or a chat that docks from a chosen width and becomes a Sheet below it.
- **`FilterBar` takes filters that are not lists.** Give a filter `render` and `summarise` for a date or price range; the bar supplies the trigger, sheet field, chip and Clear.
- **`sable migrate` changes only your app's source.** It skips design, docs, output, archive, research and public folders and anything git-ignored, and lists every file. Name a path to limit it.
- **Declare your window sizes once.** `sable inspect` reads `widths` and `heights` from `.sable/inspect.json`, for desktop apps, TVs and kiosks.
- **`sable inspect` says which mode a finding is from**, honours `PUPPETEER_EXECUTABLE_PATH` with puppeteer-core, and names one install command when it finds no browser library.
- **Fixed:** `FilterBar` no longer clips saved views beside its actions in a narrow space, and arrow keys scroll a view into sight.
- **Fixed:** `PageHeader` no longer adds its own space to `Page`'s gap, so content below it sits about 14px higher; remove any offset you added to compensate. On a narrow row a single primary action fills the width.
- **Fixed:** fields keep their text size in a narrow desktop window. The larger size that stops iOS zooming now applies to touch screens only.
- **Fixed:** doctor no longer reports a design preview as the app's stylesheet, or a preset with reordered selectors as missing tokens. `text-overflow` ignores a checkbox's hidden input. An app component named `NewCard` is no longer taken for Sable's Card.
- **Docs:** a stacked `DataTable`'s sticky headings need `overflow-clip`, not `overflow-hidden`, on any frame around them.

- **Desktop apps and live data are reviewed as what they are.** A desktop app, kiosk or TV writes its window sizes in the brief and the finish steps use its smallest window where they said "phone". The critique now looks at live screens with the source gone: stale values that still look live, controls that move when data changes, and stopped, crashed and never-started states that look alike.

- **`TopBar`, a desktop bar for apps that navigate across the top.** Three test apps built one by hand, and one put it in `AppHeader`, which is mobile only and vanished at `lg`. `TopBar` goes in AppShell's `header` slot with a brand, current-aware links, search and actions, on the page, rail, ink or brand surface. A Sidebar beside it sticks below it. `AppHeader`'s docs now say it is mobile only.
- **`FilterBar`, the row above a list.** Every test app hand-built this row, and they all looked alike. It holds saved views with counts, search, filters that show their value ("Type: Hotel"), an announced result count and the list's actions. Filter triggers fit their content, and in a narrow space they move into one Filters button and a sheet.
- **`Board`: a pipeline or kanban board that handles the moving.** Five test apps each hand-built one, and two shipped broken drops or lost focus. `Board`, `BoardColumn` and `BoardCard` own drag (press and hold on touch), keyboard moves, announcements, auto-scroll and focus; you own the data and draw the card. `BoardMoveItems` adds "Move to" to a card's menu, and `accepts` lets a column refuse a card and say why.
- **`DataTable` has a phone layout.** Test builds scrolled tables sideways or hand-built a second list, and one lost its sort control. With `stack`, a table narrower than 28rem turns each row into a list item placed by `stackAs`, with a Sort control above. `groupLabel`, `groupSummary` and `TableGroupHeader` head a ledger's days; `rowAlign="baseline"` lines up two-line cells.
- **`NumberField variant="display"` for the one amount a screen asks for.** Display type, a currency beside the value, no steppers, a decimal keypad.
- **`sable lint` catches type utilities that do not exist.** `text-title-md` left text at its inherited size and nothing said so; `unknown-type-utility` names the nearest real tiers. An app that used a made-up tier will see a new finding after upgrading: replace it with one of the names the finding suggests.
- **`sable token chart` returns the whole family**, `sable token button-radius` answers, and `sable search` finds parts by product words (logs, logo, merchant, amount).
- **Fixed:** FeedPage's event title used a type tier that does not exist.

- **The moments that get forgotten are now asked about by name.** The scope step walks five edges of a product's life as well as its ordinary week: arriving (sign-up, the empty first screen, onboarding to first value), getting stuck, coming back, growing, and leaving. Onboarding is built in depth for a new product or the brief says why not, and `explore` reports a missing arrival or recovery before anything else.

- **You choose how many review rounds a design gets.** Review rounds already ran before a first version was shown, fixed at three. The opening questions now ask how far to take it, with a recommendation and the time each adds: a quick draft (1 round), standard (up to 3, the default) or thorough (up to 7, needing two fresh reviewers in a row to pass it, the second beside your references, and ending with a review of the final state). The choice is kept in the brief and reused.

- **Guidance for imagery, video, 3D and motion.** Sable's builds leaned on type and space even where the product was about its pictures. `sable docs using-media` decides what each image or clip is for, whether media leads or supports, how a set is art-directed so it looks like one hand made it, where the material may come from, and when video, WebGL and expressive motion earn their cost. The build flow reads it for every marketing page and for catalogues, stores, games and media.

- **Sable suggests what to ask for next.** You no longer need to remember the modes. "What next?", "any ideas?" and "what is missing?" route to `explore` on their own, a finished build ends with one or two fitting next steps in your product's words, and the instructions `sable init` writes into the project tell every agent session the same. Run `sable upgrade` (or `sable setup --agent`) to refresh those instructions.

- **A new `explore` mode, and scope before direction.** Test builds were well made and thin: a strong idea on three screens. `sable docs scoping-a-product` has the agent propose three lists before it builds: what any product of this kind must do, what the best in the category do that is worth having (with sources), and two or three ideas of its own to try. `explore <product>` does the same for an app that exists and builds only what you pick.

Design is the baseline: a direction before every build, guides that say what
strong screens do, and tools that stop calling a generic page clean.

- **Every build starts from a direction.** Four test builds from one-line briefs
  came out tidy, legible and interchangeable, and each builder gave the same
  reasons: the guidance said what to avoid and never what good looks like, and
  the nearest pattern decided the design. `sable docs setting-a-direction` is
  seven commitments made before composing (what each screen is for and what
  leads, the company it keeps, type, colour, density and shape, the product's
  own device, the material), with where a direction comes from, how it lands
  in the preset, and starting points by kind of product.
- **The skill starts with a conversation.** It works out what the user has (an
  idea, their own Figma file or mockups, a brand, a reference, or a build they
  are unhappy with), asks five questions for a new product, then proposes the
  direction for the user to correct. When the look is open it can build the
  signature surface in two or three named directions first. An unattended run
  derives a direction and states it; "Sable's default" is no longer one.
- **`sable docs designing-an-app` and `sable docs building-a-marketing-site`.**
  What strong home screens, lists, records, flows, heroes, sections and pricing
  pages do, with reasons and measured ranges to start from. They are written
  as judgment, not bans: a second typeface, an eyebrow or a gradient is
  described by when it works and when it fails.
- **`sable docs design-critique`.** The judged review of a rendered design:
  a verdict first (what leads, whose it is, whether it holds up beside its
  references), a delete round, then findings. A verdict of "tidy and anyone's"
  sends the build back to its direction instead of to a list of defect fixes.
  It is part of the finish checklist.
- **`sable docs finishing-a-design`.** A second round of test builds had a
  point of view and still read as junior work. Measured against Linear,
  Vercel, Stripe, Mercury, Attio and Notion, the cause was small decisions
  that disagreed: five different gaps under the same kind of heading, labels
  side by side 14px apart in height, five text sizes within a pixel of each
  other, a third of the text in semibold. The guide is the finishing pass: the
  measured ranges, the reason for each, when strong work breaks it, and
  fifteen checks that each give a number or a yes or no. It is its own step in
  the finish checklist, on the phone layout as well as the desktop one.
- **`sable inspect` measures finish.** Twelve observations about small decisions
  that disagree: `near-miss-baseline`, `uneven-heading-gap`, `near-edge`,
  `no-dominant-size`, `heavy-small-text`, `short-last-line`, `ragged-figures`,
  `uneven-row-pitch`, `inconsistent-focus` (it tabs through the first 12
  stops at every width), and three about how type is assigned:
  `mixed-heading-sizes` (one heading level in more than two sizes),
  `faces-share-size` (two typefaces at the same size of 20px or more) and
  `one-off-sizes` (more than three sizes used by one text block each). Each gives the numbers, a reason and a question, never
  fails a build, and can be kept with `--accept`. The report says when
  something was not measured instead of counting it as clear.
- **The skill is a third of its length.** The core every task reads is the
  routing, the opening conversation, a five-step build path and the finish
  checklist. Upgrade and agent setup moved to `sable docs upgrading-sable`;
  iOS, TV, expressive, tool and preset-import detail are one-line routes to
  their guides. Package `AGENTS.md` is reference, not required reading.
- **The critique repeats until it holds up.** Fixes go to a fresh reviewer,
  three rounds at most, and the reviewer compares the capture with a named
  reference. The finish checklist is eight steps, down from nine, and
  `sable check` prints the same ones.
- **`sable inspect` reports composition, and never ends on "No suggestions".**
  New observations, each with a reason and a question, each accepted with
  `--accept`: `no-lead`, `boxed-everything`, `metric-card-row`,
  `uniform-sections`, `filled-actions`, `mono-figures`, `flat-ink`, plus accent
  coverage as a number. `page-overflow` and `empty-page` are reported as
  broken. Captures wait for transitions, charts and fonts to settle, so dark
  and focus captures are no longer taken mid-fade. Every report ends by saying
  what was and was not measured, and that it is not design approval.
- **DashboardPage, LandingPage and BrandLandingPage are redesigned** as worked
  examples of a direction. DashboardPage leads with one figure and its chart,
  with the supporting figures in one divided strip and the list flat on the
  page, in place of a row of metric cards. The landing pages lead with one
  visual idea made from product UI and change layout as the argument changes.
  BrandLandingPage no longer shows an invented testimonial or statistics. A
  pattern may now declare a small part of its own.

- **A field you click no longer draws the full focus ring.** Browsers treat a
  clicked text field as keyboard-focused, so every click drew the 2px ring. The
  field's own border now takes the ring colour instead. Tab still draws the full
  ring, and so do an invalid field, `prefers-contrast: more` and forced colors.
  Covers Input, Textarea, SearchInput, Select, Combobox, InputGroup, NumberField,
  OTPField, ScrubField, SliderField, DatePicker and ChatComposer; `field-focus`
  gives a field shell of your own the same behaviour.
- **Plain links and elements have a focus style.** An `<a>` with no Sable class
  fell back to the browser's outline. It now gets a 2px `--ring` outline that any
  style of yours overrides, so an app needs no focus CSS.
- **New lint rule: `global-focus-style`.** A global `:focus-visible` outline in app
  CSS beats Sable's own styles and draws a second ring around every component.
  Delete the rule; set `--ring` to change the colour.
- **`CommandMenu` and `CommandMenuPanel` show focus on the whole search row.** The
  field had no visible focus before, except in forced colors, where the outline was
  on the input alone. A panel reached by Tab draws one inset ring around the icon,
  scope, input and clear button; in the dialog, and in a panel you click, the row's
  bottom line takes the ring colour. Restyle the row with `searchRowClassName` or
  `[data-slot=command-menu-search-row]`.
- **Number tiers: `text-num-2xl`, `-xl`, `-lg`, `-md`, `-sm`.** The only tabular
  tiers were mono, so every balance, price and table amount came out in a
  typewriter face. The new family sets figures people read in the text face with
  tabular lining figures (40 / 28 / 20 / 15 / 13px); `num-md` and `num-sm` follow
  the body tiers' size and leading, and compress with them in a compact scope.
  `num-2xl` is larger than a page title, so the one figure a screen is for can
  lead. Mono tiers are unchanged and stay for hashes, IDs, code and log lines.
- **Figures in Sable's own parts moved off mono.** Chart centres and tooltips,
  MeterValue, ProgressValue, Carousel's counter, BubbleReaction's count, and the
  prices, totals, metrics and times in the blocks and SettingsPage.
- **Fixed: `tone="neutral"` on a chart drew blue.** Every tone was lifted to a
  minimum chroma, which turned the muted ink's faint blue hue into a colour.
  Neutral now keeps the muted ink's own chroma, on every chart that takes a tone.
- **Behaviour: labels are weight 500, down from 600.** Buttons, tabs, sidebar
  rows, badges, form labels and table headers. In the references measured,
  navigation and buttons sit at 400 to 510 and under a tenth of the text is
  semibold; Sable's own pages had 40 to 60%. Load weight 500 of your font: with
  only 400 and 600 loaded, labels render at 400. To keep the old look, set
  `--type-label-lg-weight`, `-md-`, `-sm-` and `-xs-weight` to 600 in your
  preset.
- **Behaviour: display tiers are weight 600** (were 700 to 800) with slightly
  looser tracking. Poppy keeps its heavy display; Verdant's headings use
  Instrument Serif's real weight in place of a synthetic bold.
- **Behaviour: the current row in SideNav and Sidebar is shown by its fill,**
  not by heavier text, so labels no longer shift when selected.
- **Behaviour: type tiers control their own line breaks.** Display and heading
  tiers balance their lines; title and body tiers avoid a stranded last word.
  Some text breaks in different places. `truncate` and `whitespace-nowrap` are
  unaffected, and StreamingText opts out so words do not jump while arriving.
- **Text is antialiased on macOS by default.**
- **`sable preset --template` starts `tone-1` from your primary and `tone-2`
  from your muted ink,** in place of Sable's purple and violet.
- **Timeline.** An activity feed: items on a rail, each with an avatar, icon or
  dot, an author, event and time line, and an optional body.
- **Avatar `tone="auto"`** picks a stable palette colour from `seed`, for
  company and merchant marks. **RelativeTime `format="short"`** gives "20h",
  "3d", "now". **Entity `titleWrap`** lets a title run to two lines. Fifteen
  icons are added, among them git-branch, terminal, server, globe, shield,
  credit-card, bank, receipt and building.
- **`sable preset --list`** shows the bundled themes. `sable component` and
  `sable search` now find `Reveal`, `TextReveal`, `AspectBox`, `Icon` and `Col`.
  `sable icon` says when the set has no such icon and suggests by meaning.
- **`sable lint` and `sable grade` flag a colour utility that does not exist**
  (`text-destructive-text`, `bg-priamry`) and name the one that does. The class
  made no CSS, so error text rendered in the default ink and nothing said so.
- **`sable preset --template` starts `highlight` from the preset's own primary**
  instead of Sable's purple, and `--check` warns when a preset with its own
  primary still carries the purple.
- **`sable token` accepts everyday group names** (`radius`, `spacing`, `colors`)
  and answers for a single token (`sable token highlight`).
- **Fixed: `sable lint` judged classes on an element passed to a prop** (a dot
  in Badge's `icon`) as a restyle of the component.
- **`sable init` replaces the Vite starter stylesheet,** whose centred `#root`
  and heading sizes overrode Sable's look, and `sable doctor` warns when such
  rules remain. `sable grade` checks layout primitives and providers for
  props that do not exist.
- **`SheetContent initialFocus`.** `"panel"` starts focus on the panel, for a
  sheet that is read before it is edited, so no caret lands in a note box
  further down. A ref starts in that field. The default is unchanged.
- **Behaviour: a toast with an action closes after 10 seconds or more.**
  `timeout: 0` keeps it until dismissed.
- **Fixed: `dark:` classes followed the operating system, not the app's switch.**
  Sable's stylesheet now declares the `dark` variant on the `dark` class, so
  an app's own `dark:` utilities change with the theme toggle.
- **Fixed: a `Grid` with many columns and a wide gap overflowed a phone.**
  Twelve columns with `gap={6}` are 528px of gap alone. The column gap is now
  capped so the gaps take at most half the row; grids that fit are unchanged.
- **`polish` has its own short path in the skill.** It reads the finishing and
  critique guides, starts from a critique of what exists, and works lead first,
  then rhythm, edges, the phone and states. The marketing guide now covers
  pacing a long page, and the finishing guide says how line heights land on
  the baseline step.
- **`ToggleGroup` and `Toggle` take `size`.** `sm` is the size they had; `md`
  matches a default Button, Input or NumberField in the same row, on touch
  screens too, where a segmented control stood 50px beside 40px buttons.
- **Fixed: `sable doctor` failed on a stylesheet copy kept in `.sable`.** The
  folder holds Sable's records, not app source, and is no longer scanned.
- **Finishing guide: what blind reviews still marked down.** A scale with a
  middle, rows and columns sized from their content, a device developed once
  and not repeated as decoration, what passing phone layouts shared, and a
  look at 768 and 1024.
- **Guidance no longer steers every product to one look.** Test builds of a
  CRM and a banking app came out as the same flat, off-white, hairlined list.
  `setting-a-direction` now names each category's own objects, gives what the
  best products share and what they disagree about (Vercel against Supabase,
  Mercury against Revolut) as a choice to make, and adds a "swap the product"
  test. `designing-an-app` gives objects a form of their own, treats the amount
  of colour as a decision, puts the frequent verbs beside what they change, and
  says when a product needs a frame. `design-critique` asks whose product this
  is with the names covered.
- **Marketing typography is taught as a system.** `building-a-marketing-site`
  has a Typography section from measurements of Linear, Stripe, Vercel, Notion,
  Ableton and PlanetScale: a scale with a gap between text and display sizes,
  one job per face, one style for peer headings, one variable changed at a
  time, measure, leading, tracking, a column grid and repeated vertical space,
  each with when to break it, then one deliberate move. The earlier advice to
  make a section's peak with a new size is gone.
- **Critique rounds that converge.** `sable docs design-critique` now says to
  hand each new reviewer the decisions already made, how to settle two rounds
  that disagree, to recheck the last fixes, and to check captures before
  sending them.
- **DashboardPage rebuilt** as a harbour controller's screen that leads with
  one sentence and a drawing of the day's tide. It has no sidebar.
- **Fixed: a dark section inside a light page lost a preset's palette.** A
  `className="dark"` band under your own preset fell back to Sable's dark
  tokens (charcoal, and a magenta highlight). The compiled preset now covers a
  nested `.dark` and `.light`, as the bundled themes do. Recompile with
  `sable preset <file> --css`.
- **Fixed:** PageHeader and SectionHeader put the description under the title
  on a phone, before the actions. CardAction centres on the title line and
  wraps under it in a narrow header. Stepper keeps its labels in a narrow
  column. Toasts clear a BottomNav. A segmented ToggleGroup stays inside a
  WorkspaceBar on touch. Table contains positioned children, and its sorted
  column is marked. DataTable row clicks ignore controls inside the row.

## 0.33.0

An expressive register, a skill that asks before it builds, and upgrades that fix
your code.

- **`sable docs building-an-expressive-surface`.** Sable's motion and colour
  guidance is tuned for products used all day, and an agent following it on a
  game or a consumer app produced a screen that was correct and flat: no
  entrance, no celebration, one neutral palette. The new guide says which
  surfaces are expressive (a game's lobby and results, onboarding, a reward, a
  launch page) and which stay calm (settings, forms, tools), what to turn up
  and with which part (`Reveal`, `TextReveal`, `NumberTicker`, `Burst`,
  `Tilt`, palette tones, `GradientArt`), and where to stop. The skill routes
  such a brief to it, and the motion guides point to it.
- **The skill asks before a new build, once.** A thin brief gave a generic
  result. Before a `build` or `inspire` that starts something new, the skill
  now checks four things (what it is, for whom and where it is seen; how it
  should feel; the look; what content exists) and asks only for the ones the
  request left open, in one message with options. It does not ask for a fix,
  a polish or a follow-up, when told to just build, or with no one to answer.
- **A link or button `Card` has a hover you can see in dark mode.** The
  default variant's hover was a stronger edge and a shadow, and a shadow does
  not show on a dark page. The fill now lifts a step as well, on hover and on
  keyboard focus.
- **`Card`'s focus ring follows the screen scale**: 3px under
  `data-screen="tv"`, 4px under `presentation`, 2px as before otherwise. Other
  controls' rings do not scale yet.
- **`sable migrate` fixes app code a release broke.** `sable upgrade` printed
  the breaking entries and left the edits to you. It now also makes them:
  renamed components, props, values, tokens, themes and moved imports are
  rewritten, and what needs a decision (a removed component, a changed default
  or callback) is listed at its file and line. It covers releases back to
  0.2.0. `--dry-run` previews; `sable upgrade --no-migrate` skips it; after
  updating the package another way, run `sable migrate --from <old version>`.
  It follows names imported from `@sableui/react`, so a value that arrives
  through a variable or your own wrapper is left for your type check.
- **`sable doctor` flags a name Sable no longer has** (a failure in source, a
  warning in a stylesheet), and
  `sable doctor --fix` rewrites the ones it can. A removed tone or token fell
  back without an error, so an app upgraded past a rename only looked wrong.
- **Two old entries now say they are breaking.** The theme rename in 0.4.0 and
  Atelier's removal in 0.22.0 were not marked, so `sable upgrade --since`
  skipped them.

## 0.32.1

Two things a first test build on 0.32.0 showed.

- **The named width caps follow the screen scale.** A page built with
  `<Region max="full">` under `data-screen="tv"` sat in a desk-width band with
  a third of the screen empty, because the caps stayed at desk size while the
  type and controls grew. `Region`, `Center` and `Page` now multiply a named
  cap (`form`, `feed`, `content`, `wide`, `full`) by `--screen-scale`. `prose`
  is in em and already followed the type. A custom length and a hand-written
  `max-w-(--region-*)` class do not follow. Nothing changes at the default
  scale.
- **`sable init` wires fonts and `IconProvider` on a new starter.** It did
  both only when the app already imported Sable, which a fresh `create vite`
  app never does, so the usual first run left system fonts and printed the
  provider snippet instead of mounting it. The documented behaviour now
  holds: on a Vite app `init` adds the font links to `index.html` and wraps
  `<App />` in `IconProvider`. `sable doctor --fix` is unchanged and still
  waits until something uses Sable.

## 0.32.0

From a first outside build: an agent was told "use this theme instead" with a
link to sableui.com, copied the colour tokens into the app's stylesheet and
never installed the package. The app shipped in Sable's colours with 72 font
sizes, hand-built controls and labels running out of their segments.

- **"Use Sable's theme" is a conversion, not a palette copy.** The skill, the
  package `AGENTS.md`, `llms.txt` (and so the home page an agent fetches) and
  the hosted MCP server's instructions now say it: Sable's look is its type
  tiers, spacing steps, control ladder and components, so a request for the
  theme or the look on an existing app means install, `sable init`, a preset
  for the user's adjustments, then `sable check` and moving the screens onto
  the components. `sable docs converting-an-app` opens with the route and what
  the palette-only version looked like.
- **`sable inspect` measures three more things**, sixteen in all:
  `type-size-count` (more than twelve font sizes on one screen),
  `control-height-count` (text controls at more than five heights) and
  `text-overflow` (text that runs more than 8px past the nearest box with a
  fill, an edge or a clip, or is cut off with no ellipsis). The report also
  prints how many font sizes and control heights the screen uses whether or not
  a check fired, and `--json` lists them under each page's `stats`. Like every
  inspect finding these are suggestions. A screen that was already measured may
  now show new ones; nothing to migrate.
- **One scale for every viewing distance: `data-screen`.** A kiosk, a TV and
  a projected slide are the same design read from further away, so they are
  the same scale, larger. `<html data-screen="tv">` sets `--screen-scale: 1.5`
  (`kiosk` 1.25, `presentation` 2), which multiplies every page type tier, the
  baseline step and spacing that derive from them, and the control ladder with
  its gaps, panel widths and bar heights. It multiplies the type base instead
  of replacing it, so a 14px preset is 21px on a TV. `--screen-scale` is a
  token (`sable token typographyOverrides`) for a distance in between. The
  `ui-*` chrome tiers and px or rem widths do not follow. At the default scale
  of 1 nothing renders differently; the ladder tokens are now `calc()`
  expressions, so code that parsed `--control-md` as a plain `40px` string
  must read a computed height instead.
- **A guide to screens that are not a desk.** `sable docs building-a-page`
  ("Screens at other distances") has the table for phone, tablet, handheld
  console, desk, kiosk, TV and slide: the scale, the body and control sizes it
  produces, how each is driven, what does not follow the scale, and what each
  changes besides size. New typography rule to match, and the skill asks the
  brief to say which screen each route is for. `sable inspect`'s
  small-reading-text floor follows the scale.

## 0.31.0

- **`sable inspect <url>` measures a rendered page against the foundations.**
  Lint reads source, so it could ban a class and never know how a screen came
  out. `sable inspect` loads the page at desktop and mobile widths and reports
  thirteen things lint cannot see: lines of prose past the measure, reading text
  under body-sm, centred paragraphs of five lines or more, justified text, a heading that ends on one
  word, a quotation whose opening mark is not hung, list markers inside the
  column, mixed type sizes on a line with no shared baseline, saturated colour
  over more than 30% of the first screen, a coloured action that differs from
  its background by hue only, a heading in the action colour, a pure black
  page, and a frame or divider under 1.1:1 against its surface. Every finding is a suggestion naming its rule; the command never exits
  non-zero for one. `--grayscale <file.png>` saves a greyscale capture and
  `--mode dark` measures the other colour mode. It drives Puppeteer or
  Playwright when the project has one; without either, `--probe` prints the
  in-page script for any browser tool and `--report` formats what it returns.
  `sable check` lists it among the review steps.
- **The visual review has a fixed set of captures.** No command can score how
  a screen looks, and a build that passed lint and the contract grade was
  being reviewed from whatever single screenshot the agent chose to take.
  `sable inspect <url> --captures <dir>` saves each width full page, the first
  width in greyscale and after three presses of Tab (the focus ring), in each
  mode with `--mode both`, and lists them with what to judge in each. The
  skill has the captures judged against `sable docs craft-review`, one written
  observation per line, by a subagent given only the files and the checklist
  where one is available, and has the delivery say what was and was not
  looked at.
- **Sable's dark hairline is as clear as its light one.** The Sable theme's
  dark `--border` and `--input` measured 1.22:1 on a card, against 1.44:1 in
  light: the faintest edge of any bundled theme, and panel frames in a dark
  app were hard to find. Both rise from 40% to 70% of `zinc-700` (1.44:1 on a
  card). Borders in dark Sable apps get more visible; nothing to migrate. A
  theme test now holds every theme's dark hairline to at least its light one.
  New shape rule: a line that structures the screen is drawn at full
  strength, never thinned with opacity.
- **Direction wins, and is said out loud.** The foundations are the default for
  every build. When a user's direction, example or reference departs from one,
  the skill now builds it their way, records the departure (`sable inspect
  --accept <check> --reason "..."`, kept in `.sable/inspect.json` and not
  raised again), and ends the delivery with a short list of what the
  foundations would do instead, offered and never applied without a yes.
- **The review checklist is generated from the rules.** A foundation rule can
  name the `sable inspect` checks that measure it (`inspect: [...]`), beside
  the existing `enforcedBy`. `sable docs craft-review` lists, per foundation,
  the rules measured on a rendered page and the ones judged by eye, so adding
  a rule updates the checklist. The registry build fails when a rule names a
  check that does not exist or a check belongs to no rule. `sable docs
  adding-a-rule` is the contributor's path from something learned to a rule
  with a check.
- **Hanging punctuation, in every browser.** `sable-quote` on a quotation
  draws the quote marks for the document's language and sets the opening mark
  outside the text edge, so the first letter lines up with the lines below.
  `hanging-punctuation` does this natively and only Safari implements it.
  Write the text without typed quote marks. `TestimonialBlock`,
  `BrandLandingPage` and `AuthPage` use it. New lint rule `list-inside`:
  markers hang outside the column, which `sable-list` already does, so
  `list-inside` on a list now fails `sable lint`; replace it with `sable-list`
  or `sable-list-numbered`.
- **Colour has a foundation.** `sable docs color` holds the rules for how much
  colour a screen carries and where it goes, which no page stated before:
  most of a screen neutral, one brand colour on what the view is for, the
  action colour kept off headings and decoration, red and green kept for
  status, neutrals that lean toward the brand hue in a preset, and dark mode
  authored (a dark grey page, tones kept vivid) instead of inverted. The
  build skill, the agent rules and `sable docs creating-a-preset` point to it.
  `sable docs reviewing-a-design` gains a greyscale check: turn the captured
  route grey and confirm the primary action and focal point are still
  findable. These are judgment rules; no lint rule was added.
- **Typography says how to set and choose type, not only which tier.** `sable
  docs typography` gains three rules: paragraphs align to the start and only a
  short heading or lede is centred; text of different sizes on one line shares
  a baseline (`<Row align="baseline">`); and one family carries the product,
  with a display face as the only pairing and only when it contrasts clearly.
  `sable docs creating-a-preset` says how to pick `fonts.sans` and
  `fonts.display` by the same rules, and the review rubric checks measure,
  alignment and baselines. The measure rule and `DESIGN.md` no longer say
  `65ch`: the token is `41.5em`.
- **Shadows take the theme's ink.** The default shadow ladder was
  `rgb(0 0 0)` at low alpha, so a preset with a warm or coloured page kept
  neutral grey shadows. It is now cast in `--shadow-tint`: the hue of
  `--foreground` at a low lightness. In dark mode it resolves to black, as
  before. The Sable theme's light shadows are 12% lightness with the ink's
  faint tint in place of pure black, a difference you are unlikely to see.
  Set `--theme-shadow-color` (`theme-shadow-color` in a preset's
  `tokens.shared`) to choose the colour yourself. A preset or theme that
  writes its own `theme-shadow-*` values is unchanged, including a preset
  saved from an earlier template, which carries the old black ladder; delete
  those five tokens from it to pick up the tint.
- **The font swap no longer moves the layout.** Fonts load with
  `display=swap`, so text painted in a system face and reflowed when the web
  font arrived. Every theme CSS now declares a `"<Family> Fallback"` face for
  each web font it names (`"Figtree Fallback"`, `"DM Mono Fallback"`, and the
  same for the other five themes): Arial, Georgia or Courier New, scaled with
  `size-adjust` and given the web font's ascent, descent and line gap. It sits
  second in `--font-sans`, `--font-mono` and `--font-display`, with a regular
  and a bold face where the web font has a bold. Measured in Chrome on Windows
  against the loaded font: DM Mono's fallback was 8.4% narrow (Consolas) and
  is now within 0.1%; a line of Figtree body text was 1.5% narrow (Segoe UI)
  and is now within 0.4%, bold from 2.4% wide to 1.2% narrow; the baseline no
  longer moves, where it dropped 1 to 5px. Themes with a wider face gain more
  (Inter 7.2% to 0.2%, Work Sans 10.3% to 0.4%, Unbounded 26% to 0.5%).
  Single labels still differ by a percent or two, since one scale cannot match
  every string. Nothing to do if you use a theme's stack. A stack you set
  yourself is untouched; add `"Figtree Fallback"` after `"Figtree"` to get the
  same. An app that never loads the web font now renders in Arial and Courier
  New in place of the platform's system fonts, and `sable doctor` already
  warns about that app. The numbers come from `@capsizecss/metrics` through
  `scripts/font-fallbacks.mjs`.
- **Two review passes join the finish checklist.** `sable docs
  testing-with-real-data` swaps a surface's sample data for the realistic worst
  case of every value it renders (the long and the two-letter name, the missing
  field, a count of one, the empty and the huge list, other scripts, doubled
  text size) and maps each break to the Sable part that handles it. `sable docs
  layout-stability` watches a slow, cold load and the updates after it, and
  names the cause of anything that moves on its own. `sable check` now lists
  both among the steps no tool can verify, so the checklist has nine steps.
- **A gate for what should not move.** `sable docs choosing-motion` now starts
  by asking whether a thing animates at all: nothing eases in on a keyboard
  action, nothing travels on a surface met a hundred times a day, and data
  being read moves only when a value changed. `reviewing-motion` and the audit
  guide look for motion to take away, list what was kept and why, and say what
  breaks when an animation is removed (a hidden start state, code waiting on
  its end).
- **Corrections become rules.** `sable docs learning-from-builds` describes how
  to collect what the user corrected in a session (said, edited by hand,
  nudged, reverted), generalise each to a class of component, and propose it
  with a confirmed reason before writing it into the project's instructions.
- **Audit reports that can be answered.** Findings are numbered with a
  `file:line`, each repair is stated as before, after and why with the exact
  value, and the report ends with "Decisions for you" and "What held up".
- **`sable doctor` reads the viewport.** It warns when an app pads for safe
  areas (`SafeArea`, `BottomNav`, `env(safe-area-inset-*)`) without
  `viewport-fit=cover`, where every inset is 0, and when the viewport locks
  zoom. `reviewing-a-design` gains an "On a phone" section listing what the
  stylesheet already handles and what the app still owns, and `color-mode`
  shows how to keep `theme-color` in step with the mode.
- **New lint rule: `viewport-height`.** `h-screen`, `min-h-screen` and `100vh`
  are the viewport with the phone's toolbar hidden, so a bottom bar sits under
  it. Use `h-dvh` for an app shell and `min-h-svh` for a page section. Heights
  behind `lg:` or wider are left alone. AppShell's own root moves from
  `min-h-screen` to `min-h-svh`. **Migration:** `sable lint --since 0.30.0`
  lists the new rule; replace the class it names.
- **Parts hold up with long, unbreakable and missing values.** Fed an email
  address, a long compound word or a translated label in a 280px column: a
  `SelectTrigger` truncates its value on one line, where it wrapped out of the
  control; `PageHeader` and `SectionHeader` titles, `Toast` copy, `EmptyState`
  copy and an `Entity` `subtitleWrap` line break inside a string with no
  spaces; a `Badge` or `Pill` wider than its container ends in an ellipsis;
  one long `Breadcrumbs` crumb truncates; a `CardHeader` title keeps its
  column beside a wide `CardAction` and `CardFooter` buttons wrap; `MenuContent`
  stops at 20rem and wraps its rows. `RelativeTime` renders nothing for a
  `null` or `undefined` date, which read "almost 57 years ago" or "undefined".
  A string label that is cut off in `Entity`, `SideNav`, `Sidebar` and
  `Breadcrumbs` now carries a `title`. `Sidebar`'s rail border follows the
  reading direction (`border-e`), so it sits on the content side in RTL.
  Short labels render as before. If you target the rail with `border-r` in a
  selector or a test, it is `border-e` now; a `MenuContent` that needs more
  width takes `className="max-w-…"`.
- **Blocks and page shells, run against the data they will really get.** Every
  block and all nine page shells were rendered with long names and compound
  words, other scripts, missing fields, zero, one and a thousand rows, and
  numbers in the millions, at 320px and up. Forty-three blocks and eight
  shells changed. `DeliveryOptionsBlock`, `StreakBlock`, `ScheduleBlock` and
  `TrafficSourcesBlock` no longer throw on an empty list; counts are plural
  only when they are ("1 project", "1 member") and carry separators;
  `InvoicePreviewBlock`'s discount label comes from the data; initials are
  built from whole characters, so an emoji name is not half a glyph; long
  headings, links and body copy break inside their card instead of scrolling
  the page; `InviteTeamBlock` and `ProjectCollectionBlock` cap their avatar
  stack. Copies you already own are unchanged: `sable block <Name> --code`
  shows the current source. `NotificationListBlock`'s sample rows gained an
  `id`.
- **More parts that keep their shape.** A `CardAction` takes at most half the
  header, so a long status badge no longer leaves the title one word per
  line; `CardTitle`, `CardDescription`, a `Field` description, a `RadioCard`
  title and description and a chat `Bubble` break inside a URL; a `ToolCall`
  in a `Message` with a short answer keeps its full width, where it collapsed
  to a sliver; `PageHeader` actions wrap under the title when they do not
  fit; `BottomNav` items share the bar equally and truncate their labels,
  where long ones overprinted each other; a `SettingsMenu` trigger shrinks
  before it pushes the composer's Send button out; the term column of
  `sable-list-dl` stops at 55% and wraps; `AvatarGroup` writes "+1.3K" past
  999; `Sparkline` skips a `NaN` reading, which used to draw nothing;
  `RelativeTime` renders nothing for a `NaN` time.
- **Two things stopped moving after load.** `ShowMore collapsedLines` paints at
  its line height, where it painted at 96px and eased to it half a second
  later, moving everything beneath. The Sable theme's `--measure-prose` is
  `41.5em`, not `65ch`: `ch` follows the "0" of the face being painted, so
  paragraphs re-wrapped when the web font arrived. A theme that wants a
  different measure sets the token.

## 0.30.0

- **SideNavGroup and SidebarGroup: `collapsible`.** A rail too long to scan
  (a docs or component catalog) folds by section: the group's label becomes a
  disclosure button with a chevron, and its items leave the page while closed.
  `defaultOpen` sets the start; `open` with `onOpenChange` controls it. It
  stays a list of links, which is why this is a prop here and not a Tree:
  Tree's rows are treeitems walked with the arrow keys, right for files and
  layers and wrong for site navigation. A Sidebar collapsed to icons shows
  every group's items, since there is no label to press. sableui.com's own
  rail uses it: the section holding the current page is open, and arriving in
  another section folds the rest.
- **CollapsiblePanel closes smoothly inside a flex column.** As a flex item
  the panel's automatic minimum height was its content, so it could not
  shrink: it faded, held its full height, then snapped shut when it unmounted.
  It now carries `min-h-0` and the height eases to zero. Opening was not
  affected.

## 0.29.0

An app moved from 0.6.2 to 0.28.0 in one step. Doctor passed, grade reported
nothing and `tsc` failed on one import; three regressions shipped anyway. This
release is what that upgrade showed.

- **`sable upgrade` prints what the move can break.** After the install it
  lists the changelog's breaking and migration entries between the two
  versions, before init's report. `sable upgrade --since 0.24.0` prints them on
  demand and installs nothing (`--json` returns them as `upgrade.notes`), for
  an app upgraded another way. It reads the installed changelog, so it needs
  no network.
- **Doctor says when a compiled preset has gone stale.** The stylesheet from
  `sable preset --css` is a copy made once. When the tones were renamed, the
  preset JSON was read under the new names and `sable preset --check` passed,
  while the stylesheet the app imported kept declaring `--tone-edition`, which
  nothing reads. Doctor now compiles each preset in `.sable/presets` again and
  warns when a stylesheet that carries its tokens differs, naming the tokens.
- **A solid icon that draws the outline is reported.** `reiconIconSet` carries
  the solid weight for nine glyphs and draws the outline for the rest, so a
  favourite star looked the same pressed and unpressed. The set now warns once
  per name in development, and the new `solid-icon-outline` lint rule flags
  `<Icon variant="solid">` on any other contract name when the linted files
  mount `reiconIconSet` and never compose `reiconSolidIconSet`. A name the rule
  cannot read (`name={item.icon}`) is left to the console warning.
  `registry.json → iconContract.solidCore` lists the nine.
- **Two close buttons in a side sheet are reported.** The new
  `sheet-double-close` lint rule flags a `SheetClose` in the header (or one
  that draws an x) inside a left or right `SheetContent`, which has shown its
  own close button since 0.25.0. A labelled footer action is left alone.
  Remove yours or pass `showCloseButton={false}`.
- **Slider: `--slider-track` and `--slider-fill`.** The rail and the fill read
  their own tokens, defaulting to `--secondary` and `--primary`, so a rail that
  is too faint on a surface or a fill a bright brand colour cannot mark is
  retuned without rebinding `--primary` on the slider.
- **Sidebar and SideNav rows: `--nav-item-radius`.** The item, the brand row
  and the gliding highlight read it, defaulting to the list-row radius, so an
  all-pill theme sets `--nav-item-radius: 9999px` instead of a border-radius
  rule aimed at the rail's links.
- **Icons: `album`, `disc`, `library` and `sort`**, with the spellings other
  sets use for them (`vinyl`, `cd`, `arrow-up-down`, `library-big` …) as
  aliases.
- **Fewer false "rebuilt part" notes in grade.** A font utility
  (`font-brand`) is no longer read as a rebuilt `SidebarBrand`; a
  `*-progress` wrapper around a slider is a scrubber, not `Progress`; an app
  component whose last word matches a part of something else (`QueuePanel`
  against PanelGroup's `Panel`) is not listed as named for it; and the density
  ladder a compiled preset declares is not reported as a fixed height.
- **`inline-color` says how to mark a palette file.** A module that is the
  brand's source palette opens with `// design-lint-disable inline-color --
  <why>`; an unclosed disable covers the rest of the file, so it takes one
  line, not one per colour.

## 0.28.0

- **Doctor says when a newer Sable is out.** An app stayed on an old release
  until someone remembered `sable upgrade`. `sable doctor` now asks npm, at
  most once a day, and warns with what changed since the installed version;
  `init`, `check` and the Stop hook all run doctor, so the note reaches whoever
  is building. It only warns: the agent is told to offer `sable upgrade`, not
  to run it unasked. `sable upgrade --check` asks on demand and installs
  nothing. This is the CLI's first network request. It sends nothing about the
  project, caches its answer in the OS temp directory, is skipped in CI and for
  a linked or workspace copy, stays silent offline, and `SABLE_NO_UPDATE_CHECK=1`
  (or `NO_UPDATE_NOTIFIER`) turns it off. **Added:** a `warn` at most; no check
  fails because of it.

## 0.27.0

- **`sable gap`: a part Sable lacks goes on record.** A build that needed
  something Sable does not ship used to say so in its summary, and the summary
  ended with the session. `sable gap "<need>" --search "<query>" --missing
  "<smallest addition>" --stand-in <file>` writes it to `.sable/gaps.json` with
  what the search returned, so "nothing fits" carries its evidence. Recording
  the same need from another screen adds that file to the record. `sable check`
  marks an app-owned surface in a stand-in file `[gap: <id>]`. After an
  upgrade `sable doctor` runs the search again and warns when Sable returns a
  part it did not before; `--close --with <Name>` or `--keep` answers it.
  `--report` prints every gap as markdown, the most repeated first, to send
  upstream. A gap never fails a check. **Added:** nothing existing changed.
- **Guidance says which lines a lint rule enforces.** A component's
  `usage.bestPractices` entry takes `enforcedBy: ["component-restyle"]`, and
  `sable component` prints it beside the line as `[lint: …]`. The build
  rejects an id that is not a live `sable lint` rule. Button, Pill, Avatar and
  Table carry the first four. **Added.**
- **The component chooser cannot name a component that is gone.** The build
  fails when `llms/tasks/choosing-a-component.md` names something the catalog
  does not export. **Changed:** package build only.
- **The CLI log records how much each call printed.** With `SABLE_CLI_LOG` set,
  every line carries `bytes`, and `sable grade --cli-log` reports the total and
  the share per command, so an evaluation can see what the retrieval surface
  costs in context as well as whether it was reached. **Added.**

## 0.26.0

- **SliderField: a slider drawn as a field.** The whole box is the track, the
  fill is the value's share of the range and the number sits inside it, so a
  bounded property takes one control where it took a Slider with a ScrubField
  beside it, and the drag target is the full field. Double-click, Enter or a
  typed digit turns the readout into a text input; Escape puts back the value
  from before. It sits on the field ladder (`md`, `sm`, `xs`) and reports a
  settled change through `onValueCommitted`. **Added:** nothing existing
  changed.

## 0.25.1

- **One look for a conversation, with a person or with an assistant.** The
  reader's own message is `tint` and the other person's is `outline`
  everywhere: AgentRunBlock, ChatThreadBlock, ChatPanel and LandingPage set
  the reader's side in solid `primary` (and the other in `muted`), so a chat
  with an assistant read dark and heavy beside MessageReactionsBlock. Bubble's
  guidance names the light pair as the usual one; `muted` and `primary` stay
  for a busy or dark surface. **Changed:** those four render lighter; no API
  changed.

## 0.25.0

- **Small text gets its line height back, and a title sits closer to its
  description.** `text-title-sm`, `text-body-sm` and `text-mono-md` snap their
  line height to half a baseline step. Their ratio falls between two whole
  steps, so whole-step rounding dropped them to about 1.2 (13px on a 16px
  line): rows read cramped beside card titles at 1.5, and wrapped descriptions
  read as a block. They now hold about 1.45 to 1.55 (13px on 20px), and two
  such lines are whole steps again. CardHeader drops the gap between its title
  and description: the two are spaced by their own leading, like a row's two
  lines. **Changed:** anything set in those tiers is taller: a two-line Entity
  row by one step (8px at the defaults), a `body-sm` table cell by half a
  step, a wrapped description by half a step a line. A card header with a
  description is about the same height as before.
- **One type role, one tier, across the blocks.** An audit of every text style
  on the canvas found the same role set in different tiers from block to block.
  Now: a headline figure is `text-mono-xl` everywhere (PricingCardBlock,
  SubscriptionBlock and InvoicePreviewBlock set theirs in `text-heading-2`,
  the sans, beside balances and KPIs in mono); a number in a row or ledger is
  `text-mono-md`, the size of the text beside it (CartBlock, StorageBlock,
  RecentOrdersBlock, InvoicePreviewBlock, DeliveryOptionsBlock and
  DashboardPage used `text-mono-sm`, two sizes smaller, or the sans); a row's
  name is `text-title-sm` over `text-body-sm`, as Entity sets it (ScheduleBlock
  events and CommentThreadBlock authors were `text-label-md`, a size down);
  ProductCardBlock's badge is `sm` like every other filled badge in a card.
  Meter's and Progress's value labels move from `text-mono-sm` to
  `text-mono-caption`, the size of the label they sit beside.
  A chart's centre figure and PricingTableBlock's prices are `text-mono-xl`
  too. And a title over its supporting line is spaced as CardHeader spaces
  it wherever it is set by hand (ProfileCardBlock, EventCardBlock,
  ReserveTableBlock), where each block had picked its own gap.
- **`useToday`, and blocks that hydrate on any clock.** `useToday()` gives
  today on the reader's clock without a hydration mismatch: a fixed day on the
  server and while hydrating, the reader's own straight after, and the next
  day's once midnight passes. ScheduleBlock, DeviceComparisonBlock,
  EventCardBlock, DeliveryOptionsBlock and ReserveTableBlock date themselves
  from it; they read
  `new Date()` at module scope, so a server and a reader either side of
  midnight rendered different text.
- **A date range changes once, on the second pick.** DatePicker `mode="range"`
  committed `{ from, to: undefined }` on the first pick, so a stray click and
  Escape replaced a complete range with half of one and emptied the form field.
  The first pick is now held in the picker and shown as the start, in the
  calendar and on the trigger;
  `onValueChange` fires when the end is picked. **Changed:** code that reacted
  to the half range on the first pick no longer sees it.
- **Edge fades attach to an element that appears later.** `useEdgeFade` takes
  `present`; CodeBlock passes it, so switching out of prompt mode fades the
  code like any other block.
- **Quieter lists, and a label for a group of rows.** `CardList divided={false}`
  drops the hairline between rows: the rows are spaced by padding alone, a card
  padding clear of the header, the footer and the card's edge. The new
  `CardListLabel` names a group of rows ("Signed-in devices", "Sources",
  "Recent"); in a quiet list a label after the first row sets its group off
  with space, and the footer below draws no rule. CartBlock is a quiet list too. SecurityBlock, CitedAnswerBlock and SearchBlock use
  both, in place of a hand-padded heading between ruled rows. SearchBlock's
  status line ("Recent", "3 results") is now the list's label rather than a
  line of the header.
- **A lighter own-side bubble.** `Bubble variant="tint"` is the reader's own
  message as a wash of the brand colour over the thread's surface, for a short
  thread where the solid primary bubble reads dark and heavy.
  MessageReactionsBlock pairs it with `outline` for the other party.
- **Reactions can live inside the bubble, with faces.** A `BubbleReactions` row
  placed as a Bubble's last child sits under the text, and its pills become
  soft chips a faint step off the bubble, tinted with primary for the
  reader's own, so the emoji and the faces carry the row.
  `BubbleReaction` takes `avatars`: with up to three people the pill shows who
  reacted in place of the count, past three the count. MessageReactionsBlock
  uses both; its `reactions` data now lists who reacted, not a number. A row
  under the bubble is unchanged.
- **RecentOrdersBlock lines up at any width.** Customer is now the first
  column: hiding the order number in a narrow card left the first visible
  column without the card's inset, 16px left of the title.
- **A card's seams hold up around lists and tables.** A CardFooter after a
  CardList or a flush CardContent draws its hairline and padding even when a
  visually hidden node sits between them (the `sr-only` live region that
  announces a removed row); before, the footer lost both, and CartBlock's
  totals and SecurityBlock's button sat on the last row. A flush CardContent
  under a CardHeader is set off by half the card padding, so a table's column
  labels no longer touch the description (DashboardPage's own `mt-4` is gone).
  A trailing control up to 8px taller than an Entity's text no longer makes
  its row taller, so a list mixing Switch, Badge and small Button rows is even.
- **New: Pill `appearance="ghost"`, and reactions use it.** Nothing drawn at
  rest, a hover fill off the surface, and a primary tint with no edge when
  selected. BubbleReaction and BubbleReactionAdd wear it: a row of hairline
  capsules under a bubble outweighed the two emoji in it, and now only the
  reader's own reaction is a chip. Nothing to migrate; a Pill you set to
  `outline` yourself is unchanged.
- **Seven blocks polished.** SearchBlock's field, filters and status line are a
  divided CardHeader, and its floor is four rows by construction, so a full
  list ends on the card's edge instead of over a blank strip. CartBlock puts
  the free-shipping note under the button it qualifies. RecentOrdersBlock
  drops the order number and then the date by its own width, so a narrow card
  shows customer, status and total without scrolling. CitedAnswerBlock's
  citations are numbered chips that match the source list, follow the
  punctuation and never start a line. ScheduleBlock is a day agenda: start
  times in a column, each event a block in its calendar's palette colour with
  the people in it, dated from the page load.

- **Five new blocks show components working together.** `AgentRunBlock` is one
  agent turn: send a follow-up and an AgentAvatar thinks, a ToolCall runs, the
  answer arrives as StreamingText and the ChatComposer's send becomes stop.
  `PostBlock` is a feed post with RelativeTime, ShowMore and LikeButton.
  `ReserveTableBlock` books a day with a bare Calendar and a NumberField, then
  eases down to a confirmation (a DateTile, the party size and a ConfirmButton
  to cancel). `DeliveryOptionsBlock` picks a RadioCard and rolls the total.
  `PhotoAdjustBlock` is a small inspector: PropertyRows that pair a Slider with
  a ScrubField, a ColorField tint, and Reset and Save at the foot, applied live
  to the photo. Copy any of them with `sable block <Name>`.
- **Four more blocks for everyday product moments.** `StorageBlock` shows a
  Meter against a plan and a two-press Clear cache that becomes a Progress bar,
  shows a Skeleton for the size being recalculated, and ends in a toast.
  `StreakBlock` puts a habit's current and longest run over sixteen weeks of
  ActivityHeatmap, with Pills that switch the measure. `ShareBlock` invites
  people from a multi-select Combobox with a role Select, and copies the link
  from a split button in a ButtonGroup. `SearchBlock` is a search panel with
  its three answers: Skeleton rows while it works, results with the match
  highlighted, and an EmptyState with a way out. StorageBlock and ShareBlock
  report through `toast`, so the app needs a `ToastProvider`.
- **PhotoAdjustBlock takes its photo as `image`.** The photo is the block's
  input, not its copy, so it is the one piece of media a block takes as a prop:
  `<PhotoAdjustBlock image={url} />`. Without it the preview paints seeded art,
  so an app importing the block never requests a path only sableui.com serves.
  The docs pass their own photo in.
- **Six more blocks fill gaps in the catalog.** `CartBlock` is a cart and its
  order summary: lines with a NumberField and a remove button, a total that
  rolls, and an empty state. `SubscriptionBlock` is the current plan in billing
  settings, with a seats Meter, the payment method and a cancel that can be
  taken back. `SecurityBlock` puts two-factor, passkeys and the signed-in
  devices in one card. `CommentThreadBlock` is a thread with replies one level
  in and a composer that knows what it replies to. `RecentOrdersBlock` is a
  DataTable card for a dashboard, with a status filter and clickable rows.
  `CitedAnswerBlock` is an assistant's answer with numbered citations, each
  previewing its passage in a ContextCard, over the list of sources.
- **New: `IconTile`.** One icon on a small square tile, sized and cornered like
  a square Avatar, filled from the surface's well, the muted surface or a
  palette family. FeatureGridBlock, SearchBlock and LandingPage hand-built it
  three different ways; they now use it.
- **Looks that blocks used to fake with classes are variants now.**
  `ToggleGroup appearance="tiles"` makes each Toggle a stat tile that switches a
  chart (DeviceComparisonBlock); Card `variant="featured"` is the raised surface
  with a primary edge (PricingTableBlock's recommended tier); Avatar `cutout`
  rings an avatar in the surface it sits on (ProfileCardBlock); CardHeader
  `divided` closes a header with a hairline (ChatPanel); CommandMenuPanel
  `elevation="raised"` and Browser `elevation="hero"` replace `shadow-*`
  classes. All of them read existing tokens.
- **Breaking: block callbacks follow one naming rule.** A callback names the
  verb the person performed and takes one typed payload; two different answers
  get two callbacks; a toggle reports `on<State>Change`; a list row reports its
  id first. The rule is in CONTRIBUTING.md. To migrate:
  - `FeedbackFormBlock`: `onDone(sent, feedback?)` → `onSkip()` and `onSend({ score, notes })`.
  - `EventCardBlock`: `onRespond("join" | "decline")` → `onJoin()` and `onDecline()`.
  - `PricingTableBlock`: `onChoose(tier, period)` → `onChoose({ tier, period })`.
  - `MessageReactionsBlock`: `onReact(messageId, emoji, on)` → `onReactionChange(messageId, { emoji, reacted })`.
  - `NotificationSettingsBlock`: `onChange(id, on)` → `onSettingChange(id, enabled)`.
  - `ProfileFormBlock`: `onSave(formData)` → `onSave({ displayName, handle, bio, timezone })`.
- **Every card block's title is a heading.** CardTitle renders as `h2` in a
  card block (`h3` under a block's own heading, as in PricingTableBlock), so a
  dashboard built from blocks can be navigated by heading. A figure in the title
  slot, such as a balance, stays a `div`. A test holds every block to it.
- **The new blocks speak once, and only when something happened.** SearchBlock
  announces "Searching" once (its spinner is decorative) and its list has a
  floor, not a fixed height, so a roomy density no longer spills out of the
  card. AgentRunBlock keeps one live region mounted and changes its words.
  PostBlock's comment button is named "24 comments", and its ellipsis opens a
  real menu (`onPostAction`), with `onLikeChange` and `onSaveChange` beside it.
  PhotoAdjustBlock names each field "Exposure value" beside the "Exposure"
  slider. StreakBlock says "Longest 23 days". ShareBlock's link access is
  controlled and reported (`onAccessChange`), its invite toast waits for
  `onInvite` (return a promise and a rejection says the invites were not sent),
  and its copy group is named "Share link".
- **Sample dates follow the calendar.** ReserveTableBlock, StreakBlock,
  DeliveryOptionsBlock, DeviceComparisonBlock and EventCardBlock date their
  samples from the page load, as PostBlock does, so none opens on a day that has
  passed.
- **The Blocks page gives feedback, and sample links stay put.** It mounts a
  ToastProvider, so StorageBlock and ShareBlock show their toasts there. Sample
  links in blocks and page shells (`/docs/getting-started`, `/pricing`, sites on
  `.example`) no longer open the docs' 404 when clicked on sableui.com; the
  source you copy is unchanged. The page-shell previews are built from the
  catalog, so a new pattern opens without a docs edit.
- **Page shells tidy up.** BrandLandingPage lays its illustration out with
  `Grid`, FeedPage's images fall back to seeded art instead of a broken-image
  glyph, and the block contract in CONTRIBUTING.md now matches the blocks:
  callbacks for each outcome, no app-specific hooks in patterns, headings,
  live regions and relative dates.
- **A Calendar given a width fills it.** `className="w-full"` now spreads the
  seven columns across the container, so the first and last days sit on its
  edges. Before, the grid stayed at its own width on the start side while the
  month arrows spread out. In a container narrower than seven day cells, the
  cells now give up width instead of running out of it. A calendar at its
  natural width is unchanged.
- **ToolCall shows the tool's name by its own width, not the window's.** The
  mono name after the title appears once the call is 24rem wide. In a narrow
  card on a wide screen it used to squeeze the title to an ellipsis.
- **ApprovalBlock and DeviceComparisonBlock hold together when narrow.** Below
  its designed width ApprovalBlock stacks its three answers with the primary on
  top, where they used to run out of the card. DeviceComparisonBlock puts its
  totals under the title by the card's width; it used the window's, so a narrow
  card on a desktop crushed the title into a sliver.
- **The Customize canvas has fifteen more scenes:** the nine new blocks, and six
  that already shipped (Approval, VerifyCode, GoalProgress, DeviceComparison,
  MessageReactions, DangerZone).
- **New guides for the first hour.** `sable docs nextjs` covers the App Router:
  the `"use client"` providers file and root layout `sable init` prints, and a
  script that applies the stored colour mode before first paint.
  `sable docs color-mode` covers light, dark and system, a dark default, and the
  stylesheet every alternate theme needs. `sable docs troubleshooting` maps each
  `sable doctor` check to the symptom you see. On sableui.com they are pages
  under Guides, beside the two migration guides, which now have pages too.
- **The setup docs match what `sable init` does.** It wires the fonts and
  IconProvider itself only on Vite; on Next.js it prints them, and it never adds
  antialiasing or theme CSS. The README, AGENTS.md, llms.txt and the registry's
  `consume` block now say so, and agent setup is described once, in AGENTS.md.
  llms.txt no longer claims icons fall back to Reicon without an IconProvider
  (they render nothing), and AGENTS.md's tone example names a real token.
- **Every component that needs the client says so.** Button, Card, Input,
  Dialog, Tooltip, Icon and some 45 other modules called hooks without a
  `"use client"` directive, and the build keeps each module's own directive and
  adds none, so rendering `<Button>` in a Next.js Server Component threw. They
  carry it now, and `use-client.test.ts` fails on any module that calls a hook,
  creates a context, sets a handler or passes a function prop without it.
- **A failed `toast.promise` stays until it is read.** The promise's error
  outcome, a success carrying `actionProps`, and a `toast.update` that turns a
  toast into an error or gives it an action now persist like `toast.error`,
  unless they name a `timeout`. Before, they took the provider's five seconds.
  The same applies through `useToast()`.
- **Every word a component supplies can be translated.** One convention, now in
  CONTRIBUTING.md: a flat `<role>Label` prop with an English default, or a
  function when the words carry a value. New: Dialog and Sheet `closeLabel`;
  Banner and ToastProvider/ToastClose `dismissLabel`; Pagination
  `previousLabel`, `nextLabel`, `pageLabel(page)`; CodeBlock `copyLabel`,
  `copiedLabel`; ChatComposer `attachLabel`; SearchInput `clearLabel`;
  CommandMenu `searchLabel`, `clearLabel`, `resultCountLabel(count)`; Video
  `playLabel`; Marquee `pauseLabel`, `playLabel`; ShowMore `moreLabel`,
  `lessLabel`; Feedback `ratingLabel`; Attachment `uploadingLabel`; DatePicker
  `timeLabel`, `hourLabel`, `minuteLabel`; ColorField `transparentLabel`,
  `hexLabel`, `eyedropperLabel`; ComboboxInput/ComboboxChips `toggleLabel`,
  ComboboxChips `removeLabel`; NumberField `decrementLabel`, `incrementLabel`;
  ScrubField `dragLabel`; FontPicker `searchPlaceholder`, `emptyLabel`; TreeRow
  `expandLabel`, `collapseLabel`; AppShell `skipLinkLabel`; Carousel `label`,
  `previousLabel`, `nextLabel`, `slideLabel`, `positionLabel`, `dotsLabel`,
  `dotLabel`, `pauseLabel`, `playLabel`; MenuLinkItem `newTabLabel`.
  `aria-label-literals.test.ts` fails on a literal `aria-label` in a component.
- **Standalone icon buttons reach 44px under touch.** Dialog's and Sheet's close,
  Banner's and Toast's dismiss, CodeBlock's copy and Carousel's prev/next
  arrows grow their hit area to 44px
  on a coarse pointer without moving a pixel (`hitTargetTouch` in
  `lib/hit-target`). Controls packed in a row (pagination numbers, calendar
  days, chips, tree disclosures, carousel dots) keep the 24px WCAG floor: their
  spacing, not their slop, sets the target. The accessibility foundation now
  says so instead of promising 44px everywhere.
- **Pickers and fields take part in forms.** DatePicker takes `name`, `form`,
  `required`, `readOnly` and submits `yyyy-MM-dd`, `yyyy-MM-ddTHH:mm`, `HH:mm`,
  or `yyyy-MM-dd/yyyy-MM-dd` for a range; a required picker, including inside
  `<Field required>`, blocks submit and focuses its trigger. ColorField submits
  `#rrggbb`, `#rrggbbaa` or `transparent`; DisclosurePicker and FontPicker
  submit the chosen value, even while closed; ScrubField submits its committed
  number. DatePicker and ScrubField forward `ref` and the props a Field clones.
- **DatePicker picks ranges and times, in your locale.** `mode="range"` picks
  `{ from, to }` in two picks and closes (`DateRange` is exported).
  `granularity="time"` is a time-only field. `locale` (a date-fns locale)
  localises the calendar and the label together.
- **ScrubField's Escape reverts.** It committed the draft it meant to discard,
  and Enter reported the value twice.
- **One size ladder for fields.** `sm` on Input, ComboboxInput, ComboboxChips,
  NumberField (also `xs`), DatePicker and DisclosurePicker/FontPicker, so a
  toolbar row of `sm` fields and `sm` buttons is one height.
  `prop-vocabulary.test.ts` holds them to the same ladder.
- **DataTable sorts server data.** `sort` + `onSortChange` control the sort and
  `manualSorting` skips the local sort, so a sortable header on server-paged
  rows reports the click instead of reordering one page. Strings compare with
  `Intl.Collator` (new `locale`): case-blind, accent-aware, "file2" before
  "file10". DataTable forwards `ref` and DOM props to its `<table>`. The sort
  header is now TableHead `sortable` / `sortDirection` / `onSort`, for
  hand-built tables too.
- **ContextMenu has Menu's parts.** Every part below the trigger is now Menu's
  own: ContextMenuItem takes `icon` and `description`, and ContextMenuLinkItem,
  ContextMenuSubmenu, ContextMenuSubmenuTrigger, ContextMenuRadioGroup,
  ContextMenuRadioItem and ContextMenuCheckboxItem are new. MenuLinkItem with
  `target="_blank"` tells screen readers it opens a new tab.
- **Tabs stand vertically and scroll when they overflow.**
  `orientation="vertical"` is styled; a list wider than its room scrolls with an
  edge fade and brings the active tab into view; TabsPanel shows a focus ring.
- **Smaller fixes.** Tooltip caps at 20rem. AccordionTrigger takes
  `headingLevel` (2–6). SheetContent takes `showCloseButton`. WorkspaceCanvas
  takes focus from the skip link, and Workspace and AppShell take `mainId`.
  Entity rows take `render` for router links, with `aria-current="page"` when
  selected. RelativeTime takes `now` and `locale`, and renders unparseable input
  as text instead of throwing. ColorField swatches show a focus outline and take
  `{ value, label }`. The standalone Tree toggle shows a focus ring and points
  the right way under RTL. Carousel's inactive dots clear 3:1 (70%, from 40%).
  Calendar's months wrap by the room they have, not the viewport's `sm`
  breakpoint. Combobox documents ComboboxValue, ComboboxClear and
  ComboboxItemIndicator. Every exported component sets `displayName`.
- **AGENTS.md says Sable does not support RTL yet.** Layout mirrors; directional
  icons and Carousel's arrow keys do not.
- **Breaking: `styles.css` no longer scans the package.** The published
  stylesheet carried its own `@source` over all of `dist`, so every app
  generated the classes of every component, block, pattern and `*.meta.js`
  example string whatever it scanned itself, and `sable sources` trimmed
  nothing. Your stylesheet now owns the scan, as the README's recipe and
  `sable init` already set it up. Measured, minified and gzipped: the
  whole-package `@source` is about 49 KB, `sable sources` for Card, Button and
  DataTable about 26 KB (it was 49 KB either way before), and Sable's own CSS
  with nothing scanned about 20 KB. The README's figures said 32 KB and 12 KB;
  they now say what ships. The build, `check-package` and `themes.test.ts` all
  refuse a stylesheet with an `@source` in it.
- **`motion="off"` and `<MotionScope level="off">` still CSS motion.** A theme
  declares its durations already multiplied by `--motion-scale`, and a custom
  property inherits as a finished value, so on a scope's plain wrapper
  setting the scale changed nothing: hover colours, pops, fades, slides and
  disclosures kept playing inside an "off" scope (a `motion-interactive`
  measured 0.15s). The policy rule now zeroes the duration ladder wherever
  `data-motion="off"` or `"reduced"` is written. The OS preference and
  `<MotionProvider>` on `<html>` worked before and still do.
- **Focus is visible under forced colors.** Components draw focus as a
  box-shadow ring, which Windows High Contrast removes. `styles.css` now puts
  a 2px `Highlight` outline on `:focus-visible` under `forced-colors: active`,
  for every component at once. The accessibility foundation's claim and its
  no-go now match what ships.
- **Server rendering without a theme flash or a hydration mismatch.**
  `SableThemeProvider` no longer reads storage or the media query while
  rendering: the server and the hydrating client render the defaults, the
  stored choice arrives in the re-render React makes right after hydration,
  and the provider writes `<html>` only after hydration. New
  `sableThemeScript(options)` and `<SableThemeScript />` (from
  `@sableui/react` and `@sableui/react/themes`, safe in a Server Component)
  apply the stored mode and preset before first paint: inline it in `<head>`
  with the provider's options and put `suppressHydrationWarning` on `<html>`.
  A client-only app reads the stored choice on its first render, as before.
- **Inline `target` getters stop churning.** `SableThemeProvider` and
  `MotionProvider` keep `target={() => el}` in a ref, so a parent re-render no
  longer re-runs their DOM writes (the theme provider injected a
  transition-suppressing sheet and forced a reflow each time; the motion
  provider removed and re-set `data-motion`). `applySableColorMode` and
  `applySableTheme` do nothing when the element is already in that state.
- **`useSableTheme()` without a provider reports what `<html>` shows.** It
  used to answer "dark" whatever the page said; it now reads `.dark` and
  `data-sable-theme` and follows them.
- **A preset whose CSS is missing says so.** Each bundled theme declares
  `--sable-theme-id`; in development, `SableThemeProvider` warns once when
  `data-sable-theme` names a bundled theme the page is not painting, and names
  the import that fixes it.
- **Verdant's overlay is a surface again.** It was authored at 60% and 70%
  alpha, so `bg-overlay/85` behind a media pill multiplied it again (3.6:1
  over a white photo) and its scrim dimmed about half as much as every other
  theme's. It is opaque, like the contract says, and `themes.test.ts` now
  holds every theme's overlay to alpha 1 and its ink to 4.5:1 on
  `overlay/85` over white.
- **The chart palette is in the contract.** `CHART_TOKENS` (`chart-1` …
  `chart-8`) is documented in `sable token`, mapped to `bg-chart-n` /
  `fill-chart-n`, and gated for every bundled theme in light and dark:
  neighbours apart under normal vision and protanopia/deuteranopia, every
  series at least 2:1 on the page and a card. The gate found the amber
  `chart-4` at 1.85:1 on Meridian's, Prism's and Ember's tinted light pages;
  those three now deepen it.
- **Compact type only ever compresses, under any theme.** The workspace remap
  read each tier's default size, not the theme's `--type-<tier>-size`, so a
  preset that set a tier below the ui tier saw it grow inside a compact panel.
- **`Presence` follows the theme's tempo.** Without a `duration` it takes
  `--motion-duration-enter` / `--motion-duration-exit` and enters on
  `--motion-ease-decelerate`, so Ember's slower enter, Prism's quicker one and
  the customizer's motion speed reach it. A `duration` you pass still scales by
  `--motion-scale`.
- **Theme CSS sheds what nothing read.** The unused steps of the Sable theme's
  hue ramps (59 of 78), Ember's `ember-*` and `soot-*` ramps, Meridian's
  `meridian-ember-*` ramp and `--meridian-ember-ink`, `--theme-shadow-2xs`,
  `-xs` and `-2xl` (never mapped) in Meridian and Prism, and Verdant's unread
  title trackings. A test now fails on a theme declaration nothing reads.
  Meridian and Prism also flatten `--theme-shadow`, the one step their
  "no shadows" ladder missed, so `shadow` no longer draws in them.
- **Islands get native controls in their own mode.** `.dark` and `.light` set
  `color-scheme`, so scrollbars and form controls in a dark island are dark.
- **Icon aliases keep their meaning.** `rotate-ccw` and `refresh-ccw` draw
  `replay` (counter-clockwise reads as undo), and `more-vertical` and
  `x-circle`, which drew a different glyph, no longer resolve: they warn with
  the nearest names instead.
- **Docs catch up with the code.** The eyebrow is `text-overline` (or `<Label
  eyebrow>`), not `label-xs`, in DESIGN.md and the typography foundation.
  DESIGN.md lists the real control ladder (28 / 32 / 40 / 44 / 48) and 7px
  popup rows. CONTRIBUTING states the real override rule: a theme's dark arms
  are (0,2,0)–(0,3,0), so an app override must match them (example included).
  Layout primitives say what a rhythm unit is (one baseline step, so
  `gap={2}` is `gap-4`) instead of "8px". On sableui.com, Color lists every
  role from the contract with its intent and pairings, plus the chart palette;
  Typography measures every tier live and adds the missing ones; Presets
  explains the import, the provider and the silent failure; Surfaces adds
  popover and names the `--z-*` layers; Spacing & sizing draws on `--spacing`
  and measures. The site sets `--type-base: 14` instead of a 14px root, so it
  no longer overrides the reader's browser text size.
- **Migration.**
  - Left and right SheetContent shows a close button by default: drop your own
    header X or footer Close, or pass `showCloseButton={false}`.
  - Carousel `slidesToShow` breakpoints measure the carousel's own width, not
    the window: lower the keys (`lg: 3` to `md: 3`) if you sized them against
    the viewport.
  - TabsList draws its divider as an inset shadow and scrolls when it
    overflows: a className that restyled its `border-b` should set the shadow
    (or `shadow-none`) instead.
  - DatePicker `formatOptions` formats in `locale` (en-US by default), not the
    reader's browser locale: pass `locale` to keep a localised label.
  - DataTable `rowKey`'s index is always the row's index in `data`: if yours
    expected the sorted position, key by a stable id.
  - DisclosurePicker's root `id`, `aria-describedby` and `aria-invalid` now land
    on its trigger: target the root with `ref` or a `data-*` attribute instead.
  - ColorField names a transparent value "Transparent" (was "transparent"):
    update queries, or pass `transparentLabel`.
  - ContextMenu parts are Menu's parts, so React DevTools shows Menu's names
    (MenuItem). Props are a superset; nothing to change.
  - `"use client"` modules export client references to a Server Component: read
    `MENU_ITEM` and other constants from a client module, not a server one.
  - An app whose stylesheet imports `@sableui/react/styles.css` with no
    `@source` of its own now gets unstyled components: add
    `@source "../node_modules/@sableui/react/dist/**/*.{js,mjs}";` (path from
    your stylesheet) or run `sable sources --write`. `sable doctor` reports it.
  - Server-rendered apps: render `<SableThemeScript />` (same options as the
    provider) in `<head>` and add `suppressHydrationWarning` to `<html>`, or
    the first paint shows the default mode and preset until hydration.
  - `useSableTheme()` with no provider returns `<html>`'s actual mode and
    preset instead of always "dark".
  - CSS that read a removed theme variable (`--torch-red-500`, `--ember-600`,
    `--soot-900`, `--meridian-ember-ink`, `--theme-shadow-xs` …) gets nothing:
    use the generated palette (`--red-500`) or a semantic token.
  - `<Icon name="more-vertical">` and `name="x-circle"` render nothing: use
    `ellipsis` and `xmark` (or your own glyph through `composeIconSets`).
  - Verdant's scrims and media pills are darker; Meridian, Prism and Ember chart
    their fourth light-mode series in a deeper amber; `Presence` with no
    `duration` runs on the theme's enter/exit tokens.
- **Breaking: the Reicon icon set is vendored, outline first, and solid has
  its own subpath.** `reiconIconSet` no longer imports `reicon-react` at
  runtime: its glyphs are generated into the package (`pnpm icons:reicon`),
  coordinates rounded to 2 decimals, with no visible change (pixel-compared at
  480px). It carries the outline weight for every contract name and the solid
  weight only for the glyphs Sable's own components fill (LikeButton's pressed
  heart, play, pause, next, previous, stop, the overflow dots, circle-check and
  gem). `IconProvider` plus `reiconIconSet` drops from 275 kB to 99 kB minified
  (87 kB to 28 kB gzip). `reicon-react` is no longer a dependency. To migrate:
  - `variant="solid"` on any other icon now draws the outline. For the full
    solid weight, compose the new set in front:
    `composeIconSets(reiconSolidIconSet, reiconIconSet)`, with
    `reiconSolidIconSet` from `@sableui/react/icons/reicon-solid`.
  - Code that imported `reicon-react` directly, relying on Sable to install
    it, must add it to its own dependencies.
  - The glyph's `<svg>` no longer carries Reicon's `reicon` class.
- **Breaking: Scroller scrolls natively by default.** `smoothWheel` now
  defaults to `false`, so a vertical Scroller attaches no wheel listener and
  the browser scrolls it off the main thread. To keep the eased mouse wheel,
  pass `smoothWheel`. A horizontal Scroller still maps a vertical wheel
  sideways (`wheelScroll`).
- **Progress and Meter fills slide instead of resizing.** The fill is full
  width and slides in to the value, so a change animates `translate` on the
  compositor rather than re-running layout every frame of the ease. It looks
  the same; the track clips the hidden part. The indicator's inline `width` is
  now `100%`, with the empty share in `--sable-fill-offset`, so a test that
  read `style.width` should read that property instead.
- **Edge fades stop measuring on every render.** Scroller, CodeBlock and
  TabsList re-measured their scroll position after every render, a forced
  layout per instance whenever a parent re-rendered. They now measure when the
  region or its content resizes, when a child is added or removed, and on
  scroll.
- **ThinkingOrb: one animation loop for every orb.** Orbs on a page share a
  single frame loop, and the ink is read on mount, resize and theme change
  instead of a computed-style read per orb per frame.
- **TrafficTrendBlock and DeviceComparisonBlock build their date formatters
  once.** Each tick label made a new `Intl` formatter through
  `toLocaleDateString`.
- **Copied blocks and patterns keep `"use client"`.** `sable block <Name>
  --code`, `sable pattern <Name> --code` and `registry.json` cut the source
  after its marker, which dropped the directive the package file starts with;
  pasted into a Next.js app, a block that uses state broke as a Server
  Component. The emitted import header now opens with the directive whenever
  the source has it.
- **`DateRange` is exported from Calendar too.** It was exported beside
  DatePicker; Calendar's module (and so the root) now re-exports it, so a range
  calendar types its state with `import { type DateRange } from
  "@sableui/react"` and never imports `react-day-picker`, which an app does not
  depend on directly.
- **An interactive Entity's name has a space in it.** The row's accessible name
  ran title and subtitle together ("Refund policyhelp.atlas.example"); it is
  now "Refund policy help.atlas.example". Nothing moves visually.
- **`sable search` finds docs by title, through punctuation.** Doc search
  matched slugs only, so `sable search "next.js"` found nothing; it now
  compares with punctuation dropped and reads each doc's title, and a doc hit's
  summary is that title. The `--list` footer for patterns and blocks no longer
  promises a skeleton of "~25 lines".

- **PanelSection leaves 4px under its header.** A header action is as tall as
  the header, so its hover fill touched the first control beneath. Every
  section gains the same 4px, whether or not it has an action.

## 0.24.0

- **Breaking: a saved theme stays in its own app.** localStorage is shared
  across a domain, so another Sable app's saved theme or colour mode could
  replace `defaultThemeId` and `defaultPreference`. An app that sets
  `defaultThemeId` now stores both under keys of its own, `sable-theme-id:<id>`
  and `sable-color-preference:<id>`. Its visitors' saved choices reset once. To
  keep them, or if a script reads those keys before paint, pass
  `themeStorageKey={SABLE_THEME_STORAGE_KEY}` and
  `colorStorageKey={SABLE_COLOR_STORAGE_KEY}`.
- **TextSwap, CardStack and Tilt cover changing labels, small collections and
  optional pointer depth.** They follow full/subtle/off motion and reuse the
  current measurement and control APIs. CardStack opens and closes as one eased
  movement: the height and every card travel together on the theme's slow
  duration and standard curve. Tilt ramps its lean up as the pointer arrives
  instead of jumping to it, holds a compositor layer only while it leans (so
  text neither pops nor sits soft), and `maxAngle={0}` eases it flat. Three new
  blocks put them to work in the Web and iOS canvases: `InvoicePreviewBlock` (a
  rolling total and a Send button that reports its own progress),
  `ScheduleBlock` and `ProjectCollectionBlock`.
- **Interrupted Presence transitions resume from the displayed state.** Reversing
  an enter or exit samples opacity and transform before canceling the old animation.
- **Motion guides explain choice, performance and interruption.** Retrieve them
  through the installed CLI or the selected published version's MCP docs tool.
  Canvas Still now stops JavaScript-driven motion as well as CSS motion.
- **The iOS tab bar's selection is a liquid lens.** Press a tab, or drag along
  the bar, and the selected pill lifts, grows and refracts the tabs it passes
  over. Releasing a drag selects the tab under it, through that tab's own
  `onClick`. The bars' refraction is a `backdrop-filter`, which only Chromium
  draws; the lens bends a copy of the tabs it owns instead, so it refracts in
  Safari and Firefox too. At rest it is the same flat pill as before. Nothing
  to change: `IosTabbar` draws it. A sideways drag belongs to the bar
  (`touch-action: pan-y`), and the lens holds still when `MotionProvider` or a
  `MotionScope` turns motion off, as well as under reduced motion.
- **TrafficTrendBlock's footer fits a narrow card.** Below 28rem the
  observation moves to its own line instead of wrapping mid-phrase.
- **Chart labels no longer overlap at the end of the axis.** Labels are spaced,
  then the last is pulled inside the plot, which could push it into its
  neighbour. That neighbour now gives way, so the newest date stays. It showed
  on phones and with long labels at any width.
- **Focus finds its way back through a closed overlay.** Open a dialog from a
  `CommandMenu` item and close it, and focus fell to `<body>`, because the search
  box it came from had gone. It now returns to whatever opened the menu.

## 0.23.2

- **The chart docs list `tooltip`'s `cursor` and `order`.** Both shipped in 0.23.0
  but were missing from the props on `AreaChart` and `LineChart`. `BarChart`
  lists `order`; bars always take a band, so `cursor` does nothing there.

## 0.23.1

- **Every `CardList` row is the same height.** First and last rows took the
  full card padding against the card's edge, so a list on its own had two rows
  taller than the rest. That was already gone beside a `CardHeader` or
  `CardFooter`; now it is gone everywhere.
- **A `DialogHeader` in a `Stack` takes the `Stack`'s gap.** Its own 16px margin
  was added on top, so the space under the header was bigger than the space
  under anything else in the dialog. Outside a `Stack` nothing changes.

## 0.23.0

Fixes and options from building a finance dashboard on Sable.

- **Charts stop stretching the page.** The hidden data table took its full
  height, because `sr-only` does not clip a table. A 92-row series added about
  800px of empty scroll and could push a sticky sidebar away.
- **A missing value is no longer a zero.** `null`, `undefined`, `""` and
  non-numbers now break the line and the fill. They leave the tooltip, read as a
  dash in the data table, and no longer pull a fitted axis down to zero.
- **Dense charts keep up with the pointer.** Below 24px per data position, the
  cursor, dots and tooltip track directly instead of gliding.
- **Chart options.** `yAxisSide`, `yAxisWidth`, `categoryTicks`, `domain` (`"auto"`
  or `[min, max]`), `axisFormatter` and `referenceLines` on all three cartesian
  charts; `lineWidth` on area and line; `fillStrength` on area. A series takes
  `dashed`, which with missing values gives you a forecast. `tooltip` takes
  `cursor` and `order`.
- **A stacked tooltip reads top to bottom**, the way the chart does. Pass
  `tooltip={{ order: "series" }}` for the old order.
- **Focus stays in the overlay that opens as another closes.** The closing one
  could pull focus back behind the new one when its opener had gone, as a menu
  item's has.
- **The strip beside a modal is gone.** Base UI holds the scrollbar's gutter
  while a modal is open, in every app, and nothing fixed can paint there. The
  gutter now takes the scrim's colour, or the surface of a sheet beside it.
- **Focus rings survive `AccordionPanel` and `CollapsiblePanel`.** The clip's
  margin never applied, because Chromium rejects `calc()` there. The clip now
  stays open at the sides, so `bleed` buttons are whole too.
- **`Scroller`'s bar floats over the content.** A vertical list now lines up with
  the field above it. Scrolling stays native. `overflow-y-auto` and
  `scrollbar-quiet` are no longer classes on the region; a test that looked for
  them should read `style.overflowY`.
- **`Field` labels reach their control.** A `Select` in a `Field` left `<label
  for>` pointing at nothing, with or without an id, so a click on the label did
  nothing. `Field` also kept replacing an id set on an inner control, as in
  `<InputGroup><Input id /></InputGroup>`.
- **`CardList` rows match.** A first or last row beside a `CardHeader` or
  `CardFooter` now has the same padding as the rest, and the header's hairline
  sits the card padding below the title.
- **`AppShell`'s main takes focus in the flush frame too**, so `#main-content`
  works as a focus target for a skip link or a route change.
- **Smaller fixes.** `Entity` draws its focus ring inside the row, so a card no
  longer clips it. `Card render={<button />}` lays out like a card. `Pill` only
  sets `aria-pressed` when you pass `selected`. Segmented `ToggleGroup` and
  `ThemeSwitcher` options reach 44px on touch.
- **A segmented switch always keeps a choice.** Pressing the chosen option of a
  single-select segmented `ToggleGroup` now does nothing. For an optional filter
  that can be cleared, use the default appearance or `multiple`.
- **Component options.** `Field labelTrailing`, `SelectTrigger size="sm"`,
  `Dialog size="lg"` (720px), `Avatar fit="contain"`, `Entity subtitleWrap`,
  `ToggleGroup stretch`, `MenuRadioItem indicatorSide`, and `data-slot="card"` on
  the `Card` root. Segmented labels stay on one line.
- **Presets can set the button shape** with `theme-button-radius`.
- **Two new checks.** `sable preset --check` warns when a control fill nearly
  matches the surface beneath it, or a dark popover matches its card. `sable
  lint` reports a `TabsList` with no `TabsPanel` (`tabs-without-panels`).
- **`sable search` finds icons**, by name and by other sets' names.

## 0.22.0

Vivid art avatars, and one theme fewer.

- **Misses that point somewhere useful.** `sable component Stack` suggested
  Tabs, and `Box` suggested Checkbox. A name that is a layout primitive,
  pattern or block now names the command that has it (`sable layout Stack`),
  and the names models bring from other libraries (Box, Container, Flex,
  Modal, Text, Typography, Heading) get Sable's answer. Misspellings still
  get the nearest match. The hosted MCP gives the same answers, and its
  instructions now map the CLI commands in them to its tools.
- **Vivid art avatars.** `Avatar variant="art"` was a mesh gradient under a
  dark scrim, which turned to mud at 40px. It is now two vivid neighbouring
  colours in a plain gradient, with no scrim and no shader to load, and each
  person still keeps their own colour from the theme. White initials sit
  below 4.5:1 on colours this bright. Pass `alt`, which carries the person's
  name. The look comes from a new `GradientArt variant="linear"`, for art at
  avatar and icon sizes.
- **Breaking: Atelier is gone.** The deprecated theme is removed, along with
  `atelierTheme` and the `./theme/atelier` and `./theme/atelier.css` exports.
  To migrate, drop those imports and any `data-sable-theme="atelier"`, or move
  to `sable`, the replacement it already pointed to. A stored `atelier`
  choice falls back to your default theme on its own. The six featured themes
  are unchanged.

## 0.21.0

An agent gets its own face.

- **`AgentAvatar`.** The default avatar for an AI agent's turns: a sable
  looking out of its den. It peeks at rest and climbs out to look when the
  pointer comes near. It sinks low to think and comes up to talk, so the
  message row needs no spinner of its own. `state` is `idle`, `thinking` or
  `speaking`; `size` is the Avatar ladder. Pass `live={false}` on every agent
  turn but the newest, so a long transcript settles instead of watching the
  reader from every row. It is drawn from the foreground, background and
  muted tokens, so every theme and dark mode works. All agent avatars on a
  page share one animation loop. `motion="subtle"` keeps the states and drops
  the tracking, blinks and twitches; reduced motion draws each state still.
- **No more "AI" initials.** "AI" in a circle reads as a person called A. I.
  The ChatPanel pattern, the Bubble, Message, Marker and ChatComposer docs
  and the Bubble example now use AgentAvatar, with ChatPanel's in-flight turn
  driven from its `pending` flag. A new `agent-initials` lint rule flags an
  Avatar with an `"AI"`, `"Bot"` or `"GPT"` fallback.

## 0.20.1

Glitch adopted 0.20 and reported back. Two of the four gaps were Sable's.

- **`TreeRow selectOnFocus={false}`.** With `Tree selectionFollowsFocus`, the
  arrows clicked every row with an `onClick`, including Glitch's artboard
  rows, whose click switches the active artboard and expands it, so the tree
  changed shape as you arrowed through it. A row that opts out is only
  focused as the arrows pass; Enter, Space and a pointer click still activate
  it.
- **Code follows compact density.** `text-mono-md` and `text-mono-caption`
  compress to the chrome sizes (12px and 11px) inside a compact scope, as the
  body and label tiers already did. A CodeBlock in a compact settings screen
  stayed at 13px beside 12px inputs. Code keeps its own weight; `mono-lg` and
  `mono-xl` stay metric display.

## 0.20.0

A second audit of Glitch, a design tool built on Sable, after its upgrade to
0.19. What it turned up was mostly Sable's: checks that disagreed with the
app's own lint scope, a doctor note that doesn't apply to Next.js, and two
behaviours an editor needs that Sable didn't have, so the app wrote them by hand.

- **Menu rows take a `shortcut`.** `<MenuItem shortcut="Ctrl S">Save</MenuItem>`
  ends the row with the command's key, muted and end-aligned, so a column of
  them lines up and stays muted under the highlight. Text or ghost `Kbd` caps.
  On `MenuItem`, `MenuCheckboxItem` and `ContextMenuItem`. It is a label: bind
  the key yourself. Apps used to push a span right by hand.
- **`Tree selectionFollowsFocus`.** The arrow keys select the row they land on,
  the way a layers panel does, instead of only moving focus. The row gets a
  click carrying the key's Shift, so its own `onClick` stays the one selection
  path and Shift+Arrow extends a range. Ctrl/⌘+Arrow moves focus only. A
  disclosure-only row or a `TreeAddRow` is only focused, never clicked. Pass
  `aria-multiselectable` when Shift extends. Glitch handled ArrowUp/Down on
  every row to get this.
- **`sable check` uses the app's lint scope.** Without `--ignore`, it takes the
  `--ignore` globs from the package.json script that runs `sable-lint`, and
  says so on the lint line. A design tool's document colours live in its
  source; its `lint:design` skipped them, and `sable check` failed on them.
  That taught the next agent to "fix" the artwork. Still no config file:
  the globs come from a command anyone can read, and `--ignore` replaces them.
- **No dedupe note for Next.js.** Next resolves React to its own bundled copy,
  so `sable doctor` no longer asks for a `resolve.dedupe` that doesn't apply.
  `doctor --fix` already skipped it.
- **Checks find a menu bar built from separate menus.** Two or more titled
  menus side by side with no `Menubar` (literal triggers, or a local wrapper
  like `BarMenu label="File"` used more than once) is listed under rebuilt
  parts. A title is the signal: a row menu repeated down a list is not a menu
  bar. Adoption now offers a `TopBar` `WorkspaceBar` first, then `AppHeader`.

## 0.19.0

A compact work tracker, built on Sable by an agent, rebuilt about thirty parts
Sable already ships. Every gap behind those rebuilds is fixed here: a lookup
that couldn't find parts, checks that couldn't see the app's own CSS, and
components that had no variant for a dense layout.

- **`--type-base` rebuilds the type scale at another base size.** Set
  `--type-base: 14` (a unitless px number; the default is 16) on `:root`, a
  `[data-sable-theme]` scope or in a preset's `tokens.shared`, and every page
  tier scales by `base / 16`, including each theme's own tier values and any
  per-tier override. Spacing follows, because the baseline step is derived from
  body size. The workspace `ui-*` tiers stay absolute px, and compact still only
  ever shrinks text. Don't change the root font-size to get a denser UI: it
  scales every rem in the app, not just the type.
- **New `text-ui-title`** (14px / 600 / 20px leading, tokens
  `--type-ui-title-*`). Inside a compact scope `text-title-lg` maps to it. It
  used to collapse to 12px, the same size as the description under it.
- **A comfortable scope inside a compact one gets page type back.**
  `<Density value="comfortable">` around a reading view (an overview, notes,
  docs) in a Workspace used to reset the control sizes but not the text, which
  stayed at 11px.
- **Tables follow density.** TableHead's height, TableCell's padding and the
  table's text tier read density tokens. In a compact Workspace that is a 28px
  head, 32px rows and `text-ui-body`, with no consumer CSS.
- **Compact on a touch screen uses the comfortable control ladder.** Under
  `pointer: coarse` the 24/28/32 ladder, measured from mouse-driven editors,
  becomes 28/32/40.
- **Workspace's body is its only stretching row.** The grid always assumed a
  toolbar, so a Workspace without one put the body in the auto track and
  clipped the status bar. The root is now a flex column, which holds for every
  combination of slots. Migration: drop any `grid-template-rows` override on
  the Workspace root.
- **Workspace and Panel on small screens.** Workspace takes `bottomNav`, a row
  shown below `lg`. Panel takes `narrow="sheet" | "hidden"` with `open`,
  `onOpenChange`, `side` and `below`: below the breakpoint an inspector becomes
  a Sheet and its content renders once. A Sidebar moved into that sheet fills
  it. New `useMediaQuery` and
  `useBelowBreakpoint` hooks are exported. A WorkspaceBar can also sit at the
  top of one column, so the inspector runs the full height beside it, as in
  Linear.
- **DataTable groups rows.** `groupBy`, `groups` (each with an icon, an action
  and `defaultExpanded`), `collapsible` and controlled `expandedGroups` give
  one table with one header and a header row per group that carries a toggle,
  a count and an add action. Sorting applies within each group, and select-all
  acts on the visible rows.
- **The Sidebar rail is one grid, at either density.** New `SidebarGroup`
  labels a run of items, so a rail no longer has to borrow SideNav for its
  groups. New `SidebarAccount` is the account row: the avatar in the icon slot,
  the label and one detail line on the label column, and an up-down chevron.
  Make it the account Menu's trigger and put Settings, appearance and sign-out
  in the menu. Inside a compact scope such as a Workspace, the whole rail takes
  32px rows and 20px icons, and the header matches the chrome bar's height.
  Before this, a tool's footer mixed a ghost Button, an Entity patched with
  `[--entity-py:0]` and a Badge, and the rail's icons and labels landed on four
  columns. DashboardPage uses the new parts.
- **Underline tabs in a WorkspaceBar sit on the bar's hairline.** They used to
  draw a second, shorter rule that stopped after the last tab, with the mark
  floating above the bar's edge. Tabs guidance now steers a view switch in tool
  chrome to `variant="pill"`.
- **`MenuSubmenuTrigger` takes `icon`**, as MenuItem does, so a submenu row
  lines up with the icon rows around it.
- New icon `chevron-up-down` (Lucide's `chevrons-up-down` resolves to it).
- **Avatar:** `2xs` (20px) and `xs` (24px), `shape="square"` for a workspace,
  project or org mark, and a palette `tone` for the initials fallback.
- **DatePicker:** `size="xs"` for a property row, and `formatOptions`
  (`Intl.DateTimeFormatOptions`) for the trigger text.
- **CollapsibleIndicator needs no setup.** It no longer needs the
  `group/collapsible` class on its trigger. New `direction="end"` gives a side
  caret that turns down on open, mirrored in RTL.
- **Icons:** new `users`, `archive`, `kanban`, `sliders`, `help` and `sidebar`.
  About 90 Lucide and Heroicons names now resolve to Sable's (`settings` →
  `gear`, `menu` → `bars`, `check-circle` → `circle-check`). A development
  build warns once for a name the set can't draw, and names the nearest ones.
- **A toast clears an open side sheet on a phone.** It used to move to the
  top, over the sheet's close button. It now sits below the sheet's header
  inset, tunable with `--sable-sheet-top-inset`.
- **Workspace surfaces derive in oklab.** The canvas, panel, field, hairline
  and shell-ground mixes used `color-mix(in oklch, …)`. On hex colours Chrome
  resolves that to a colour with no hue, painted as 0°: a brown cast on a cool
  graphite preset's canvas. Bundled themes write oklch and never showed it, but
  presets and apps write hex. The heatmap's empty cell moves to oklab too.
- **`--nav-height` is defined** (56px). AppShell's bottom padding read it with
  no fallback, so the padding was dropped.
- **Agent tooling finds parts.** `sable component PropertyRow` (or `Panel`,
  `WorkspaceBar`, `CollapsibleTrigger`) answers with the parent component;
  it used to be ERR_UNKNOWN_COMPONENT. Search indexes parts, and an exact name
  ranks first. New `sable icon [name]` lists the drawable names and resolves
  aliases.
- **`sable check` sees rebuilt parts.** A new "Rebuilt parts" block reads class
  names in the app's markup and the app's own CSS. It flags a breadcrumb, top
  bar, property row, status dot or avatar stack built by hand; fixed bar and row
  heights; selectors reaching into Sable's components; and a chevron rotated on
  `aria-expanded`. Icon names passed through an app's own wrapper are checked
  too. These are notes, and the skill asks the agent to answer each one.
- **`sable check` warns on one-mode colour.** Colour tokens set for light with
  no dark value now produce a warning, and an app with no ThemeSwitcher gets a
  note. The skill now ships both modes, as a preset with a ThemeSwitcher under
  SableThemeProvider, unless the brief rules one out.
- **New pattern: `TrackerPage`.** A records workspace in the tool register,
  the reference shape for an issue tracker, a support queue or a pipeline. It
  has a Sidebar rail of grouped views ending in an account menu (with
  appearance), Breadcrumbs and pill Tabs in WorkspaceBars, a filter row, one
  grouped DataTable, a docked inspector of PanelSection property rows with a
  pinned comment form, and a comfortable reading tab. Below lg the rail and the
  inspector become sheets and BottomNav takes the last row. `sable pattern
  TrackerPage --skeleton` has the tree. Pattern metadata takes `keywords` now,
  so "issue tracker", "like Linear" or "support queue" lands on the shell first.
- **Guidance for a records workspace.** `building-a-tool` now covers the
  shape of an issue tracker, a support queue or a pipeline: the shell, the
  decisions that keep it one system (one rail grid, the account as a row and a
  menu, one grouped table, an inspector that renders once, page-sized reading
  tabs, pill tabs in chrome, both modes, `type-base` for "compact") and a
  "you want / use / not" table built from what a real build rebuilt. The skill
  routes a tool, tracker or "like Linear" brief there; `building-a-page` points
  trackers to it; `creating-a-preset` explains `type-base`.
- **`sable check` notes compositions another part does better:** SideNav
  inside a Sidebar, an Entity or Badge in the rail's footer, a DataTable per
  group inside Collapsibles, underline tabs in a WorkspaceBar, and a native
  date input. Notes, never failures. On the build that prompted this release
  they flag four drifts, each at its line.
- **The skill searches before it builds.** It looks up a part by its plain name
  and role before writing any class or component for it. A style or layout
  disagreement means using the variant or prop, or reporting the missing
  variant, never rebuilding the part.
- Migration: run `sable sources --write` after upgrading. Panel now imports
  Sheet, so the generated sources file is stale until it is rewritten, and
  doctor says so.

## 0.18.0

A year at a glance: the contribution graph, built so a phone, a keyboard and a
screen reader can all read it.

- **New: `ActivityHeatmap`.** A calendar heatmap: one value per day as a grid
  of weeks by weekdays — the GitHub contribution graph, for any daily measure.
  Pass days as `"YYYY-MM-DD"` with a value (or a date-to-value map); levels
  come by quartile, as GitHub's do, unless a day brings its own. `categories`
  colour days by source instead of intensity, and `mergeActivity` tags each day
  with its source or `both`. The grid is a real `role="grid"` table with one
  tab stop: arrows step a day or a week, each cell is named with its date and
  value, and the tooltip shows on hover, focus and tap. It fills the width down
  to `size`; narrower, the weeks scroll sideways and open on the latest, while
  the weekday labels stay outside the scroller. Days are read as calendar days,
  never instants, so no time zone shifts one. Prompted by a consumer site that
  hand-built one from 371 buttons and broke on phones.
- **New: `@sableui/react/adapters/github`.** `fromGitHubGraphQL` and
  `fromGitHubContributionsApi` turn GitHub's contribution data into heatmap
  days. Pure transforms: fetch on your server and pass the result in.
- **New: `activityLevels` and `activityGrid`.** The level scale and the week
  grid behind the heatmap, exported for a custom legend, a summary stat or
  another layout.
- **`ChartTooltipContent` with no rows** draws just its label, so a caller's
  own content sits on the standard tooltip card.
- **Layout primitives take `className` over their own layout.** Row, Stack,
  Grid, Columns, Col, Center, Region, Page, Bleed, AspectBox, Spacer, SplitPane
  and GridOverlay set `display`, direction, alignment, gap, inset, cap, ratio and
  size inline, and an inline declaration beats every utility, so
  `<Row className="max-lg:hidden">` or `hidden md:flex` silently did nothing.
  The grid and split rules in `styles.css` were unlayered too, so `hidden` lost
  to them whatever its specificity. Layout now lives in classes merged through
  `cn()`, with prop values passed as CSS variables those classes read, and the
  layout rules sit in `@layer components`. A utility in `className` wins at any
  breakpoint (`max-md:flex-col`, `md:gap-6`, `lg:grid-cols-3`); the props work
  as before. Migration: a `className` that used to be ignored on a primitive now
  applies, and a test reading `style.gap` or `style.maxWidth` reads
  `--sable-row-gap`, `--sable-region-max` and the like instead.
- **`PageHeader size="lg"`.** A display-size page title for an editorial page
  (a personal site, a marketing page, an article index): `text-display-lg` over
  a `text-body-lg` lede capped at the prose measure. `md`, the default, is
  unchanged. Keep `lg` off app routes: display type stays out of product chrome.
- **`SectionHeader size="lg"`.** The major-section tier, `text-heading-2` over a
  `text-body-md` description, for an editorial page's sections under a
  `PageHeader size="lg"`. It stops at heading-2 because heading-1 is the page
  title's, one per route. Actions stay centred on the title's first line at
  every size.
- **`SearchInput` takes `size`** (`md` | `sm` | `xs`), on the same ladder as
  Input, Select and Combobox. `sm` is the toolbar field on `--control-sm`, `xs`
  the inset tool-panel field; the magnifier, padding and clear button scale with
  it and stay centred. Before, it was fixed at 40px and matched nothing in a
  toolbar.
- **`Pill size="lg"`.** A 32px chip on `--control-sm`, the toolbar height Button
  `sm` and SearchInput `sm` share, so a filter row beside a search field is one
  height in either density.
- **`MediaImage` and `MediaTile` take a crop focus.** `position` sets where the
  image sits in its frame and takes any CSS `object-position` value
  (`"35% 50%"`, `"top"`), beside `fit`. MediaTile forwards it to its cover.
- **Dialogs return focus to whatever opened them.** `Dialog`, `AlertDialog` and
  `Sheet` record the element focused when `open` turns true and send focus back
  to it on close, with or without a trigger. Before, a dialog opened from your
  own button lost focus to the page whenever a field inside autofocused,
  CommandMenu's included. An explicit `finalFocus` still wins.
- **`DialogContent keepMounted`.** Keeps a closed dialog's content mounted and
  hidden, so a half-written draft survives Esc or a stray click and is still
  there on reopen. Opt in for drafts the user may come back to.
- **Eight more icon names.** `briefcase`, `layers`, `microphone`, `video`,
  `broadcast`, `newspaper`, `palette` and `gamepad` join the contract, mapped
  in the Reicon set, for a portfolio that imported reicon-react directly for
  its work, audio, video, live, press, design and games sections.
- **Setup writes the skill into the instructions every task reads.** A skill
  loads only when a request names it, so "add a pricing page" in a wired app
  could skip it: the agent saw Tailwind and a stylesheet, wrote its own Button
  and Modal, and put Sable's tokens on them. `sable setup --agent` (and `sable
  init`) now also writes a short managed block into `AGENTS.md` and
  `CLAUDE.md` that sends every UI request through the skill. Only the text
  between its `<!-- sable:begin -->` and `<!-- sable:end -->` markers is
  Sable's; `--no-instructions` skips it. **Migration:** from 0.17, run
  `pnpm update @sableui/react --latest` then `pnpm exec sable init` once; after
  that, `sable upgrade` does both.
- **New: `sable upgrade`.** One command to update: installs the latest
  `@sableui/react` with the project's package manager, then runs the new
  version's `init`, so the skill entries, the instructions block and the
  checks are the new release's. Safe on an app that already works.
- **"Move this app onto Sable" is a request the skill understands.** It checks
  the app, shows the swaps once, asks, and moves them a screen at a time; it
  never starts a new build. `init` says so when an app's UI barely uses Sable,
  and its next step for a ready app is now a plain request, not mode syntax.
- **Adoption, in `sable check`, `sable grade` and `sable doctor`.** How much of
  the UI composes Sable, which app-built components do by hand what a Sable
  component already does (a `Modal` → Dialog, a `SearchBar` → SearchInput,
  behaviour first), and what the app already stands on: nothing, its own
  primitives, or another library. Never a failure. `check` lists the swaps and,
  when adoption is low, makes "ask the user about moving onto Sable" the first
  review step; `doctor` warns. The skill and `sable docs auditing-an-app` say
  how to put the choice to the user, more firmly when the app has no
  foundation of its own.
- **The skill triggers on any UI work in a Sable app.** Its description now
  says so, even when the request doesn't mention Sable.
- **`sable init --hook`.** Adds the Claude Code Stop hook that runs `sable
  check` before a task can end. Run in a terminal, init asks; `--no-hook`
  doesn't.
- **`CodeBlock wrap`.** Wraps long lines instead of scrolling them, for prose
  in a code face: a prompt to paste into an agent, a log line. Code keeps
  scrolling.

## 0.17.0

Knowing where you are: a rail that follows a long read, and an approval
that shows an agent's call the way agent products do.

- **New: `SectionRail`.** A slim vertical rail of dots beside a long read —
  a case study, an essay, a long landing page — one per section. A bar marks
  the section being read and glides to the next as the page scrolls; hovering
  or focusing a dot names it in one tooltip that travels between dots
  (`TooltipGroup`). Picking a dot jumps there with the page's own
  `scroll-behavior` (instant under reduced motion), and the bar goes straight
  to the pick rather than stepping through every section in between. Pass
  `root` when the content scrolls inside an element: only that element moves,
  never the page around it. Links are real `#id` anchors, so it works without
  script. Promoted from carldecaire.com's case-study rail.
- **New: `useActiveSection(ids, { offset, root })`.** The scroll spy behind it,
  exported for a contents list you draw yourself. The current section is the
  last whose top has crossed the reading line; at the end of the scroll the
  last one in view wins, so a short closing section is still reachable.
- **`ApprovalBlock` asks the way agent products do.** It wraps the call's own
  `ToolCall` — tool name and exact input, open on arrival — that turns to
  Allowed or Denied once answered, and offers Deny / Always allow / Allow once.
  The details table and the "for the rest of this chat" checkbox are gone;
  `onApprove({ remember })` is unchanged, with `remember` now true for Always
  allow. The example is an agent asking to run a command.

## 0.16.0

Five pieces of the calm, product-chrome look that AI and B2B tools share:
tick-bar budgets, pastel art, filled fields, an inset frame and a dither
texture. Each is told through the theme, so every preset can wear it.

- **New: segmented meters.** `<Meter segments={40} />` draws the bar as a row
  of ticks — a spend limit, credits left, a lead score, months of data — read
  at a glance. Any reading above `min` shows at least one tick, and when the
  value changes the fill runs through the ticks from the edge it is leaving.
  Size the count to the track (about one tick per 8px) so a tick stays taller
  than it is wide. `shape="ring"` ignores it.
- **New: `GradientArt intensity="soft"`.** The same art as a pastel of itself:
  lifted and quieted, bright in dark mode too. It is a stage for floating
  chips, logo tiles and card header bands, not a surface for text.
- **New: the field tokens, `field` and `field-border`.** Every text field —
  Input, Textarea, Select, Combobox, SearchInput, NumberField, OTPField,
  DatePicker, InputGroup, ChatComposer and CommandMenuTrigger — now paints
  this pair, outlined on the card by default exactly as before. A theme fills
  them all at once with `--theme-field: var(--muted)` and
  `--theme-field-border: transparent`. Canvas has a matching **Fields**
  control (Preset / Outline / Filled), and presets may set both hooks.
  A hand-built field wearing `border-field-border` is caught by
  `lookalike-control` like one wearing `border-input`.
- **New: `AppShell frame="inset"`.** From `lg`, the rail and a small gap sit on
  one ground and main becomes a rounded, bordered panel that scrolls inside
  itself while the rail stays put. The Sidebar in the slot drops its border
  and fills the row, and its footer rule spans the content column rather than
  running out into the gap; below `lg` nothing changes. The ground is a new derived
  token, `shell-ground` — one step off the rail, so the panel reads as lifted
  even in themes whose rail is the page colour; tune it with
  `--theme-shell-ground`. Inset moves the desktop scroll from `window` to
  `#main-content`, so scroll listeners (restoration, scroll-to-top, scrollspy)
  must target `main`.
- **New utility: `texture-dither`.** A faint field of tiny squares that
  dissolves, painted in `border-strong` so it follows every theme — decoration
  for behind an empty state or a page header. `--dither-fade`,
  `--dither-size` and `--dither-color` tune it.
- **Status and tone colours at graphic strength.** Meters, segmented bars,
  status dots, chart series and the soft tints behind badges, banners and
  notes were painted with the label fills — dark enough to carry white text,
  so in light mode they read brown, forest green and plum. They now read new
  `-mark` tokens (`success-mark`, `tone-warning-mark`, `destructive-mark`,
  `tone-info-mark`, `tone-1/2/3-mark`): the same hue lifted and saturated,
  held to a 2:1 visibility floor on the page instead of a text ratio. Every
  bundled theme tunes its own in both modes, and keeps its character —
  Ember's olive, Poppy's pastels and Atelier's grey tone stay theirs; a
  preset sets `--theme-*-mark` or gets one derived from its fill. Labels are
  unchanged: solid badges, banners and buttons keep their fills, and text
  keeps `-text`. `markFor` (from `@sableui/react/presets`) derives a mark the
  same way, and Canvas moves the marks with any tone it generates.
- **Canvas: a brand colour no longer flattens the tones.** Info is treated
  as the status it is: it leans toward the brand within the blues instead of
  being repainted (Brand only made it the brand, so a green brand's info read
  as success; the schemes spun it anywhere). A status also keeps 25° off the
  brand's own hue when its band allows, so a green brand gets a teal success
  rather than a second copy of itself. And Brand only is a family you can tell
  apart — a deep brand, a lighter neighbour and a muted sibling — instead of
  one hue in four near-identical depths.
- **Table:** `numeric` on TableHead and TableCell is now documented.
- **New: search matches light up.** Combobox and CommandMenu paint the typed
  text in each row's label, on a tint of the theme's `highlight`. It uses the CSS
  Custom Highlight API, so rows get no `<mark>` wrappers and their accessible
  names stay whole; browsers without it simply show no paint. Combobox lights
  only what was typed, not a label a pick filled in. `highlightMatches={false}`
  turns it off on either.
- **New hook: `useMatchHighlight(query, { selector })`.** The same paint for a
  results list you filter yourself, such as a SearchInput over a table: it
  returns a callback ref for the results container.
- **Textarea:** text you are editing no longer rewraps above the caret when
  the field sits inside a `text-pretty` or `text-balance` block
  (`text-wrap-style: stable`). ChatComposer gets the same fix.

## 0.15.0

Motion with some life in it: small things that turn on now land like events,
told through the theme rather than one-off styles, and chat reactions that
answer you the way a messaging app does.

- **New: `LikeButton`.** A pressed-or-not toggle for a like, a star or a
  save, with its count. Pressing it on fills the glyph, which blooms past
  its size and settles while a ring opens and dots spray out in the theme's
  palette families, and the count rolls up a digit; pressing it off is quiet.
  It shows the viewer's like at once and goes back to `count` exactly
  whenever `count` changes, so pass the server's total. `icon`, `tone` (a
  palette family) and `label` make it a star or a save; `motion="subtle"`
  keeps the fill and drops the flourish.
- **New recipe: `motion-bloom`.** A small glyph landing in its on state grows
  from nothing to 1.2 and settles. Remount the glyph (a changing `key`) to
  replay it; `--motion-bloom-delay` lets a ring lead. Expressive.
- **New: `<Burst>`.** The follow-through behind a bloom — a disc that hollows
  into a ring, then dots thrown outward — coloured by palette families, so it
  re-themes. Plays when its `trigger` changes, never on mount, and renders
  nothing below full motion.
- **Toast: a status glyph instead of an accent bar.** A typed toast now leads
  with the same glyph and ink as Note and InlineStatus (success, info,
  warning, and the destructive glyph for errors), and it blooms in once the
  card has landed — and again in the spinner's place when a loading toast
  settles. The coloured bar down the leading edge told the type by colour
  alone. A stacked deck now springs as cards step back and fan out; leaving
  toasts still take the standard curve.
- **Feedback:** the chosen rating mark blooms as it is picked.
- **Icons: `replay` and `motion`.** A single circular arrow for watching
  something again from its start (`refresh` reads as fetching again), and
  a play mark in a dashed ring for a motion or playback setting (`sparkles`
  reads as AI).
- **New: `ReactionPicker` and `MenuReactions`.** The quick row of emoji you
  react to a message with. `ReactionPicker` is a toolbar for a popover or a
  hover bar; `MenuReactions` is the same row as checkbox menu items, for the
  top of the menu a message opens on right click or long press. The emoji
  bloom in one after another as it opens and magnify under the pointer.
- **Bubble reactions celebrate.** When a `BubbleReaction` becomes the
  reader's own — pressed, or added already on to a row that has rendered —
  the emoji blooms and copies of it spray out, and the count rolls. Taking
  a reaction back is quiet, and the reactions a page loads with stay still.
  New `label` names a pill ("Party, 3"); new `BubbleReactionAdd` is the
  smiley pill that opens a picker. `BubbleReactions` now hides itself while
  empty, so render it for every message: staying mounted is how the first
  reaction still celebrates. A Bubble shows a focus ring when it is made
  focusable as a menu trigger.
- **New block: `MessageReactionsBlock`.** A thread you can react to from a
  right-click / long-press menu or the add-reaction pill.
- **`<Burst>`: `particle` and `playOnMount`.** Throw copies of a glyph
  instead of dots (no ring, travelling upright), and play once on mount for
  a glyph that exists because of the action.
- **Icon: `emoji`.** A smiley, for an add-reaction control.
- **Motion guidance:** amplitude scales with smallness (a glyph travels far, a
  surface barely), a moment is staged (main object first, follow-through
  after), and only a person's own choice is celebrated. In `sable docs
  motion` and DESIGN.md.

## 0.14.0

Motion that is crafted by default and calm on request, and the first pieces for agent products.

- **New: two motion levels, and `subtle`.** Motion is now *essential*
  (colour and focus feedback, press, overlay arrival, disclosure, loaders,
  chart hover) or *expressive* (glides, rolling numbers, drawn ticks,
  shakes, staggers, chart arrival and morph, scroll reveals, spring
  overshoot). Expressive durations also multiply by `--motion-expressive`,
  which the new `subtle` policy sets to 0, and `subtle` takes the overshoot
  out of `ease-spring` and `ease-bounce`. So `full` (the default) plays both,
  `subtle` keeps every answer and drops every flourish, and `off` stills
  everything. Set it app-wide with `<MotionProvider policy="subtle">`, for a
  region with the new `<MotionScope level="subtle">`, or per component with a
  new `motion` prop. Scopes and props can only turn motion **down**: `full`
  on a component means "inherit", so nothing can override a reader's
  reduce-motion setting. `useMotion()` gains `expressive`, and
  `useMotionLevel(motion)` resolves a component's prop against everything
  around it. `Reveal` and `TextReveal` are expressive: under `subtle` the
  content is simply there.
- **New recipes:** `motion-glide` (one indicator travelling to the selected
  option), `motion-shake` (a refused answer, driven by the new `useShake()`),
  `motion-tick` (a mark that draws itself in), `motion-appear` (a small
  control mounting in place, through `@starting-style`), `motion-arrive`
  (items a user action adds to a list, staggered) and `motion-size` (easing
  between sizes, with the new `useAutoSize()` measuring a label change).
  `sable utility <name>` has each one.
- **New: `NumberTicker`.** A number that rolls to its new value, digit by
  digit, keyed by place value, so 999 → 1,000 rolls the columns it keeps and
  grows the one it gains. It formats through `Intl.NumberFormat`, reads as
  plain text to assistive tech and copy, and lands without a roll under
  `subtle`. `NotificationBadge` counts and the `PieChart` / `RadialChart`
  centre values now roll through it.
- **New: `ConfirmButton`.** An inline two-step for low-stakes destructive
  actions. The first press arms it: the label changes, the button eases to
  the new width, a thin line drains while it waits, and the armed state is
  announced. A second press within `timeout` confirms; Escape, a click
  elsewhere, blur or the timeout disarms it, and a double-click cannot
  confirm. `DestructiveActionModal` stays the answer for high stakes.
- **New: `TooltipGroup`.** Wrap a row of `SimpleTooltip`s and they share one
  tooltip: moving along a toolbar, it glides to the next button and its label
  slides across instead of closing and reopening.
- **Selections travel.** `Tabs` renders a gliding indicator in both variants
  (the underline and the pill), and a changed panel fades in. Single-select
  `ToggleGroup appearance="segmented"` has one fill that glides and resizes
  to the pressed option. `ThemeSwitcher` uses the same recipe, and
  `Carousel`'s active dot eases its width. `SideNav` and `SidebarNav` draw
  the current page as one fill that glides to the new item when the page
  changes inside a persistent layout. Menu, Select and Combobox highlights
  keep their glide, which is now expressive.
- **Calendar pages with direction.** Going to the next or previous month
  slides the old grid out toward the edge it leaves by and the new one in
  from the other, over a short travel with a fade (react-day-picker's
  `animate` mode on Sable keyframes, mirrored in RTL). It is on at full
  motion only (a `DatePicker`'s calendar follows the app or scope policy);
  `Calendar` takes `motion`, and an explicit `animate` still wins.
- **Sidebar collapse eases.** Collapsing to the icon rail eases the width
  instead of jumping 192px in one frame, so the content beside it visibly
  takes the room. Icons stay on one column throughout and labels fade back
  in on reopen. `Sidebar` takes `motion`; `subtle` snaps.
- **Focus outlines ease in.** `motion-interactive` now also transitions
  `outline-color`, `outline-width` and `outline-offset`, so a keyboard focus
  ring drawn with `outline-*` grows from the element's edge over the fast
  step instead of appearing in one frame. Instant under reduced motion.
- **States finish their story.** `OtpField` shakes once when it turns
  invalid, and its digits take the destructive colour. `CodeBlock`'s copy
  button swaps to a check in place and announces "Copied". `Feedback` shows a
  drawn check and a thank-you before it closes. A loading `Button` keeps its
  width: the spinner lays over the label instead of replacing it. The
  `ChatComposer` grows with an ease, and its send and stop swap in one
  button. `SearchInput` and `CommandMenu`'s clear buttons appear rather than
  pop. Expanding a `Tree` folder settles its rows in, staggered. The
  `Checkbox` tick draws in from its leading stroke.
- **Fixed: disclosure chevrons snapped.** Tailwind v4's `rotate-*` writes the
  standalone `rotate` property, which `motion-interactive` did not list, so
  the chevrons on `Accordion`, `Collapsible`, `Tree` and `ShowMore` jumped
  180° in one frame while the panel beside them eased. The recipe now lists
  `rotate`. `DataTable`'s sort chevron rotates instead of swapping glyphs.
- **Chart hover dims mix toward the surface.** The bars, slices and rings
  that are not under the pointer now step back by mixing toward the surface
  colour instead of fading, so gridlines no longer strike through a dimmed
  bar and a dimmed ring stays solid over its track.
- **Deprecated: `animate` on charts.** Every chart takes `motion` instead.
  `animate={false}` maps to `motion="subtle"` (no arrival or morph, hover
  feedback kept); use `motion="off"` to still everything.
- **Motion declaration is a build gate.** A component that reacts to the
  pointer or carries state must declare its four motion slots (arrival,
  response, transition, activity) in its meta, or decline each with a reason.
  It used to be a report, and 36 components said nothing; all of them now
  answer.
- **Docs:** a new **Interactions** page shows the catalog by task (inspect,
  select, confirm, recover, succeed, finish loading, type, point, notify).
  Every preview has its own motion level and Replay. Playgrounds gain a Motion
  row and **Copy for agent**, which copies the exact JSX, imports, install
  commands, the active theme and `sable component <Name>`. The Motion page
  sets the policy to Full, Subtle or Off and shows the two levels side by
  side.

- **New: `ToolCall`.** One tool an agent called, as a quiet row inside its
  turn: a status glyph, what it did in plain words, the tool's name in mono,
  and one word for where it is (`running`, `awaiting`, `complete`, `error`,
  `denied`). Input and output sit behind a disclosure, as formatted JSON or
  as a rendered result passed as `children`. A failure's message shows under
  the row without opening anything. When a call settles, its spinner swaps
  for the outcome in place (`motion-icon-swap`), and that's the only motion
  in the row. The change is announced once, and a thread restored from
  history announces nothing.
- **New: `ApprovalBlock`**, in a new "AI & agents" block family. An agent
  asking permission for one call: the question in plain words, what can't be
  undone, the call's details, an "allow for the rest of this chat" Checkbox,
  and Deny / Allow. Neither button is focused on arrival. After a decision,
  one status line replaces the buttons, focus moves to it, and it's
  announced. `onApprove({ remember })` and `onDeny()` report the answer.

## 0.13.2

What to use instead, wherever a component is the wrong pick.

- **New: a don't can name its replacement.** `usage.bestPractices` entries
  take `instead: ["Banner", "Dialog"]`, set on 48 don'ts across the
  families that get confused: Toast, Banner, Note and InlineStatus; Dialog,
  Sheet and Popover; Select, Combobox and DisclosurePicker; Progress, Meter,
  Spinner, Skeleton, PageLoader and ThinkingOrb; Tabs, Stepper and the
  navs; Checkbox, Radio, Switch and Toggle. The build fails if a name isn't
  a real component or subcomponent, so a rename can't leave a pointer to
  nothing.
- **`sable component <Name>` ends with "not for".** At compact detail, the
  default, it now lists those don'ts in one line each with what to use
  instead (`✗ Use Select for very large or fuzzy lists. → Combobox`). Before,
  the don'ts only showed at `--detail full`. `--json` carries the same list
  as `notFor`, and the markdown mirrors end each one with `→ use **X**`.

## 0.13.1

Sable from any agent, and setup that starts with `sable init` everywhere an agent looks first.

- **New: a hosted MCP server at `https://www.sableui.com/api/mcp`.** Three
  tools, `search`, `get` and `docs`, give the same answers as the `sable`
  CLI, with nothing installed first. Pass `version` to match the version a
  project has installed; each answer comes from that version's own published
  CLI. Add it with `claude mcp add --transport http sable
  https://www.sableui.com/api/mcp` (Cursor, VS Code and Codex take the same
  URL). Once Sable is installed, the CLI stays the default: it's offline and
  always matches node_modules.
- **The agent entry points lead with `sable init`.** `llms.txt` and the Sable
  skill now install with `pnpm add @sableui/react` and then `pnpm exec sable
  init`, and keep the manual steps as what `init` does. Before, they listed
  the manual wiring only, so agents did by hand what one command does.
- **Fixed: `llms.txt` called `IconProvider` optional.** It's required for
  icons. Without it every `<Icon>` renders nothing.

## 0.13.0

Tone scales that keep their steps apart, whatever the tone.

- **Breaking: tone scales are one ladder, and the tone sits on its nearest
  step.** Every tone scale (`tone-1-*` … `tone-3-*`, `tone-info-*`,
  `tone-warning-*`, `success-*`, `destructive-*`) now uses one shared
  ladder of depths per mode, so `bg-tone-1-100` and `bg-success-100` are
  the same depth. The tone lands exactly on the step nearest its own
  lightness, not always on 500. Before, a tone near one end of the range
  squeezed five steps into the little room left past it: in dark mode,
  light status colours (Poppy, Prism) had 600–950 almost
  indistinguishable, and deep tones in light mode crowded 800–950. Now the
  steps either side stretch to keep the ladder's ends. Migration: where you
  used `*-500` to mean the tone, use the tone token (`bg-success`,
  `text-tone-1`). The other steps keep their roles (100 a wash, 700/800
  text), but may be a little lighter or deeper than before.
- **Tone steps stay in sRGB for any hue.** A tone scale's chroma falls from
  the tone toward each end of the ladder, under a bound fitted per step
  over the whole hue circle, so a customised or app-defined tone can't push
  a step out of gamut. This replaces the fixed caps on the light steps.
- **Yellow sits a little deeper in dark mode** (500 at L 0.78, was 0.82), so
  its 800–950 no longer crowd against the ink.
- **The palette tests hold spacing.** Neighbouring steps of every scale, in
  every theme and mode, are at least 3 apart in OKLab (the 50→100 washes
  1.4), and every tone sits exactly on its nearest step. Before, the only
  check was that each step moved 0.005 in lightness, and 73 of 224 scales
  had a pair of neighbouring steps under 3 apart.

## 0.12.0

Getting to a working first component, finding the right example, moving over from shadcn, and the components that move called for: Menubar, NavigationMenu, InputGroup, ButtonGroup, CaretMenu and bottom-sheet snap points.

- **New: `sable init` wires an app in one step.** Run it after `pnpm add
  @sableui/react`. It installs what is missing with your package manager
  (React, Tailwind and its build plugin), puts the CSS imports in order, adds
  React dedupe and the Tailwind plugin to a Vite config (a
  `postcss.config.mjs` for Next.js), loads Figtree and DM Mono, and wraps a
  Vite starter's `<App />` in `IconProvider`. Then it installs the agent
  skill and runs `sable doctor`. What it can't change safely, such as a
  Next.js layout or an unfamiliar config, it prints as the snippet and the
  file it belongs in. `--dry-run` shows every change first.
- **New: `sable doctor --fix`** applies the same fixes to whatever doctor
  flags in an app that's already set up, then checks again. A fix that
  didn't take is reported as unverified, not done. Doctor also gains two
  warnings: Tailwind missing from the Vite or Next.js build (`css:build`),
  and the theme's fonts never loaded (`fonts`).
- **`sable search` finds examples.** Every component example is searchable
  by what it shows: `sable search "multiple selection"` or `"server errors"`.
  A hit names its own retrieve command, `sable component Combobox --example
  "Multiple selection"`, which prints that one example with its imports.
  Examples are capped per component and per list, so a component name still
  lands on the component.
- **New: a migration guide from shadcn/ui and Radix.** `sable docs
  migrating-from-shadcn` maps what changes everywhere (`asChild` becomes
  `render`, values become arrays, menu rows take `onClick`,
  `data-[state=open]:` becomes `sable-open:`), the tokens, lucide icons, and
  every shadcn component to its Sable counterpart, or what to compose where
  there isn't one. `converting-an-app` points to it.
- **New lint rule: `shadcn-leftover`.** Flags imports still coming from the
  old stack (`@radix-ui/*`, `@/components/ui`, `lucide-react`, `sonner`,
  `vaul`, `cmdk`, `input-otp`, `next-themes`) and any `asChild` prop, which a
  Sable trigger silently ignores. A deliberate keeper takes a reasoned disable.
- **The agent skill has a `fix` mode.** `$sable fix <target>` (or `/sable
  fix`) repairs one scoped defect on a short path: it reads only the
  contracts the change touches, then runs `sable check` on the changed files
  and looks at the affected state. It escalates to `polish`, and its full
  finish checklist, when the change grows. Run `sable setup --agent --update`
  to refresh installed entries.
- **ChatComposer can send attachments without text.** Pass
  `allowEmpty={files.length > 0}` and send enables on the files alone;
  `onSend` receives `""`. Tie it to the pending files: a constant
  `allowEmpty` leaves send enabled with nothing to send.
- **ChatComposer: on a phone or tablet, Return starts a new line.** A soft
  keyboard has no Shift+Return, so on a touch device (`pointer: coarse`) the
  default `sendOn="enter"` now behaves as `mod-enter`: Return breaks the
  line, the send button sends, and ⌘/Ctrl+Enter still sends from a hardware
  keyboard. `aria-keyshortcuts` reports whichever is in effect. `footer` now
  also takes a function of the send key in effect, so a keyboard hint can
  stay true: `footer={({ sendOn }) => sendOn === "enter" ? "Enter to send" :
  null}` (null removes the row). *Migration:* a fixed "Enter to send" footer
  is wrong on touch; switch it to the function form, as ChatPanel has.
- **Combobox documents server-backed search.** A new "Async search" example
  and the props it uses (`filter={null}`, `onInputValueChange`,
  `itemToStringLabel`) show how to show results a server already filtered.
- **New: `Menubar`.** An application's row of menus (File, Edit, View) over
  Base UI's Menubar. Each menu is an ordinary `Menu` with a `MenubarTrigger`
  as its title. The bar is one tab stop with ←/→ between titles, and once a
  menu is open, pointing at a neighbour opens it.
- **New: `NavigationMenu`.** A site header's primary nav: a bar of links and
  triggers, where a trigger opens a panel of links on hover, click or Enter.
  One shared panel moves along the bar and resizes to each trigger's
  content. Links take your router's link through `render` and mark the
  current page with `active`; panel rows take a `description`. Below `md`,
  hand the same destinations to a Sheet with a SideNav, as the docs show.
- **Pagination can render real links.** `pageLink={(page) => <Link
  to={`?page=${page}`} />}` makes every page control a link that crawlers
  follow and readers can open in a new tab. The current page keeps
  `aria-current`; the arrows at the ends stay disabled buttons.
  `onPageChange` is optional with `pageLink`.
- **New: `InputGroup`.** An Input with addons inside the same field: a
  prefix or suffix ("https://", ".com"), an icon, or a borderless Button
  such as copy or reveal. One shell, one focus ring, one error state; inside
  a Field, the label, description and error reach the Input.
- **OverflowMenu documents responsive actions.** Secondary actions inline
  when the container is wide, folded into the menu when it's narrow, the
  primary action always inline. `sable search "responsive action menu"`
  finds it.
- **Sheet: snap points for bottom sheets.** `<Sheet snapPoints={[0.4, 1]}>`
  gives a bottom sheet stops between closed and fully open; a swipe moves
  between them, and `snapPoint` / `onSnapPointChange` control the active
  one (new `SheetSnapPoint` type). With stops the sheet shows a drag handle,
  and the part below the screen becomes padding, so content scrolls and
  `SheetFooter` stays visible. Other sides ignore stops and a development
  build says so. Every bottom sheet now also rides above the on-screen
  keyboard (measured from `visualViewport`).
- **New: `CaretMenu` and `useCaretTrigger`, mentions and slash commands on
  any text field.** The hook watches a Textarea, Input or ChatComposer
  (`fieldRef`) for a trigger character at the caret (`@`, `/` at the start,
  `#`) and reports the query. CaretMenu shows suggestions there, driven by
  ↑/↓, Enter, Tab and Escape while focus stays in the field. The app
  supplies the items and what choosing one does: `trigger.replace("@Sam
  Rivera ")` inserts a mention as text, and a command runs and `replace("")`
  clears it. The value stays a plain string; chips inside the field need a
  rich-text editor, which Sable doesn't ship.
- **ChatComposer: an Enter someone else handled doesn't send.** A listener
  on `fieldRef` that handles Enter and calls `preventDefault()` owns it. It's
  how CaretMenu picks a suggestion instead of sending, and how an app adds
  key behaviour of its own.
- **ChatComposer keeps focus after Stop.** Stop turns back into send in
  place, and with an empty field that send is disabled, which dropped focus
  to the page. Focus now moves to the field, except on touch, where it would
  raise the keyboard unasked.
- **Scroller eases the mouse wheel.** New `smoothWheel` (on by default): a
  notch eases toward its target instead of jumping, on either axis, the
  inertia a library like Lenis adds but scoped to the region. Only a mouse
  wheel is eased: trackpads and touch keep their own momentum, keys and
  scrollbar drags stay native, it releases at the ends so the page scrolls
  on, a nested area that can still scroll (a code block, a textarea) keeps
  the wheel, a region that smooths or snaps in CSS is left to the browser,
  and anything else that moves the region (`scrollIntoView`, a scrollbar
  drag) stops it at once. Reduced motion turns it off. New
  `useSmoothWheel()` gives a scroll container of your own the same thing.
- **New guide: `sable docs building-a-chat`.** Wires Sable's chat parts to
  any streaming source: which part owns what and what stays with the app, a
  turn's lifecycle mapped onto `busy`, `onStop`, `streaming` and `disabled`,
  where each failure goes, announcing a turn once rather than per token, and
  rendering model output without injecting HTML.
- **New guide: `sable docs extending-a-component`.** What to do when a
  component doesn't do what you need: compose with `render`, fill a slot,
  hold the state and reach the element, add behaviour on top (mentions as
  the worked example), change the look through tokens and presets rather
  than overrides, patch a defect, and tell a library gap from app work.
- **The shadcn migration guide now maps every component.** Menubar,
  NavigationMenu, InputGroup, ButtonGroup, link Pagination and drawer snap
  points all have counterparts.
- **Fix: a horizontal Scroller no longer widens its container.** Its outer
  box kept the default `min-width: auto`, so inside a grid or flex column a
  strip of cards grew to its full length and never scrolled. It now shrinks
  to the column and scrolls with its edge fade. The Scrolling page's own
  example was showing exactly this, and also lacked `orientation="horizontal"`.
- **`useCopy` takes a function.** `useCopy(() => fetch(url).then((r) =>
  r.text()))` produces the text only on click; a pending promise goes to the
  clipboard as a ClipboardItem so Safari still counts it as part of the click.
  New `CopySource` type.
- **New: `ButtonGroup`.** Buttons joined into one control, such as a split
  button (an action beside the chevron that opens its menu) or a short run of
  related actions. The children stay ordinary Buttons with their own variants
  and sizes. The group squares their inner corners, collapses bordered seams
  into one hairline and draws a seam between filled ones. Button now reads a
  per-side radius (`--button-radius-s` / `--button-radius-e`, falling back to
  `--button-radius`) and renders `data-variant`, which is how the group
  does it without overriding a class.
- **Menu rows can carry an icon and a description.** `MenuItem` takes `icon`
  and `description`, a quieter second line saying what the action does; with
  a description the icon sits in a small tile spanning both lines.
- **New: `MenuLinkItem`.** A menu row that navigates: a real `<a>`, so it opens
  in a new tab, middle-clicks and copies as a link. With `target="_blank"`
  it adds `rel="noopener noreferrer"` and a trailing ↗.
- **Icon contract: `arrow-up-right`.** Added for links that leave the app.
  An app with its own icon set should map it; Reicon's set already does.
- **sableui.com: a Copy page button on every page.** Each page with a
  Markdown version has a split button in its header. Copy page copies the
  page as Markdown, fetched only when you click. The menu behind the chevron
  opens the Markdown file, starts a ChatGPT or Claude chat that reads the
  page (Claude tries the desktop app first and falls back to claude.ai), and
  copies the setup command (`pnpm add @sableui/react && pnpm exec
  sable init`). The Markdown files are the same ones the site publishes at
  `/<page>.md`; both now come from one table
  (`apps/docs/src/markdown-twins.json`).
- **New: `Sidebar surface="page"`.** The rail paints the page's own surface
  and ink, with no border, instead of the theme's `--sidebar-*` set. Use it
  when a full-width header sits above the rail: a tinted or dark rail
  (Verdant, Meridian) starting under a page-coloured bar reads as pasted on.
  The default, `surface="rail"`, is unchanged and still right for a
  full-height rail. Overriding `bg-background text-foreground` on a Sidebar
  never worked, because the rail re-points those tokens at its own;
  use the prop instead. sableui.com's docs rail now uses it.

## 0.11.0

- **New: `PropertyGroup`, a collapsible group inside a PanelSection.** The
  row names the group, summarises its value while closed (a word, a few
  swatches, or both), and opens with +/− to the rows beneath. It's sized for
  a tool panel, where an Accordion is page furniture. Groups open
  independently and stack with a hairline between them.
- **sableui.com's Customize panel: the Color section is rebuilt on it.**
  It now reads Brand color, then Primary action (with colour dots), then
  three groups: Color palette (the families and Pull to brand), Tones (tones
  and status) and Neutrals. Each group summarises itself with its own
  swatches, and Tones and Neutrals are chosen from a list that previews what
  each option would paint. The section has its own Reset.

## 0.10.0

A palette generated from the theme, numbered extra tones, and sample content that isn't a marketplace.

- **New: a generated palette for every theme.** Nine families (`neutral`,
  `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink`), each
  50–950, plus a scale under every tone (`tone-1`…`3`, `tone-info`,
  `tone-warning`, `success`, `destructive`; step 500 is the tone). They come
  as utilities (`bg-blue-100`, `text-tone-1-700`) and variables. Each family
  keeps its hue and leans toward the brand (half the gap, at most 15°), and
  neutral is the theme's own page mixed toward its ink. It's all CSS computed
  from the theme's tokens, so presets, customizer looks and an app's own
  `--primary` carry into it. Steps follow the mode: `bg-blue-100
  text-blue-800` reads in light and dark. `--theme-palette-harmony` (new
  `PALETTE_TOKENS`, accepted in presets) sets how far the families lean, and
  `PALETTE_COLORS`, `PALETTE_SCALES` and `PALETTE_STEPS` export the names.
  See DESIGN.md → Generated palette.
- **New: Badge, Pill and StatusDot take a palette family as `tone`.** For
  a category with no meaning attached (a tag, a label, a project colour):
  `<Badge tone="teal">Research</Badge>` or `<Pill tone="blue" selected>`.
  Badge draws a family in every appearance. A Pill rests on the family's
  wash and turns solid when selected. They paint from new `palette-*` slots
  that `data-palette="<family>"` fills (`PALETTE_SLOT_TOKENS`), so no
  component names a step, and an app can use the same hook. The
  `sable token palette` command and `llms/reference/token-intent.md`
  document the palette for agents.
- **sableui.com's Customize panel has a Harmony control:** how far the
  generated families lean toward the brand, from 0% to 200%. It's exported
  as `--theme-palette-harmony`.
- **Breaking: Tailwind's other colour families are switched off**, and
  `neutral`, `red` and the rest now paint the theme's palette, not
  Tailwind's. `slate`, `gray`, `zinc`, `stone`, `amber`, `lime`, `emerald`,
  `cyan`, `sky`, `indigo`, `violet`, `fuchsia` and `rose` generate nothing.
  `sable-lint`'s `palette-ref` now allows the generated palette in apps and
  still flags theme-internal ramps and the switched-off families. Components
  still use roles only.

- **Breaking: `edition`, `collectible` and `standard` are now tones `1`,
  `2` and `3`.** They were named for one product. They are the three extra
  colours a theme defines beyond its status colours, and the product decides
  what each means. Rename tokens `--tone-edition` → `--tone-1`,
  `--tone-collectible` → `--tone-2` and `--tone-standard` → `--tone-3`, with
  their `-foreground` and `-dark` partners and utilities (`bg-tone-1`,
  `text-tone-1-foreground`). Rename the `tone` prop values the same way
  (`tone="edition"` → `tone="1"`) on Badge, Banner, StatusDot, Meter,
  SegmentedBar, CheckboxCard, RadioCard, GradientArt's `tones` and the chart
  series. Tone 1 is the lead: the strongest of the three, and the first in a
  chart's default cycle. Saved presets that use the old names are read under
  the new ones, so they keep working.
- **Blocks, patterns and examples use generic content.** The demo data was
  written for an art marketplace (editions, collectors, mints, SOL prices).
  It is now an ordinary SaaS workspace and store. Only copy changed.
- **sableui.com's Color page follows the customizer.** Its tone swatches
  re-declared the preset on themselves, so a customized brand never reached
  them.

Vertical rhythm: spacing is measured from the type.

- **The baseline comes from the type.** `--baseline` is one line of body
  text (size × leading) and `--baseline-step` divides it into thirds, 8px at
  the default 15/24. Line heights round to the step (they rounded to 0.25rem),
  and `--spacing` is half a step, which at Sable's defaults is exactly the
  0.25rem it was, so the default theme does not move. `--rhythm-unit` is one
  step and `--grid-gutter` is 2 or 3 steps, snapped. It is a rhythm, not a
  lock: nothing pins text to lines. See DESIGN.md → Vertical rhythm.
- **A theme picks how open its text is and how finely a line divides:**
  `--theme-leading-scale` and `--theme-baseline-split` (new `RHYTHM_TOKENS`,
  accepted in presets). **Breaking (visual):** Prism and Poppy set
  `--spacing` by hand; they now set a leading scale instead, so their gaps
  follow their type. Prism's body is 16/21 on a 7px step, Poppy's 15/27 on
  9px. A preset that sets `--spacing` still works, but its gaps no longer
  follow its type.
- **Card's edge and row rules take no space.** The edge is an inset outline
  and CardList / CardFooter rules are inset shadows, so the padding is whole
  steps. A Card `className` that set `border-*` colours should set
  `outline-*` instead (the pricing table's featured tier does).
- **Section and page headers:** the title-to-description gap is one step
  (`gap-2`, was `gap-1`).
- **Lists:** `sable-list` items are one step apart (were 6px), `sable-list-dl`
  rows two steps (were 12px).
- **DisclosurePickerOption takes `onRemove`** (and `removeLabel`), for
  options the person added: a trash glyph at the row's end on hover or focus,
  and Delete or Backspace on the focused row. Removing never picks.
- **sableui.com:** an imported preset can be removed from the Customize
  panel's preset list. A page whose code fails to load (a tab opened before a
  deploy) reloads onto the new deploy instead of going blank, and any page
  that still fails says so with a Reload button.
- **sableui.com:** pages load into a Skeleton of their own layout (the
  header, the first section, the canvas grid, the homepage hero) instead of a
  centred spinner, so the content lands where the placeholder stood.
- **sableui.com:** Customize's Character pad moves the leading (Compact ↔
  Airy) and every gap follows; Advanced shows the line and step and its step
  anchor sets the step directly. Grid & layout shows the line and step live,
  and no longer claims the grid folds 12 → 6 → 4 → 2 → 1 by itself.

## 0.9.1

Fixes from a review of 0.9.0.

- **Stacked toasts stay on screen beside an open Sheet.** Moving a bottom stack
  to the top left stacked toasts hanging from the top edge, off the screen.
  They now re-anchor with the stack. A top Sheet also sends a top stack to the
  bottom.
- **Toasts clear a Sheet of any width.** A side Sheet publishes its real width
  (`--sable-sheet-right-w` / `--sable-sheet-left-w`) while open, so one widened
  with `className` is cleared too.
- **Form no longer takes focus back after a slow submit** if the person has
  moved to something outside the form. It also keeps looking for a few frames,
  for errors set in a transition or an action that render late.
- **A loading Button refuses Enter and Space in its own `onKeyDown`** as well
  as clicks, so a menu trigger rendered as a busy Button stays shut. Tab still
  moves on.
- **Stepper's phone layout follows each step's status.** A flow driven by
  `status`, or one that has finished, kept the wrong title or none.
- **`sable check` only warns about the whole-package `@source`.** A
  single-module `@source` or an `@source not` exclusion no longer reads as one.
- **CommandMenu's clear button is out of the tab order** and doesn't take
  focus from the field when pressed. Esc still clears from the field.
- **sableui.com** shows the 0.9 additions: plain Fieldset, RadioCard and Field
  `trailing`, the MediaTile product tile, CommandMenu `leading`, async Button,
  the Stepper on a phone, SkipLink, toasts beside a Sheet, and a note on each
  reference layout. Build with Sable, Blocks and Page shells say they are
  starting points.

## 0.9.0

A storefront built on 0.8.2 (and the same brief on shadcn) found the seams
below: focus lost after async actions, controls clipped in accordions, and
slots a shop needs that the parts did not have. It also built its own search
panel, and it was good. This release makes that the expected outcome rather
than a rule bent.

### Apps on Sable shouldn't all look alike

- **Behaviour is fixed; layout is yours.** The skill and `AGENTS.md` now sort
  the catalog three ways. Behaviour (controls, fields, overlays, anything with
  focus or keys) is always used. Parts (Card, Entity, AspectBox, Badge) are
  composed freely. References (patterns, blocks, and compositions such as
  MediaTile) are used when their layout fits the brief; otherwise the agent
  composes its own from parts, and that is not a gap.
- **Signature surfaces.** The brief names the one to three surfaces where a
  product's identity lives (a shop's product card and search). The agent
  designs those from the brief's direction, and takes Sable's defaults
  everywhere else.
- **`sable search` and `sable component` mark references** with ◇ and name
  the parts to compose your own from (`reference` and `parts` in JSON).
- **`sable check`'s surface list reads as notes.** "→ Sable has Card"
  replaces "→ consider Card", and the reuse inventory records "used it" or
  "kept ours, because…" with neither treated as a failure. A new note flags
  arrow keys handled by hand: list keyboard navigation is behaviour CommandMenu,
  Combobox, Menu and Toolbar already own.

### Upgrading from 0.8

- **Button `loading` no longer sets `disabled`.** A busy native button gets
  `aria-disabled` and refuses presses itself, so it keeps focus. Disabling the
  focused button sent focus to `<body>`, and a sheet the action opened had
  nowhere to return it. A test asserting `toBeDisabled()` on a loading button
  checks `aria-disabled="true"` now.
- **A horizontal Field is a few pixels taller.** Its row is padded to a
  Switch's height, so the control no longer overflows the Field's box.

### Fixes

- **Focus moves to the first invalid field after your own validation.** Form
  focused it only for its own checks. Errors your handler sets on Fields now get
  the same, once `onSubmit` (or the promise it returns) is done, with or
  without `noValidate`.
- **Controls in an AccordionPanel are no longer clipped.** The first checkbox
  or switch lost its top edge, and focus rings their left edge.
  `motion-disclosure` clips with a small margin, and horizontal Fields contain
  their control.
- **Toasts keep clear of an open Sheet.** A toast on the sheet's edge covered
  its footer (Check out) or its close button. With room, the stack moves beside
  the sheet; on a narrow screen, a bottom stack moves to the top.
- **Field forwards `data-*`, `id` and other props to its root.**
- **`sable grade` accepts native input attributes** (`inputMode`,
  `enterKeyHint`, `autoCapitalize`, `autoCorrect`, `pattern`, `list`, `accept`,
  `capture`). It flagged the ones the form contract asks for.
- **`sable check` warns when `sable sources` trims nothing.** With the
  whole-package `@source` still beside the generated file, Tailwind scans all
  of Sable anyway.

### New

- **Button `onClick` can return a promise.** The button shows `loading` until
  it settles and ignores presses meanwhile, from the first click on. A `busy`
  flag in state took effect a render late, so three fast clicks added three
  items.
- **Field `trailing`.** Vertically, it sits beside the control: a promo code's
  Apply button. Horizontally, it sits at the end of the label's line: a facet
  count.
- **RadioCard `trailing`,** end-aligned on the title's line: a delivery
  option's price.
- **MediaTile `meta`, `srcSet` and `sizes`.** `meta` holds the lines under the
  subtitle (price, sale price, finishes, a Badge), so a product tile is a
  MediaTile.
- **CommandMenu items take `leading`** (a thumbnail or Avatar in place of
  `icon`), and the field has a clear button once there is a query.
- **`Fieldset variant="plain"`:** the group and its legend without the card.
  It names a radio group inside a form that is already framed.
- **Stepper compacts on a phone.** A horizontal stepper narrower than 28rem
  keeps every disc and only the current step's title; the other titles stay
  for screen readers.
- **`SkipLink`,** AppShell's skip link on its own, for layouts that are not an
  AppShell.

## 0.8.2

- **A suggested stack for blank-slate apps.** Sable still depends on no router,
  data or form library, and an app keeps the ones it has. Starting from
  nothing, the skill, `AGENTS.md`, `sable docs getting-started` and the install
  recipe (`registry.json` → `consume.stack`) now suggest Vite + TypeScript with
  TanStack Router, TanStack Query, TanStack Form for forms with validation
  logic, and TanStack Table once a table outgrows `DataTable`.
- **`sable docs tables-with-tanstack`:** when to move from `DataTable` to
  TanStack Table (server-side data, column visibility or resizing, grouping,
  virtualised rows), and how to render it with Sable's `Table` parts,
  `Checkbox`, `Button` and `Pagination`, with server data through TanStack
  Query and bulk-action selection. `DataTable` stays dependency-free.

## 0.8.1

- **`sable check` shows doctor's notes.** Warnings and notes from `sable doctor`
  don't fail the check, so a passing check printed none of them. They now list
  under the doctor line, and when the app still scans all of Sable, the finish
  steps add one: trim the CSS with `sable sources` to the components the app
  imports. The skill says to act on check's notes, and the install recipe
  (`registry.json` → `consume.cssSources`) and `sable docs getting-started`
  mention `sable sources` beside the whole-package `@source`.

## 0.8.0

The same support-workspace app was built twice, on Sable and on shadcn, and this
release closes every gap the comparison found: two silent layout and form bugs,
the component defects, row selection, a sanctioned way to patch a component
while its fix ships, and CSS that only carries the components an app imports.

### Upgrading from 0.7

- **`<Form noValidate>` now means your code owns validation.** `onSubmit` always
  runs and each Field shows the `error` you set; nothing checks the Fields or
  the browser first. It used to skip only Sable's extra browser check, while
  Form still blocked an empty `required` Field. `validationMode`, `errors`,
  `onFormSubmit` and `actionsRef` do nothing with it. Drop `noValidate` to keep
  Sable's validation, and word its messages with Field's new `messages`.
- **A Switch's knob stays white when on.** It took the primary's label ink, so
  a mid-light brand colour gave a dark knob. It now turns dark only on a track
  lighter than L 0.9 (a dark mode's near-white primary). Set
  `--theme-switch-thumb-on` to choose your own.
- **PageHeader holds 20rem for its title** before actions may share its row, so
  on a phone the actions sit under the title instead of squeezing it to one
  word a line.

### Everything in this release

- **Nested `Grid`, `Col` and `SplitPane` no longer inherit their parent's
  breakpoints.** A breakpoint a nested one left unset read its ancestor's value,
  so a `cols={2}` Grid inside a 12-column `lg` Columns drew 12 tracks, and a
  nested `span={6}` Col spanned 9. Each now resets its own.
- **`Field messages`** words a failed native constraint:
  `messages={{ valueMissing: "Enter a subject." }}`, instead of the browser's
  "Please fill out this field."
- **Text around an expression stays one label.** `All ({count})` rendered as
  "All ( 12 )" in Button, Pill, Badge, NotificationBadge, Toolbar and pill Tabs:
  each text child was its own flex item, spaced by the gap. Adjacent text now
  joins into one.
- **Toggle spaces an icon from its label**, like Button.
- **SidebarHeader grows to hold a second row** (a search field under the brand)
  instead of clipping it at 64px. Give that row `basis-full`.
- **`BreadcrumbLink` takes `render`**, so a router link navigates in the app
  instead of reloading the page.
- **DataTable checkbox selection.** `selectedKeys` and `onSelectedKeysChange`
  add a checkbox column, each box named by `rowSelectionLabel`, and a
  select-all box that acts on the rows shown and goes mixed when some are
  checked. Checked rows take the selected fill; a box never opens the row. The
  docs show a bulk-action bar with a live status.
- **`sable patch`** fixes a component in place while the library fix ships.
  `sable patch Card --reason … --repro …` records why and how to check it, and
  prints your package manager's patch steps (`pnpm patch`, `yarn patch`, or
  patch-package). Every build now ships `dist/file-hashes.json`, and `sable
  doctor` re-checks each patch on upgrade: it fails when Sable changed a
  patched file, quoting the changelog for that component, until the repro says
  `--keep` or `--drop`. See `sable docs patching-a-component`.
- **`sable sources`** writes `@source` lines for just the Sable modules an app
  imports. The whole-package `@source` ships every component's classes (about
  32 KB gzipped); an app on Card, Button and DataTable measured 12 KB. `sable
  doctor` fails when the file goes stale, since an unlisted component renders
  unstyled.
- **New lint rule `form-required-error`:** a `required` Field with an `error`
  inside a validating Form, where that error can never show for an empty field.
- **Icons:** `tag`, `paperclip`, `chart`, `flag` and `at-sign`.
- **`CommandMenu` stacked rows:** `stacked` puts `detail` under the label, for
  results only their detail tells apart.
- **A one-setting `SettingsMenu`** opens straight to its options under the
  row's label: one click, not two.
- **`ChatComposer sendOn="mod-enter"`** for long-form replies: Enter breaks the
  line, Cmd/Ctrl+Enter sends.
- **Docs:** `sable learn --template` states its evidence rules (inside the
  project; different before and after files); MessageScroller names its scroll
  options (`{ animate }`, not `behavior`); Button explains `useCopy(text)`; and
  `reviewing-a-design` says to scroll through, or capture with reduced motion,
  before calling a below-the-fold chart empty.

## 0.7.1

Fixes from building a customer-support app on 0.7.0 with an app-owned preset,
plus guidance for choosing a page width. Nothing to migrate.

- **A table in a flush card keeps the card's corners.** `Card` now clips to its
  rounded corners when it holds a `CardContent flush`, as it already did for a
  `CardList`. The hover fill of an edge-to-edge `Table` or `DataTable` row and a
  `TableFooter`'s tint no longer poke square corners out past the card's.
- **Only body rows hover.** `TableRow` lifts on hover inside `TableBody`; header
  and footer rows stay still, since nothing there responds to a click.
- **SideNav and Sidebar icons stay level with their labels at any spacing
  step.** The icon box was sized in spacing steps around an icon sized in type,
  so a theme with a step other than 4px shrank the box and dropped every icon
  about 2px below its label. The box is now sized in the icon's own unit and
  centred with flex.
- **A donut's number holds the centre.** In `PieChart` and a full-ring
  `RadialChart`, `centerLabel`'s value sits on the centre and its caption hangs
  below, instead of the pair splitting the centre between them.
- **`centerLabel.value` takes a number.** It is written in full up to 9,999 and
  shortened from 10,000 on (`10.2K`, `102.1K`, `1.2M`), in the chart's
  `locale`. A string still shows as written, for units.
- **Presets can set page widths.** `page-inset` and the role caps
  (`region-form`, `-feed`, `-content`, `-wide`, `-full`) are preset tokens, so a
  product's widths live in its preset rather than app CSS. They are opt-in:
  `sable preset --template` and Canvas exports leave them out, so a preset never
  overrides widths an app already sets. `PAGE_WIDTH_TOKENS` lists them.
- **Guidance for choosing a page width.** `sable docs building-a-page` has a
  table of which `max` to use by what the person does on the page, and when to
  go fluid. The Region docs say `full` is the largest cap (edge to edge is
  `bleed`) and show a fluid workspace; the old "Fluid dashboard" example was
  capped and is retitled. `reviewing-a-design` asks for a 1920px capture of a
  capped or fluid route, where the choice shows, and the skill's brief records
  each route's width.
- **A pasted preset gets applied.** Canvas's "Copy for agent" message now asks
  the agent to apply the preset and build the app, not only save it. The skill
  treats a preset supplied for an existing app as a restyle, `sable docs
  using-presets` has an "Apply to an existing app" section, and a passing
  `sable preset --check` lists the steps that make an app use the preset.
- **`TrafficTrendBlock` fits a narrow card.** Below 24rem its range toggles
  move under the title instead of squeezing it.

## 0.7.0

A dogfooding release. An agent built a music streaming app on Sable with
Sable's own skill, and this release closes the gaps it hit:
- media tiles, an image fallback and a persistent player dock;
- section headers, portrait avatars and in-place pickers;
- labelled sliders and focusable text links.
The package is also much smaller per import, `sable check` runs the whole
finish check in one command, and lint now catches hand-assembled lookalikes of
Sable components.

### Upgrading from 0.6

- **Icons are opt-in.** Wrap the app once in `<IconProvider set={reiconIconSet}>`,
  with `reiconIconSet` from `@sableui/react/icons/reicon`. Without it, every
  `<Icon>` (including those inside Sable components) renders nothing, and
  `sable doctor` reports it.
- **`SableThemeProvider` defaults to `"system"`.** Pass
  `defaultPreference="dark"` to keep the old first-visit mode.
- **`Grid minItemWidth` keeps its empty columns (`auto-fill`).** Pass
  `track="fit"` where a fixed set should stretch across the row.
- **Button's side padding is a variable.** A `px-*` className on a Button no
  longer matches its optical alignment (`bleed`). Set `--button-px` instead.

### Everything in this release

- **`SableThemeProvider` follows the visitor's OS on a first visit.**
  `defaultPreference` now defaults to `"system"` instead of `"dark"`. A stored
  choice still wins. **Behaviour change:** an app that relied on the implicit
  dark default should pass `defaultPreference="dark"` (or its preset's
  `defaultMode`).
- **`Slider` names the slider, not its wrapper.** `aria-label` used to land on
  the Root's `role="group"`, so screen readers announced an unnamed slider. It
  now goes to each thumb's input. New `getAriaLabel` (per thumb, for ranges)
  and `getAriaValueText` (e.g. a seek bar's "1:23 of 3:45").
- **AppShell `dock` slot** for persistent chrome such as a now-playing or call
  bar. It is full width and sticky to the bottom, above `bottomNav` on mobile,
  and the app Sidebar shortens to clear it.
- **`link-underline` carries a focus-visible outline** in `--ring`, so plain
  text links meet the focus floor without app CSS.
- **Media icons:** `shuffle`, `repeat`, `repeat-one`, `volume`, `volume-low`,
  `volume-off`, `queue`, `music`.
- **`--theme-art-brand` hook.** Ember's and Prism's art (and the default art
  ground) key off it, falling back to `--primary`. Set it wherever the primary
  action stops being the brand, such as a neutral black/white primary, so the
  art keeps the brand colour.
- **`sable lint`'s `static-interactive` rule reads variants, not substrings.**
  A capability query like `[@media(hover:none)]:opacity-100` is no longer
  mistaken for a hover style.
- **Breaking: icons are opt-in.** `<Icon>` no longer falls back to Reicon, so
  an app that brings its own set ships none of Reicon's artwork (about 190 KB
  minified). Without an `IconProvider`, icons render nothing and a development
  build warns once. `reiconIconSet`, `reiconIconNames` and the deprecated
  `fallbackIconSet` moved off the root (and `/icons`) barrel to
  `@sableui/react/icons/reicon`. **Migrate:** wrap the app once in
  `<IconProvider set={reiconIconSet}>` with
  `import { reiconIconSet } from "@sableui/react/icons/reicon"`.
- **Smaller bundles: the package ships one module per source file.** `dist`
  keeps the `src` layout instead of a few large bundles, so a bundler drops
  every component an app does not import. Importing only `Button` used to pull
  in about 70% of the library under esbuild; the import paths and exports are
  unchanged. Each module also keeps its `"use client"` directive.
- **GradientArt loads its WebGL renderer on first paint.** The shader code
  (about 43 KB minified) is a separate chunk, so a plain `Avatar` no longer
  ships it, and art still shows its CSS stand-in until the shader fades in.
- **`OtpField` resolves Base UI's OTP parts when it first renders**, so apps
  that never use it no longer carry Base UI's OTP Field.
- **`sable check`: one command to run before calling a build done.** It runs
  `sable doctor`, `sable lint` and `sable grade` on the given paths (default
  `src`), prints one pass/fail summary, exits 1 if any fails, and then lists the
  review steps no tool can verify (rendered design, journey, motion, reduced
  motion, reuse inventory, lessons). `--json` returns `{ type: "check", data }`.
  The skill's finish checklist now opens the skill and starts with it.
- **`sable setup --agent` offers a Claude Code Stop hook** that runs
  `sable check --stop-hook` before Claude can end a task: on failure it exits 2
  with the findings on stderr, so Claude keeps working (once; a second
  consecutive block lets it stop). Setup prints the exact `.claude/settings.json`
  entry and writes it only with `--hook`, merging into existing settings. The
  command is one plain invocation with no `cd`, `&&` or `${…}`, so it runs under
  Git Bash and PowerShell 5.1 alike; `sable check --stop-hook` locates the
  project from `CLAUDE_PROJECT_DIR` (plus `--root <dir>` for a workspace
  package, reached with the package manager's workspace flag).
- **`sable grade` judges each import against the subpath it came from.** It
  checked every `@sableui/react/*` import against the root barrel, so correct
  imports from `/blocks`, `/presets` or `/icons/reicon` read as hallucinations
  (25 in Sable's own docs app). Each subpath's surface is now read from the
  package `exports`, an unpublished subpath is reported as such, and
  `reiconIconSet` imported from the root is caught. Props and icon names are
  judged only on components imported from Sable (aliases followed), not on an
  app's own `PageHeader` or `Icon`, and not on JSX inside template-literal code
  samples. Media attributes such as `autoPlay` are accepted.
- **`sable doctor` checks icons.** An app that imports Sable with no
  `<IconProvider>` fails with the fix, since every icon would render nothing.
- **Global flags work on every command.** `sable learn --search "…" --dense`
  failed with "Unknown flag: --dense"; `--dense` and `--detail` are now taken out
  before a command hands off to its script, and `--json --dense` prints that
  script's JSON on one line. A switch no longer swallows the next word
  (`sable component --dense Button`), and a bad `--detail` value is an error on
  every command.
- **Every utility in styles.css is retrievable.** `sable utility
  motion-icon-swap` answered ERR_UNKNOWN_UTILITY: the 24 `motion-*`/`animate-*`
  recipes were only names in `tokens.motion.recipes`. They now have full entries
  (family `motion`), and `sable utility text-heading-1` resolves the paired type
  tiers. A test asks the CLI for every `@utility` and `@custom-variant`, with an
  explicit `INTERNAL_UTILITIES` list for deliberate exceptions.
- **Providers are in the catalog.** New `sable provider [Name]` and
  `registry.json → providers` cover SableThemeProvider, IconProvider,
  MotionProvider, ToastProvider, TooltipProvider, CodeHighlightProvider,
  DensityProvider and PresentationProvider: whether each is required, where it
  goes, props and examples. `sable component SableThemeProvider` answers with the
  provider, and search finds them. The build fails on an exported `*Provider`
  documented nowhere.
- **`sable docs AGENTS` serves the package's AGENTS.md** (also README,
  CONTRIBUTING, DESIGN, CHANGELOG and llms), the file llms.txt points agents to
  first. An unknown doc now lists the package and task guide names.
- **`sable lint --json`** returns `{ type: "lint", data: { violations, … } }`.
  The skill already told agents to pass `--json`; it printed text.
- **`sable preset --check` warns when a preset is newer than the installed
  Sable.** A preset authored with a later `sableVersion` used to validate
  silently. It still validates, but now prints both versions and the upgrade
  command for the project's package manager; `--json` carries it as
  `warnings: [{ code: "WARN_PRESET_NEWER_SABLE", authoredWith, installed,
  suggestion }]`. `--css` reports the same warning.
- **`sable grade --template` shows what an artifact looks like.** It now starts
  with one example screenshot and one example report artifact (they fail
  validation until replaced with real captures), and `sable docs
  reviewing-a-design` lists every artifact field with its meaning.
- **`SheetList`**: edge-to-edge rows in a Sheet (a queue, notifications, a
  picker), the Sheet equivalent of `CardList`. Entity rows line up with
  `SheetHeader` instead of sitting 12px in, with no `--entity-px` override. The
  Sheet's padding is now the `--sheet-p` variable.
- **`SidebarBrand`**: the brand row on the same grid as `SidebarItem`, with the
  mark in the icon slot and the name on the label column. It collapses to the
  mark. The dashboard and settings patterns use it.
- **GradientArt gives each seed its own variant of the palette.** The palette
  turns by up to ±20° of hue and ±0.04 lightness, so presets whose art is one
  colour family (Ember, brand-derived palettes) still tell artists and covers
  apart. The same seed still paints the same art.
- **Selected table rows paint their fill on the cells**, each overlapping the
  next by 1px, to rule out hairline seams at fractional column widths.
- **`MediaPlayerBlock`'s seek bar runs in seconds.** The readouts follow the
  drag, and the slider announces "1:24 of 3:40".
- **`static-interactive` explains display-only hovers.** When a hover only
  flips `display`, visibility or an underline, the hint points at an opacity
  swap or `motion-icon-swap` instead of `motion-interactive`.
- **ThemeSelector draws each theme as a miniature of itself.** Each tile is
  the theme's background, "Aa" in its display face, a card, and a primary
  button whose corners scale from the theme's real radii, so it shows shape as
  well as colour. Four of six themes used to come out as the same
  white-and-black strip. Names sit in the app's face, so every option is the
  same height. The selected tile takes an outline in the app's own ink, and
  list rows carry a small tile. A light preview is now pinned with `.light`, so
  a dark page no longer paints it dark. The docs' Customize panel uses this
  component instead of its own preset tiles.
- **Segmented controls follow the theme's control shape.** ThemeSwitcher and
  ToggleGroup `appearance="segmented"` take `--button-radius`, the same corners
  as Button: square in Meridian, 12px in Poppy, a capsule in Sable.
- **`sable lint` catches assemblies, not just controls.** Four new
  consumer rules (new in 0.7.0, so `sable-lint --since 0.6.2` lists them) find
  pieces built from Sable's utilities and tokens, which every token rule passes:
  `lookalike-grid` (a raw `grid` over mapped or repeated items, or an
  auto-fill `minmax()` track → `Grid`, with the `cols` map spelled out),
  `lookalike-card` (an `<a>`, `<button>` or router `<Link>` with a card's
  radius, surface and padding → `Card render={…}`), `lookalike-avatar` (a
  round fixed-size box holding an image, GradientArt or initials → `Avatar`)
  and `lookalike-media-frame` (`aspect-*` + `overflow-hidden` around media →
  `AspectBox`). Each needs a signal beyond the classes, so a form grid, a text
  link, a status dot or an empty ratio box is left alone. The docs site's own
  item grids now compose `Grid`.
- **`sable grade` and `sable check` list app-owned surfaces.** Elements with a
  card fill, a bordered padded box, a media frame or a fixed-size circle are
  listed with the component to consider (`inventory` in `--json`). The list is
  never scored and never fails a check; it is the starting point for the reuse
  inventory.
- **`MediaTile`: a cover-first tile** for albums, videos, podcasts, galleries
  and shelves. Square, `video` or `poster` cover, a title and subtitle that
  can each be links (`href` / `render={<Link />}`, `subtitleHref` /
  `subtitleRender`), an `action` over the cover's corner and a `badge` on it.
  The whole tile follows the title's link without wrapping anything in an
  `<a>`, so the artist link and the play button stay separate controls; Tab
  goes title → subtitle → action.
- **`MediaImage`: an image with a fallback.** It fills its box, rests on a
  muted surface while loading, fades the image in, and paints GradientArt
  seeded by the item when there is no `src` or it fails to load. It uses
  Base UI's image-load tracking, the same Avatar uses, so a failure before
  hydration is still caught. `MediaPlayerBlock` and `ProductCardBlock` use it
  for their artwork; add the image URL to their content constant.
- **`reveal-on-hover` utility** for row and tile actions that wait for hover.
  It hides the action only on devices that can hover, shows it on hover or
  focus within the nearest `group` (or `data-reveal-scope`) and while its menu
  is open, and fades on the motion tokens. The action stays in the tab order
  and the accessibility tree, and touch devices always show it. `sable lint`'s
  `static-interactive` rule accepts it as a recipe and now suggests it for a
  hand-written `group-hover:opacity-*` reveal.
- **`stretched-link` utility.** One link covers its whole item while the
  item's other controls stay clickable, and its focus ring goes around the
  item (`--stretched-link-radius`).
- **`SectionHeader`** heads each section below the page title: an h2 by
  default (`titleAs` for h3/h4), an optional description, and actions on the
  title row, such as a "View all" link or two small buttons. The actions drop
  beneath the title only when the row runs out of room. `size` sets the look
  apart from the level (`md` text-heading-3, `sm` text-heading-4), and the
  title always carries an id (`titleId`, or a generated one) for
  `<section aria-labelledby>`. It shares PageHeader's title row and has no outer
  spacing, so the section's gap sets the rhythm. PageHeader's docs now point a
  second heading to it.
- **Avatar `xl` (96px) and `2xl` (160px)** for portraits: profile headers,
  artist heroes and roster tiles. The initials move to `text-heading-2` /
  `text-display-lg`, about a third of the circle as at row sizes. A `status`
  indicator and its cut-out ring scale with the portrait, and the photo fades
  in over the resting surface. AvatarGroup stays at `sm`–`lg`.
- **Breaking: `Grid minItemWidth` keeps empty columns (`auto-fill`).** With one
  or two items, `auto-fit` collapsed the empty tracks and stretched each item
  across the row, so a single search result rendered as a full-width cover.
  New `track` prop: `"fill"` (default) keeps items at their size whatever their
  count; `"fit"` restores the old stretch for a fixed set designed to span the
  row. **Migrate:** add `track="fit"` to a grid of a known, fixed number of
  cards that should share the row (a KPI row, plan tiers).
- **New `DisclosurePicker`:** a property row that names the current value and
  opens its list in place, beneath the row, instead of in a popup, for a tool
  panel where the choice is made while looking at what it changes. Parts:
  `DisclosurePickerTrigger` (optional `label` caption and `media`, the value,
  a chevron that flips), `DisclosurePickerPanel`, `DisclosurePickerList` (a
  listbox: arrows move, Enter/Space/click pick and close),
  `DisclosurePickerOption` (optional `media` and `note`) and
  `DisclosurePickerEmpty`, plus `useDisclosurePicker()` for a list it does not
  own, such as a Tree.
  Search is opt-in (`search` on the panel), for lists past about a dozen
  options. Keyboard opens move focus to the search field or the chosen option;
  Escape and picks return it to the row. `size="xs"` sits on the
  property-grid rung.
- **New `FontPicker`,** built on DisclosurePicker: the row names the family in
  its own face, and the list draws each family in itself. Fonts and loading
  come from the app (`fonts`, `loadFont(font, "preview" | "use")`); Sable
  bundles no catalog. Search is on by default; pass `searchable={false}` for a
  short list.
- **Button `bleed` — optical alignment for borderless buttons.** A ghost or
  link button carries padding you can't see, so at the start or end of a row
  its label sat ~12px inside the edge the row shares. `bleed="start" | "end" |
  "both"` pulls the box out by exactly its own padding (the size's new
  `--button-px`, which the padding now reads; the icon side's optical padding
  when an icon sits there; an icon-only size's inset to its glyph), so the
  label lands on the edge while the hit area and hover fill keep their full
  size. Logical sides, so RTL mirrors. A no-op on variants with a visible edge
  (primary, secondary, outline, destructive, floating, field, on-color,
  on-color-outline). SectionHeader and PageHeader actions, PageHeader's back
  control and CardAction now align their outermost ghost/link Button
  automatically (it renders `data-bleed="auto"`; `bleed="none"` opts out);
  when a header's actions wrap beneath the title, the first one aligns to the
  start edge. Applied in the dashboard, feed and list-detail patterns and the
  task-list and verify-code blocks (the feed's hand-set `-ms-3` is gone).
  **Migrate:** replace `-ms-3` / `-me-3` nudges on ghost buttons with `bleed`;
  to retune a button's padding set `[--button-px:…]` rather than `px-*`.
- **`DisclosurePicker` commits on Enter, not on every arrow key.** Its list
  was a radio group, whose checked state follows focus, so each arrow press
  called `onValueChange`: in the docs Customize panel the first ArrowDown on
  the preset row switched presets (or opened "discard changes?"), and on a font
  row loaded every family passed. The list is now a `role="listbox"` of
  `role="option"` rows: ArrowUp/ArrowDown, Home/End and type-ahead move focus
  (roving tabindex) and apply nothing; Enter, Space or a click picks, applies
  and closes; Escape closes with the value untouched. `aria-selected` marks the
  committed value. `onValueChange` fires once per pick, and not when the pick
  is the current value. ArrowUp from the first option returns to the search
  field. New on `DisclosurePickerOption`: `media` (a leading tile),
  `disabled`, `textValue` (what type-ahead matches). Changed from the
  unreleased radio version: the list takes div props instead of RadioGroup
  props, options are no longer
  `role="radio"`, and `DisclosurePickerEmpty` belongs in place of the list,
  not inside it. **FontPicker** inherits it: arrows walk the families, Enter
  picks and loads one. ThemeSelector's `layout="list"` stays a radio group
  (instant switching is standard there); its guidance now says to use a
  DisclosurePicker list with `ThemePreview` media when a switch has a cost.

## 0.6.2

- **`llms.txt` names the default theme correctly.** Its summary still called
  the default theme Base, which was renamed Sable in 0.4.0; the first line an
  agent reads now says Sable.
- **sableui.com is readable without JavaScript.** Every docs page now carries
  its content as plain HTML in the page itself, so an agent fetching a URL such
  as /getting-started gets the install steps rather than only the title (the
  app replaces that copy when it boots). Every page is also available as
  markdown at its own URL plus `.md`, for example /getting-started.md, and
  each page opens with links to that, /llms.txt and /llms-full.txt.

## 0.6.1

- **`sable lint` catches a status fill retuned without its text.** Since 0.6,
  `text-destructive`, `border-destructive`, `ring-destructive` and the rest read
  `--destructive-text`; only `bg-destructive` reads the fill. An app that set
  `--destructive` (or `--success`, `--tone-warning`, `--tone-info`) and stopped
  there painted its buttons in its own red and its error text, borders and rings
  in the theme's, and nothing said so. The new consumer rule `status-text-drift`
  reads the app's stylesheets for a status fill set without its `-text` in the
  same theme and mode, and names the mode that is missing. It needs only the
  stylesheet, so it reports even where `label-contrast` cannot measure. `sable
  grade` runs it too.

## 0.6.0

### Art from the theme

- **`GradientArt`, placeholder artwork painted by a shader.** A static WebGL
  mesh gradient (Paper Shaders' static mesh gradient; `variant="grain"` for
  their grain gradient) painted from the theme, for covers, banners, tiles and
  avatars with no image yet. `seed` fixes each item's composition and leading
  colour, so a row of covers or avatars stays individually recognisable in
  every theme; children render above the art. It paints once on mount, on
  resize and when the theme changes, through one WebGL context shared by every
  instance, so a page of avatars costs one context. A CSS gradient stays
  underneath for prerendered pages and browsers without WebGL2.
- **Each preset has its own art direction.** New optional `--art-*` tokens
  (`art-1` … `art-6`, `art-ground`, `art-warp`, `art-softness`, `art-grain`;
  `ART_TOKENS` in the contract) set the art's palette and character, through
  `--theme-art-*` hooks like the workspace surfaces. Ember burns (fire falling
  off into warm black), Poppy is candy blobs, Prism airbrushed pastels, Verdant
  stained glass, Meridian grainy monochrome, Atelier a dark studio with one
  amber glow; Sable keeps its tones. The colours derive from each theme's own
  tokens where its art direction allows, so a brand change carries into the
  art. Presets may declare the hooks too.
- **`Avatar variant="art"`.** The fallback paints the initials over
  `GradientArt` seeded by the person (the initials, then `alt`, or `seed`), so
  everyone without a photo gets their own colour and keeps it wherever they
  appear. The default stays `neutral`.
- **Blocks and patterns use it.** The product card, media player and profile
  card blocks and the auth page paint their placeholder art with
  `GradientArt` instead of hand-written CSS gradients, and the avatars across
  the blocks and page patterns use `variant="art"`.
- **New dependency:** `@paper-design/shaders` 0.0.81 (Apache-2.0), pinned
  exactly while it is pre-1.0. Only the two fragment shaders and the noise
  texture are imported; the notice is in `THIRD_PARTY_NOTICES.md`.

### Labels on filled colours

- **Labels on brand and status fills now have to pass APCA as well as WCAG.** A
  filled control's label is held to 4.5:1 and APCA Lc 60 in both modes, for
  `primary`, `sidebar-primary`, `highlight`, `destructive`, `success`,
  `tone-warning` and `tone-info`. The ratio alone let dark ink on a bright red
  through at Lc 38–46, which reads muddy. Every shipped theme is tested against
  both floors, with no exceptions.
- **Status colours have a separate token for text.** `--destructive-text`,
  `--success-text`, `--tone-warning-text` and `--tone-info-text`.
  `text-destructive`, `border-destructive`, `ring-destructive`, `outline-`,
  `decoration-`, `fill-` and `stroke-` now read the `-text` token; only
  `bg-destructive` reads the fill. The class names are unchanged. A dark-mode
  fill can now sit low enough for a white label while error text stays light
  enough to read on a dark card. Badge's soft status tones and the destructive
  Menu item mix their ink from the `-text` token too: from the fill, Meridian's
  dark destructive menu item measured 3.8:1; every theme now clears 4.5:1.
  **Migration:** if your app retunes `--destructive` (or `--success`,
  `--tone-warning`, `--tone-info`), set its `-text` as well, or text, borders
  and rings keep the theme's colour. Presets saved on 0.5 keep working: a
  missing `-text` token takes its fill, which is what text read before.
- **Destructive buttons have white labels in dark mode.** In Sable, Atelier,
  Ember, Meridian and Verdant the dark destructive fill moved down (Sable
  68%→59%, Meridian 66%→55%, Atelier 66%→58.5%, Verdant 64%→57.5%, Ember
  62%→58%) and its label went from dark to white. Error text reads the lighter
  `-text` value, so it is no darker than before.
- **Dark highlights have white labels in Sable and Ember.** Sable's dark
  `--highlight` went from 70% to 57% and Ember's from 65.2% to 58%; dark ink on
  the brighter fill read at Lc 42–46.
- **Small status fixes.** In Ember, Atelier, Meridian and Verdant, dark
  `success` and `tone-info` are a little lighter so the dark label clears Lc
  60. In light mode, Sable's `text-tone-info` is one step darker and Verdant's
  `text-tone-warning` is 51%; both measured just under 4.5:1 on `muted`.

### Lint and CLI

- **New `sable lint` rule: `label-contrast`.** It finds an app's overrides of a
  brand or status fill or its `-foreground`, completes the pair from the
  installed theme and measures both modes. Findings carry file:line and the
  nearest pair that reads: the fill's lightness moves, the hue stays. Keep a
  deliberate brand pair with `/* design-lint-disable-next-line label-contrast
  -- <reason> */`. `sable grade` runs the same rule. Apps that passed lint on
  0.5 can fail it now.
- **`sable preset --check` measures labels on fills.** A failing pair stops the
  check with `ERR_PRESET_CONTRAST`, the suggested pair and a ready-to-paste
  `exceptions` entry. Presets accept an optional `exceptions` array (`rule`,
  `mode`, `token`, `reason`); an accepted pair is reported with its reason on
  every check instead of failing. `@sableui/react/presets` exports
  `presetLabelContrast()` and the measuring helpers (`checkLabelledFills`,
  `fitFillToInk`, `inkFor`, `inkPolarity`, `labelContrast`, `LABELLED_FILLS`,
  `BRAND_FILLS`, `STATUS_FILLS`).

### Sheets own their actions

- **A sheet lays out the actions inside it.** `CardFooter` has an `actions`
  prop for a footer that holds only buttons. Inside a bottom `SheetContent` or
  an `IosSheet`, that footer becomes a full-width stack pinned to the bottom:
  the primary on top, every button at the cta height. On a page nothing
  changes. `SheetFooter` stacks the same way in a bottom sheet, capped at
  `max-w-sm` and centred; side sheets keep the right-aligned row.
  DangerZoneBlock, FeedbackFormBlock and ProfileFormBlock mark their footers.
- **Only the sheet's own content.** A Dialog, Popover or side Sheet opened from
  inside a bottom sheet presents a page again, so its footer is a row. Only the
  outermost flat Card in a sheet bleeds into the sheet's padding (lining its
  content up with the sheet's title and close button), and only that card's
  footer stacks; a card nested inside it is left alone.
- **`PresentationProvider`, `usePresentation`** and the `Presentation` type let
  a custom container declare itself a sheet.
- **`IosSheet background="opaque"`** keeps the floating medium-detent shape but
  fills it solid, like SwiftUI's `.presentationBackground`, for forms whose
  fields would otherwise sit on whatever the glass blurs. In an iOS sheet, a
  form or grid between the content and its action bar keeps its own layout.
  The iOS target is marked beta, and `sable target ios` prints its layout rules.

### Components

- **Tab triggers space a badge or icon from the label.** Pill and underline
  `TabsTrigger` use `--control-gap`, as Button does; the label's trimmed span
  had dropped a typed space, so a badge touched the text.
- **NotificationListBlock puts the unread dot before the time**, so the times
  line up on one right edge.

### On sableui.com

- **Customize was redesigned.** Simple is gestures over previews: the character
  pad, one shape preview for corners and depth together, a live palette strip
  of what the page is painted with, single-line font rows. Advanced is a
  property grid in the workspace register (compact density, `PanelSection`,
  `PropertyRow`/`PropertyPair`, `ScrubField`, `Select`): one exact anchor per
  domain with the ladder it resolves to beneath it. Mode, Reset all and Export
  sit in a footer both views share, and every section resets on its own.
- **Status colours lean toward the brand within their meaning.** Destructive,
  warning and success each move toward the brand inside a hue range the
  presets already ship (destructive 5–30°, warning 50–90°, success 140–175°),
  warning keeps 30° from destructive, and saturation follows the brand at half
  strength with a floor. Advanced has a Status lean control.
- **Customize fits labels to brand and status fills**: the label ink is chosen
  once, from the brand as picked, and each mode's fill moves to meet it.
- The homepage now says what is true: Sable is open source under MIT and
  installs from npm.

## 0.5.0

- **Stacked toasts.** `<ToastProvider stacked>` stacks toasts like a deck of
  cards: the newest in front, older ones peeking out behind it a step smaller,
  so a burst of toasts no longer takes over the corner of the page. Hovering
  or focusing the stack fans it out into the list. It works at every
  `position`. `ToastContent` is the new part that holds a toast's row; in a
  stacked viewport it hides the cards behind the front one. Collapsed, the
  deck casts one shadow rather than one per card, so a theme with hard offset
  shadows (Poppy) stays clean.
- **Depth in Customize.** On sableui.com, Customize has a Depth control (Flat ↔
  Lifted) and a Shadow style (Preset, Soft, Crisp, Offset). They write the five
  `--theme-shadow-*` tokens for light and dark, so the CSS export and preset
  download carry them. Depth scales the reach and strength of every step
  together; lifting a flat preset such as Meridian brings in soft shadows. The
  shadow takes the preset's neutral hue. Advanced replaces the slider with
  exact numbers set on the largest step, which the others follow: light angle
  (90° is overhead), distance, blur and opacity. Blur takes one
  blur-to-distance ratio, so an Offset shadow can be softened; opacity is set
  in light mode and dark mode darkens in proportion.
- **Knob shadows stay on their track.** The Switch thumb, Slider thumb and
  ColorField handle used `shadow-sm`, the elevation step for raised surfaces.
  Where a theme or a Depth setting made that a long offset (Poppy's hard
  drops), the shadow fell outside the switch's track. Knobs now take
  `--knob-shadow`, one small contact shadow that themes can set through
  `--theme-knob-shadow`. In Sable it looks the same as before.
- **Pill tabs take the theme's button shape.** `TabsList variant="pill"`
  triggers used the small radius, so in Sable they were rounded rectangles
  beside pill buttons. They now read `--button-radius`
  as `Button` does: pills in Sable, 12px in Poppy, square in Meridian, and a
  theme's own button shape wherever it sets one.
- **CodeBlock no longer scrolls code under its copy button.** Without a
  filename header, the copy button floated over the code, so on a narrow
  screen a long line ran underneath it. It now has its own column beside the
  code. The code's edges fade while there is more to scroll, like `Scroller`'s.
- **Scroller's edge fades follow content and size changes.** They were measured
  on mount and on scroll only, so a list that grew, shrank or was resized kept
  the fade it started with until it was scrolled.
- **Icons no longer redraw on every render.** The default Reicon set and the
  brand set rewrote their SVG each time a parent re-rendered (React 19
  re-applies `dangerouslySetInnerHTML` when the object changes). Inside a
  toast that never settled and froze the page.
- **A card that is only a header keeps its bottom padding.** `CardHeader` leaves
  the bottom padding to the content that follows it; with nothing after it (a
  stat card: label, number, sparkline) the number sat on the card's edge.
- **Line and area sparklines span their own range.** They used to include zero,
  so a run from 12 to 26 used only the top half of the box: a flat squiggle over
  a solid block. Bar sparklines keep the zero baseline, since a bar's length is
  the value.
- **Combobox chips are balanced.** The remove button was a full 28px icon
  button, which swelled each chip into a 34px pill and left more room after the
  label than before it. It is now drawn to the chip (20px, with a 14px X) and
  keeps a 28px pointer target, so the label and the X sit evenly in a 23px chip.

## 0.4.0

### The default theme is now called Sable

The default theme was called Base, which read too close to Base UI, the
library Sable's components are built on. It is now **Sable**. It looks the same.

- **Breaking:** theme id `base` → `sable` (`data-sable-theme="sable"`, `setThemeId("sable")`).
- `@sableui/react/theme/base` and `theme/base.css` → `theme/sable` and
  `theme/sable.css`. `styles.css` still includes it, so most apps import nothing new.
- `baseTheme` → `sableTheme`.
- A stored `base` choice is no longer a known id, so `SableThemeProvider`
  falls back to the default, which is Sable.

### Themes

- **Panel fields read in dark mode.** `panel-field` was the canvas tone, 3% ink
  off the panel, which measured 1.04:1 on a dark panel. It is now mixed from the
  panel at 9% ink (1.15:1 dark, 1.25:1 light), with hover a step further at 12%.
- **Ember's dark-mode primary button has white text.** The fill is now Ember's
  light-mode orange-red. On the old, brighter fill the dark label passed WCAG
  but read muddy (APCA Lc 42); white now clears both (4.8:1, Lc 76). The
  sidebar's active item follows.

### Agent tools

- `sable-lint` no longer reports `hand-derived-surface` on the value of a
  `--theme-*` hook, such as `--theme-panel-field: color-mix(…)`. Tuning a
  derived token is what the hooks are for.
- `sable grade --ignore <glob>` skips the same paths `sable-lint --ignore`
  does, so a data layer of document colours is not counted as contract
  violations. Ignored files are still fingerprinted.

## 0.3.2

### Workspace panels

- **`panel-field` and `panel-field-hover` tokens.** The fill of a compact
  control docked in a panel, and its hover step. They default to the canvas
  tone and the raised panel step, so nothing changes visually. The `xs` field
  rung (Input, SelectTrigger, Combobox, ScrubField) now wears them, and a panel
  control of your own can too, without a lint exception.
- **`<Button variant="field">`.** A button that sits among `xs` fields in a
  panel row, such as a font picker or an add action: the inset field fill and
  the field's corner instead of a pill. Use it with `size="xs"` or `"icon-xs"`.

### Agent tools

- `sable grade` checks props against each component's real type, so props a
  component forwards to Base UI (`Toggle`'s `pressed`, `Combobox`'s `filter`)
  are no longer reported as hallucinated. `registry.json` carries the result as
  `propSurface`.
- `sable grade` reads the icon names your app adds with `composeIconSets` from
  `.sable/icons.json` (`{ "names": [...] }`), or from `--icons <file>`, and stops
  counting them as off-contract.
- `sable setup --agent --root <dir>` writes the skill entries in an ancestor
  directory. In a monorepo, run it in the workspace package that depends on
  Sable with `--root` at the repository root. The entries resolve Sable through
  that package.

## 0.3.1

### Charts

- **Smoother hover.** The tooltip is anchored to the data instead of chasing
  the pointer, and glides between positions; the cursor and the active dots
  glide too. Moving within one data position no longer re-renders the chart.
  Hover feedback has its own quick timing — dimming the other bars no longer
  waits out the arrival stagger.
- Active dots on stacked areas draw above every series, so a later fill no
  longer covers the dot below it.

### Presets

- Presets may carry the chart palette (`chart-1` … `chart-8`). Optional — a
  preset without them inherits Base's validated set. On sableui.com,
  Customize now generates a chart palette from the brand and the Palette
  setting, held to the same colour-blind and normal-vision separation checks.

### iOS

- Layers portalled out of an iOS prototype (a toast stack, a menu) read the
  prototype's safe-area geometry, so a toast placed under the status bar shows
  there instead of below the screen.

## 0.3.0

Blocks, charts, and the components they needed.

### Breaking

- **`DotsMenu` is now `OverflowMenu`** (`overflowMenuMeta`, same props). The
  name says what it is for — the "more actions" menu — rather than how its
  trigger is drawn.

### New

- **Blocks** — section-sized compositions on a new `@sableui/react/blocks`
  subpath and in `registry.json → blocks`: 40 of them across Auth, Settings &
  team, Commerce, Dashboard, Marketing, Social & messaging, Media & files,
  Navigation and System (sign-in, pricing table, team members, invoice
  history, FAQ, 404, chart cards…). Copy one and edit its content constants;
  props are only `className`, `framed` and the primary action's callbacks.
  `sable block --list`, `--family`, `--skeleton` and `--code` retrieve them,
  and the docs have a Blocks page with live previews and copyable code.
- **Charts** — `AreaChart`, `BarChart`, `LineChart`, `PieChart`,
  `RadarChart`, `RadialChart` and `Sparkline`, in SVG with no dependency, for
  dashboards, landing pages and decks. Stacked and 100% stacked, grouped,
  horizontal and diverging bars, smooth/linear/step curves, gradients, dots and
  labels, donuts with a centre value, gauges, legends with icons, and tooltips
  with dot/line/dashed indicators, formatters and totals. Lines draw on, bars
  rise and slices sweep in as a chart scrolls into view, and new data eases
  from the old shape — all on the motion tokens. Every chart carries its data
  as a table for assistive tech and steps through it from the keyboard.
- **Chart palette** — `--chart-1` … `--chart-8`, eight series colours
  validated for colour-blind separation, a normal-vision floor, a lightness
  band and a chroma floor, in light and dark. Every theme inherits them; a
  theme may override the set. `chartColor(i)` hands the same colours to a
  charting library.
- **`DateTile`** — a calendar-page date (month band over the day), with
  lining figures so a display face never drops the day below centre.
- **`SegmentedBar`** — one bar split into the parts of a whole, read aloud as a
  single labelled image.
- `CardTitle` takes `render`, so a card's name can be a heading
  (`render={<h2 />}`).
- `Entity` takes `selected` for the current row of a selectable list.
- Icons: `stop`, `key`, `wallet`, `thumbs-up`, `thumbs-down`.
- `sable-lint` lints a single file as well as a folder.

### Components

- **Sidebar:** components placed in the rail ink with the rail's own tokens, so
  a dark rail on a light page keeps its account row legible.
- **Entity:** hover and selected fills step off whatever surface the row sits
  on.
- **ChatComposer:** the stop control is a filled square, not an ✕.
- **CommandMenu:** a long detail no longer squeezes the label.

### Fixes

- The registry's derived imports for patterns and blocks include hooks called
  with a type argument (`useRef<…>(`) — `ListDetailPage`'s copied source was
  missing its `useRef` import.

## 0.2.0

A design and polish pass across the library, its page patterns, and the site.

### Breaking

- **`Description` is removed.** Label/value lists are now typography on the
  native element: `<dl className="sable-list-dl">` with `<dt>`/`<dd>` children,
  and `sable-list-dl-2` for two pairs a row inside an `@container`. Colour a
  status value with a `text-*` utility on its `<dd>`. `DescriptionItem`,
  `DescriptionTerm`, `DescriptionDetail`, `descriptionVariants` and
  `descriptionMeta` go with it.

### New

- List utilities for semantic HTML: `sable-list` (bullets),
  `sable-list-numbered`, `sable-list-dl` and `sable-list-dl-2`, documented under
  Typography → Lists.
- `sable-frame-tool`: a frame for edge-to-edge tool chrome that keeps the
  theme's radius and passes concentric geometry to what's inside. PanelSection
  rows grow their inset with the corner and compact fields curve parallel to
  it; unframed, panels keep their 8px inset.
- `KbdGroup` for keyboard combinations.

### Components

- **Bubble:** the tail is a drawn ear on every corner style, flat through fully
  pilled, with a softened tip and a filleted inner corner; square themes keep it
  sharp. Bubbles reserve the tail's space so grouped runs line up.
- **Checkbox / CheckboxCard:** the check and dash read at a consistent ~1.6px
  weight on the filled box.
- **EmptyState:** the glyph stands on its own, with no disc, and can be an image
  or illustration.
- **Skeleton:** one eased sheen passes through every skeleton on screen as a
  single wave, a highlight in light and dark, and rests off-screen under reduced
  motion.
- **Stepper:** indicators no longer rise above sticky headers or navigation bars.
- **BottomNav / Button:** badge dots sit on the icon's corner.
- **Toast:** enters from the edge it is anchored to, and portals to `<body>` so a
  transformed ancestor can't trap it.
- Refinements to Card (concentric inner radius, footer seams), Table and
  DataTable, Avatar, Badge, Pill, Kbd, Combobox, Select, NumberField, SideNav,
  ThemeSelector, ChatComposer and more.

### Presets

- Verdant and Meridian lift cards and popovers above the page in light mode, so
  fields read as boxes to type in. A theme test now holds every preset to it.

### iOS

- `IosSheet` follows iOS 26: Liquid Glass at the medium detent, floating and
  concentric with the screen; opaque at the large detent; a glass close button
  and a centred title.

### Page patterns

- All eight rebuilt as fuller examples. Dashboard, Settings, Auth, List–detail
  and Feed now tell one product story; Landing shows the library working;
  Brand landing and Chat are polished.

## 0.1.1

- Published with npm trusted publishing: releases come from `sableui/sable`'s
  release workflow with provenance and no stored token. No library changes.

## 0.1.0 — first public release

Sable is on npm as `@sableui/react`: `pnpm add @sableui/react`. No registry setup
or token is needed. Follow the [installation guide](/getting-started) to wire
React, Tailwind CSS 4 and the stylesheet.

### Components and layout

- About 100 components on Base UI behavior: forms, selection, menus, dialogs and
  sheets, data display, tables, navigation, feedback, messaging, media and
  workspace tools. Every example on the site is built from Sable's own components.
- 13 layout primitives and 8 page patterns (auth, dashboard, feed, settings,
  list–detail, landing, brand landing, chat).
- Semantic tokens for color, type, spacing, shape, surfaces and motion; spacing
  follows the density control, and motion honors reduced-motion settings.
- `styles.css` paints the page ground on `<html>`, so dark mode is readable from
  the first render.

### Six presets

- **Base:** neutral surfaces, soft corners, and Figtree typography.
- **Meridian:** cream and ink, square panels and buttons, and flat surfaces.
- **Prism:** compact spacing, IBM Plex typography, crisp corners, and blue actions.
- **Verdant:** forest tones, warm paper, and serif headings.
- **Ember:** warm surfaces, light headings, and orange-red actions.
- **Poppy:** bold headings, cream and plum, rounded panels, and offset shadows.

Every preset supports light and dark modes. Try them on the homepage or tune them
in the canvas, then download a portable preset or copy its CSS.

### Build with your agent

- One package-owned skill for Codex, Claude Code, Cursor and compatible agents:
  build an idea, develop a preset from inspiration, audit existing work, and
  polish the result. Run `pnpm exec sable setup --agent` to install it.
- The `sable` CLI serves the catalog in pieces (components, patterns, tokens,
  utilities, guides), checks a project's wiring with `sable doctor`, and lints
  with `sable lint`, which catches restyled components, hand-built lookalikes,
  raw colors and fixed spacing.
- Presets are portable files the package validates and turns into scoped CSS.

### iOS prototypes

- Optional `@sableui/react/ios` for clickable iPhone prototypes: screens are Sable
  components in your preset, inside iOS chrome (status bar, navigation bar, tab
  bar, sheets) drawn by Konsta UI, an optional peer installed only for iOS.
- `sable target ios` gives each component's decision; `sable-lint` flags direct
  Konsta imports. `@sableui/react/ios/preview` frames a prototype at iPhone size.
