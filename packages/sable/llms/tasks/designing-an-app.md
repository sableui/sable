# Task: design an app's screens

For product UI: the home screen, lists and tables, a record, a focused flow,
settings. It assumes a direction is written
([setting-a-direction.md](./setting-a-direction.md)); this is how it becomes
screens. Read the core before the first screen, and each section when you build
that kind of screen.

## The core

Seven judgments decide most of it. The numbers were measured on Linear, Vercel,
Figma, Mercury, Stripe, Attio, Notion and Revolut. They are ranges to start from;
the direction or the user wins.

1. **Something leads.** Finish "the person opens this screen to...". The answer
   is the most prominent thing there, by size, position, ink or the space around
   it. Three things of equal weight are no answer. A page title only says where
   the person is, which they know.
2. **Rank with ink before size.** The thing's name is `text-foreground`, and what
   is said about it is `text-muted-foreground` at the same size, so the eye runs
   down a clean column of names. Weight comes second and size last; a working
   screen rarely needs more than four sizes.
3. **Surface for the things, lines for the series.** Lists, tables, metadata and
   sections of a record sit flat, grouped by a title, space and at most a
   hairline. The objects the product is about get a form that could not belong
   to another product. Name those objects before laying out.
4. **Decide what colour is for.** Quiet neutrals where colour marks state and the
   one action, a brand colour carried in one loud place, or a real palette for
   colourful content. No colour means two things. One filled button per view.
5. **Density follows the data.** Per table: 28 to 32px for machine data and
   navigation, 36 to 44 for a one-line record, 48 to 56 with a logo or avatar, 64
   to 72 for two true lines. One height everywhere is cramped here, empty there.
6. **Real marks and real data carry the interest.** Faces, thumbnails, status
   glyphs, charts of real shape. A logo is the record's own file or `Avatar`
   initials coloured by name, never one you drew
   ([using-media.md](./using-media.md)). Write sample data like a real customer:
   uneven amounts, long and short names, one failure, a zero, a missing value.
7. **It is a product, not a concept, and still calm.** Search, filters that match
   the data, the secondary places, settings and the dull states are real. Weight
   goes to what needs a decision, depth goes into destinations before the landing
   screen, and each fact is said once, names included.

Build from the brief's "Screens" table, not from memory of the home screen: it
says what the idea does on every screen and on a phone. Choose the frame (rail,
labelled sidebar, top tabs, switchers) for this product, not from habit.

## When to read the rest

- **The seven judgments, with the evidence**: when a judgment is in doubt, when
  screens come out as flat lists, or when an overview gets loud.
- **Home and overview**: building the home screen or a dashboard.
- **Lists and tables**: any list, table, log or gallery.
- **A record**: a detail page, or anywhere someone approves or declines.
- **A work queue**: tasks, follow-ups, reviews, an inbox of things owed.
- **A focused flow**: anything done in ordered steps: pay, import, create, sign up.
- **Chrome and the small things**: the shell, navigation, empty states, copy.
- **Before calling a screen done**: each screen, once it renders.

## The seven judgments, with the evidence

**Surface for the things.** A card says "this is a thing"; a rule says "this is
one of many". Imagine a border gone: if the grouping is still clear, remove it.
The product's objects are the other half: an account with its masked number, a
payment card with its network and last four, a deployment with a preview of the
site it produced, a document with its page. A screen where everything is a row
takes its whole identity from its nouns: swap "merchant" for "company" and a bank
has become a CRM. Test builds that followed only the first half all came out as
the same flat list.

**What colour is for.** Mercury's home is 0.3% saturated pixels and Revolut's is
about half the screen; Vercel keeps colour for state and Supabase makes one green
its brand, its action and its data. None of them lets one colour mean two
unrelated things, or tints everything a little. The quiet posture is a choice,
not the default: taken every time, it is why two different products look like one.

**Real marks and data.** Decorative icons in tinted squares are not marks. When
the product is about things people look at, pictures lead. Sample data is most of
what a first build shows; tidy round numbers hide layout faults and read as
generated.

**A product, not a concept.** A bank has bill pay, statements and team access; a
host has domains, logs and usage ([scoping-a-product.md](./scoping-a-product.md)
is how to find what is missing). Give the ordinary parts the same care: a table,
a control row and a phone tab bar left at their defaults are where four different
products end up looking alike.

**Depth without losing the calm.** One deploy dashboard had fourteen real screens
and an overview where eight vivid site previews and an activity rail outshouted
the one failed build. Four checks keep both:

- **Weight goes to what needs a decision.** Healthy is the usual state, so a
  large or saturated mark for "live" drowns the exception. Squint at the
  screen: the first thing seen should be the thing the person would act on.
- **Depth goes into destinations before it goes onto the landing screen.**
  Logs, domains and settings pages add product without adding noise. For
  each region of an overview, ask what decision it adds that its neighbour
  does not.
- **Each fact is said once.** The same number in a chart, a sentence and a label
  makes the person check whether they agree. Pick the form that answers fastest
  and let the others go, or have them add something. On an overview, count the
  facts on one card and the rows of controls above the content; start from two
  to four facts and one row. A CRM pipeline with seven facts on every card under
  two rows of controls was judged too far. The rest belongs on the record.
- **A signature earns its size by the question it answers.** A bar that
  compresses stage, duration and outcome works at row scale; drawn large to say
  "nothing is wrong" it is decoration. Around content that is already colourful
  (customers' images, covers), the interface gets quieter.

## Home and overview

The pull is toward a page title, a row of four equal metric cards with trend
badges, then a grid of more cards. That layout gives four answers equal weight
and so gives none. None of the reference products open that way.

What they do instead:

- **Lead with the figure, the object or the sentence the screen is about, and
  its evidence.** The balance and its chart. Today's volume and its curve. The
  project with a preview of what is live. Set a figure in `text-num-2xl` (or
  `-xl` beside other content), with its label in muted ink above and its
  change beside it on the same baseline. The page title shrinks or moves into
  the bar. A sentence ("3 deployments need attention") is the right lead on a
  screen that exists to explain a problem; as the opening of every screen it
  turns a product into a report about failure, when most days nothing has
  failed. Design the healthy state first.
- **Put the frequent verbs beside the thing they change.** Mercury puts five
  move-money actions beside the balance, Revolut four. Visit, Redeploy and
  Rollback sit on the deployment. Fewer is right for a view-only role, or when
  one action dominates.
- **Fuse supporting metrics to what they describe.** If several numbers
  matter, put them in one strip with dividers, attached to the chart they
  summarise (each can select a series), not in separate boxes. No icon per
  metric.
- **Then the thing they came to act on:** the recent activity, the open work,
  the list. Flat, to the content edge.
- **Vary module weight with importance.** The main module takes about two
  thirds of the width. Equal thirds say nothing matters more.
- **Do not repeat the navigation in the content.** A grid of project cards
  beside a sidebar listing the same projects is one list shown twice; give the
  content what the sidebar cannot: state, activity, the last thing that
  happened.

```tsx
<Region max="wide">
  <Stack gap={8}>
    <Stack gap={2}>
      <span className="text-body-sm text-muted-foreground">Total balance</span>
      <Row gap={3} align="baseline">
        <span className="text-num-2xl">$2,431,521.59</span>
        <span className="text-num-sm text-success">+$65,704 since Nov 23</span>
      </Row>
    </Stack>
    <AreaChart … />                       {/* one series, few axis labels */}
    <section>                             {/* flat: a title, then rows */}
      <h2 className="text-title-lg">Recent activity</h2>
      <DataTable … />
    </section>
  </Stack>
</Region>
```

## Lists and tables

- **An object gets its large form once:** on its own page, or in a list of one
  or two. In a collection it is a thumbnail in a row with its figures beside it,
  so the objects can be compared. A bank's cards page showed six near-identical
  cards at full size and ran seven phone screens tall. A gallery is the exception,
  when the pictures themselves are what people choose between.
- **The page name can be small.** On a list the name of the page sits in the
  bar or breadcrumb at UI size; the list is the content. `PageHeader`'s title
  is for pages that are documents: settings, reports, a record.
- **Identity left, facts right.** Each row starts with a mark and the name in
  primary ink; metadata follows in muted ink; numbers and dates sit
  right-aligned in fixed columns so they compare down the page.
- **Status is a dot or glyph and a plain word,** in a shape that differs by
  state where there are more than two (`StatusDot`, or an app-owned glyph
  family, which makes a good device). Keep `Badge` for the exceptional row:
  "Current", "Overdue". A pill in every row marks nothing.
- **Numbers people read** take a `text-num-*` tier: the text face with tabular
  figures. Mono tiers are for machine identifiers: a commit hash, an ID, a log
  line.
- **Money is typography.** Right-aligned, sign always shown, the currency or
  the cents allowed to shrink. Colour only the direction that matters (money
  in, a failure); ordinary outflow stays in ink.
- **A table has a phone layout.** Set `stack` on `DataTable`: below 28rem of its
  own width each row becomes a list item, and a Sort control replaces the
  header. Place the columns with `stackAs` (`primary`, `secondary`, `trailing`,
  `meta`, `action`, `hidden`) instead of building a second list. A stacked row
  holds one identifying mark, at most two lines of text and one trailing value:
  a face, a name over a company, when they last spoke. A second logo or a third
  line takes the row from about 65px to over 100, and a phone then shows half as
  many. Hide the rest; the detail page has it.
- **A stream of requests** read in order is a `LogViewer`, with the status code
  as each line's `tag`, under a `FilterBar` when it has more than a search. When
  people open, sort or compare single requests, it is a `DataTable`.
- **Dividers are optional.** At 44px and above, row height separates rows on
  its own. Use hairlines at full token strength where the data is dense, and
  nothing where it is not.
- **The row above the list is `FilterBar`:** saved views, search, filters that
  show their chosen value, a result count and the list's actions. Name the views
  after the questions people bring to this list ("Your turn", "Gone quiet"); that
  is what makes the row this product's own.
- **Actions appear where they are needed:** row actions on hover and focus
  (with a menu for touch), bulk actions when a selection exists. One filled
  button for the page's main act, if it has one.
- **Charts:** one series in one colour, a quiet fill, two to five axis
  labels; a comparison is grey or dashed.

## A record

Identity, then story, then facts.

- **Identity:** the mark, the name as the title, the status beside it, and
  the one action. A line of key facts in muted ink under the name.
- **Story in the wide column:** what happened and what is open (activity,
  related records, the content itself), newest first, flat on the page.
  `Timeline` for activity.
- **Facts in a rail** of about 280 to 400px: label in muted ink, value in
  primary ink, no boxes. This is `FactList`: `mono` for identifiers, and
  `copyable` on the few that people paste elsewhere (a commit, an address, a
  DNS value), which puts the copy button right after the value. `PropertyRow`
  is for controls in an inspector, not for reading. A value the reader can set
  shows the action instead ("Set owner", "Add label"); one they cannot reads
  "Not set".
- **A machine's record has a log:** a build, a deploy, a job. Use `LogViewer`,
  and give each line its `level` so a failed one opens at the error instead of
  at line 1. Pass `follow` only while the work is running. The page still says
  what went wrong, and the fix, in a sentence above it: the log is the
  evidence.
- A record reached from a dense tool is a reading view: wrap it in
  `<Density value="comfortable">`, and keep its controls at the size the rest
  of the tool uses so it does not look like another product.

### Where a decision goes

When a record asks for a yes or a no (approve a payment, accept a quote, merge
a change), its buttons must never cover what the answer is based on. A test
bank pinned Approve over the chart of what the payment would do to the balance,
so the one thing worth checking was the thing it hid.

- **On a desktop, beside the evidence:** in the record's header when the facts
  fit on one screen, or at the top of the side column when they do not, with
  the warning that bears on it just above. There is room, so nothing needs pinning.
- **On a phone, in a pinned `ActionBar`** above the tab bar. There the evidence
  is taller than the screen and the person has to read it first, so the bar
  holds only the buttons and at most one line.
- `ActionBar` does both: `staticFrom="lg"` pins it below that width and leaves
  it where you placed it above. Put it in the column that holds the evidence
  (`flex flex-col lg:grid`), or it has nothing to travel along.

## A work queue

The screen someone opens to see what they owe: follow-ups, reviews, chores. A
column of checkboxes and titles is a note to self. `TaskList` has the parts;
these decide whether it is useful:

- **Each item carries its context.** "Try again after three" is only a task once
  it says who. Show the record it belongs to, linked, with its small mark, and
  the time if it has one.
- **Overdue comes first and says how late:** "5 days late", in words as well as
  ink. Then Today, This week, Later. Those headings are signposts, so keep them
  small and muted; the tasks are what is read.
- **Everything ordinary happens in the row.** Tick it, move it to tomorrow, open
  the record. A task that has to be opened to be rescheduled gets left to go
  stale. Finishing one offers an undo.
- **Adding is one field, in place,** and it stays ready for the next one.
- **Use the room on a quiet day.** With four tasks on a wide screen, put beside
  the list what helps the person do them: the selected task's record with its last
  conversation, or what is coming up on the calendar. When nothing is due, say so
  and show the next date something is.

## A focused flow

Sending money, creating a project, importing a file, signing up: tasks done
in a few ordered steps, where a mistake costs something. Start from the
`FlowPage` pattern (`sable pattern FlowPage`) and change its content; do not
assemble the frame by hand.

**Count the decisions first.** The frame earns its place when there are several
ordered steps, or one step whose mistake costs something. An import that takes one
file and needs no answers is one action: accept the file where the person already is
(the button and the whole window as the drop target), show it being read in place, and
open the frame only if something needs deciding. A page of its own for one drop zone
gives a small act a ceremony.

- **Leave the shell, and build a frame for the task.** A pinned bar with the
  way out, the task's name and the position (`Stepper` on desktop, "Step 2 of
  3" on a phone). Navigation beside a payment form invites wandering. One
  consequential step needs no position, and still needs the bar and the foot.
- **One question a step, in a column of about 480 to 580px.** The heading is
  the question ("Which file?"), not the step's name a second time.
- **The rest of the screen has a job.** A lone narrow column on a 1440px
  screen reads as unfinished, and every test build that shipped one was
  marked down for it. Beside the step, show what has been decided so far and
  what it will cause: the file and its rows, the recipient and the arrival
  date, the repository and the address it will get. Values, not instructions.
  It stacks under the step on a phone.
- **Back and the way forward sit in a pinned foot** (`ActionBar`), Back quiet at the start
  edge, one filled button at the end. The way forward is never below the
  fold. The last step's button says what it does, with the number: "Import
  48 companies", "Send $6,200.00".
- **Choices that are objects look like objects.** A list of repositories,
  recipients or plans is rows with a mark, a name and one fact, or
  `RadioCard`s, not bare lines of text.
- **State consequences beside the control:** the balance inside the account
  select, the arrival date under the amount, the fee before the confirm.
- **Let the object of the flow lead.** In a payment that is the amount: set
  it large with `NumberField variant="display"`, not as an ordinary field
  among fields.
- **Review before the irreversible step, and a receipt after it** that states
  what happened in the past tense, counts what was left out and why, and
  offers the next useful action.

## Chrome and the small things

- **A product with many areas has a frame, and the frame is part of its
  identity.** Vercel's wide labelled sidebar with switchers, Supabase's icon
  rail with a panel per tool, a bank's short list of accounts with their
  balances: it says what the product is before any content loads. A breadcrumb
  and a search box are enough only for two or three areas. Choose the frame's
  form for this product (rail, labelled sidebar, top tabs, switchers) and do not
  reuse the last build's.
  For navigation across the top on desktop (a bank, a payments tool), pass
  `TopBar` to AppShell's `header` slot and pair it with `BottomNav` on a phone.
  `AppHeader` is the mobile bar and disappears at `lg`.
- **Chrome is quieter than content.** Sidebar and page differ by a few percent
  of lightness or a single hairline. Navigation labels are regular or medium
  weight in muted ink; the current item takes a neutral fill and primary ink.
- **Navigation can carry live values** (a count, a balance) at caption size.
  It saves a click and makes the shell this product's.
- **Shadow means "above the page".** Resting surfaces take a border or
  nothing; menus, dialogs and toasts take the shadow.
- **Empty states state a fact and offer the matching action,** in place, with
  the section's frame kept: "No customers yet." and "Add customer". No large
  illustration, no "Get started".
- **Write like the product knows its subject.** Buttons are a verb and a noun.
  A description adds a fact or a consequence, or it is deleted. An unknown
  value is a dash.
- **Show shortcuts where they are used,** quietly: in menus, tooltips, beside search.
  A standing row of key hints on the main surface belongs behind a help button.

## Before calling a screen done

Run `sable inspect` and then the critique (`sable docs design-critique`). The
quick version, on the rendered screen:

1. Squint or blur it. Does one region lead, and is it the one this screen is
   for?
2. Read only the dark text. Is it a clean column of the things that matter?
3. Count font sizes, filled buttons and nested borders. Could any go?
4. Cover the logo. Could this be any other product? What is the device?
5. Replace the data with the worst realistic case. Does it hold?
