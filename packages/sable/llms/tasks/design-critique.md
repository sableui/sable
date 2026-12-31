# Task: critique a rendered design

The judged review of how a screen looks and reads: whether it has a point of
view, whether something leads, whether it is this product's. It runs on the
rendered screens after `sable check` and `sable inspect`, for every `build` and
`polish`, and it is the first step of an `audit` or of any polish that starts
from "it looks generic".

`sable check` reads source. `sable inspect` measures craft that holds in any
style (line length, alignment, contrast) and makes a few composition
observations. Neither can tell a considered screen from a tidy, forgettable
one: a passing check is a statement about the contract (tokens, components, wiring).
That call is this pass.

Craft rules are checked in `sable docs craft-review`. This guide is about
judgment, so it is written as questions. Devices such as an eyebrow, a second
typeface, a gradient or a card grid are not faults here; each is judged by
whether it serves this screen.

## Who judges

The builder sees what was intended. When you can start a second agent, give it only the
capture files, the direction's seven lines, the brief's "References" and "What it must
not look like", the list of decisions already made, this guide, `sable docs
deciding-the-details` and `sable docs craft-review`: not your reasoning, not the code.
Ask for the verdict and the findings below. Without a second agent, do the pass yourself
after looking at something else first, and say so when you deliver.

### What the review has to see

Stills of the resting screen at one size hide a layout that comes apart on a large
monitor, a drag that selects the title, and a flicker on load. So the set has:

- **A large window and a phone:** 1920 (2560 when the page is fluid or fits a scene to the
  window) and 390, beside the default. A desktop app uses its largest and smallest.
- **Interactive states:** hover, focus, an open menu and dialog, something selected, and
  loading, empty and error.
- **Motion, where there is any:** a recording or frame sequence of each main change, the
  cold load and a drag, viewed at normal speed ([reviewing-motion.md](./reviewing-motion.md)).

`sable inspect --widths` and `sable capture` take the stills. A reviewer given less says
what was not seen, and gives no verdict on it.

Look at each screen three ways: at full size; small, as a thumbnail or a
full-page strip; and in greyscale (`sable inspect --captures` saves these).
Most of what follows is visible in the thumbnail.

### Check the meaning and alignment of actions

Before operating the controls, predict what each icon does. Within a surface,
the same icon-only control should have the same effect on each item. Can you
tell which action closes, which changes a value, and which deletes data?
Flag a dismissal symbol used for deletion, even when the accessible name is
correct. Follow the text edges and action centers from the header to the last
row. Check that intentionally shared columns align within one CSS pixel.

Repeat this check in each populated, editing and expanded state the flow has.
List any missing view and withhold a verdict on it. The rendered checks are
`icon-meaning`, `destructive-affordance` and `control-column`.

## 1. The verdict, first

Look at the first viewport at phone and desktop widths before reading the
builder's explanation. Record what you can tell from the screen alone.

- On a public page, what is offered, which visible fact supports it, and
  what would you do next? On the next scroll, which new question is answered?
  Keep price conditions and disclosures where the visitor makes the choice.
- In a tool, predict what will change, then check the result. After filtering
  a list, do the count, total and selected item still describe the visible
  records? After cancelling an edit, are the original values, focus and scroll
  position restored? Request the missing state if a still cannot show the result.

Before any detail, answer in one line each:

- **What is this screen for, and what leads?** Name the element your eye
  lands on first. Is it the one the direction says this screen is for?
- **Whose is it?** Cover the logo and the product name. Could it be relabelled
  as a different company's product without anyone noticing? What on it could
  not belong to another product?
- **Would it be chosen?** Beside the two or three products the direction
  names, does it hold up, or does it look like the starter version of them?
  Is it anything the brief said it must not be?

If the honest answer is "nothing leads", "anyone's" or "the starter version",
the problem is the direction or its absence, and fixing details will not
change the verdict. **Go back to `sable docs setting-a-direction`**, strengthen
or rewrite the commitments that did not show up on screen (most often: what
leads, the device, the material), and recompose the signature surfaces. Say
that you did. This is the step that separates a critique from a defect list.

## 2. The delete round

Remove before you add. For each element ask what the screen loses without it.

- Text that restates what is already shown: a subtitle under a page title, a
  sentence describing a chart, a heading that names the obvious, an eyebrow
  above a heading that says the same thing.
- A container around something already grouped by its title and space; a
  divider between things already separated; a card inside a card.
- An icon that identifies nothing: beside every heading, in a tinted square
  over a metric.
- A badge on every row; a second filled button; a third action.
- A section that repeats another, or the content repeating the navigation.
- Typed symbols standing in for design: arrows as icons, runs of middle dots
  stringing facts together where columns or ink would separate them.

Delete what fails, then look again. Screens usually improve more here than in
any other step.

## 3. Hierarchy

- Squint or blur the capture. Do you see one lead, a second level and a
  background, or a field of equal boxes?
- Read only the dark text. Is it the things that matter (names, the figure,
  the action), or is everything dark?
- Is rank carried by ink and space before size and weight? Count the font
  sizes; could two neighbours merge?
- Does it survive greyscale?
- Is each heading closer to its own content than to the block above it?

## 4. Composition and rhythm

- Do the borders that remain mark real objects?
- Is the space uneven on purpose (related things close, unrelated things far)
  or evenly spread?
- Does module size follow importance, or is everything a third of the width?
- On a long page: where are the high points, and do neighbouring sections
  share a silhouette?
- Is row height right for this data, or is it one default applied everywhere?
- Is there a shared left edge, and do numbers line up down the page?

## 5. Character

- Is the device from the direction present, and repeated enough to be
  recognised? Does it survive on the phone and in the error, empty and
  selected states, where it is most often dropped?
- Does the type have a character someone chose: this face, this scale, this
  weight for these reasons?
- Is colour rare enough that the coloured things read as signals, and are
  they the right things?
- Is the visual interest made of real material (the product, the data, marks,
  imagery), or of decoration?
- Is the sample data a coherent, believable world, with the awkward cases in
  it?
- Does the copy sound like someone who knows the subject? Could a headline be
  reused unchanged by a competitor? Read the section endings in a row: one short
  contrast ("Not a feature. A platform.") is a voice, and three are a machine's
  habit.

**Whose product is this?** Cover the names and the content. What is left that
says which product this is, and which kind? Look for the product's own
objects given a form (an account, a card, a deployment with its preview), a
frame that belongs to it, and a place where its colour or material is spent.
If the answer is "a sidebar, a sentence and a flat list with one accent", it
is the house style of whoever built it, and it would fit a different product
unchanged. When you are shown more than one product by the same maker,
compare them directly: matching frame, mark shape, row and small graphic is a
finding against both.

**The unasked decisions.** Run the pass at the end of `sable docs deciding-the-details`:
action order, one-item menus, explaining text, repeated names, labels and figures, fit,
controls over imagery, movement. These are what the person will otherwise correct one by
one. Each has a case where the opposite is right, so ask whether there is a reason
before calling it a fault.

## 6. Finish

The builder has run `sable docs finishing-a-design` before this review. Judge
whether it shows: a senior designer's screen has small decisions that agree
with each other.

- The same kind of gap is the same size everywhere; groups are told apart by
  distances that differ clearly, not by a step.
- Things side by side share a baseline, and columns that are compared share
  their rows. Text sits exactly on a few edges.
- One text size does most of the work, and small text is not bold by habit.
- **Take the type inventory,** above all on a marketing page: list every
  heading, quote and figure with its face and size. Section headings that are
  peers should be one style. Two faces should never meet at one size. A size
  used once needs a reason. Each difference you cannot explain is a finding,
  with the sizes to merge named.
- Compare the weakest view with a named reference at the same width and
  task stage when available. Identify the difference that affects the task,
  measure it when possible, and recheck that view after the change. Preserve
  differences the brief calls for.
- Hover, focus, selected, empty, loading and error states are designed, not
  left at whatever came out.
- Both colour modes hold the same hierarchy.
- The phone layout keeps the lead as the lead and still carries the product's
  device; nothing is truncated to nothing. Judge the phone captures as a
  design of their own, with the same care as the desktop ones.
- Motion, where present, explains a change; nothing moves by habit.

## Writing the findings

One finding per line, most consequential first, each with the capture it comes
from:

- **What is seen**, as a visible consequence: "Home: the balance (28px) is the
  same size as the page title above it, so the title leads."
- **Why it matters** for this screen's job.
- **The change**, with the exact value and place: "`text-heading-2` →
  bar-size page name; balance `text-num-xl` → `text-num-2xl`; drop the card
  around the chart."

Avoid scores and adjectives ("feels premium", "7/10"). Mark every finding
**blocking** (a person would notice, or it breaks the direction) or
**optional**. End with one of three verdicts: **holds up** (beside its
references, with nothing blocking left), **needs another pass** (the direction
is right, the execution is not there), or **back to direction** (it is tidy and
anyone's).

Then act: fix the findings, recapture, and give the new captures to a fresh
reviewer who has not seen the earlier round. Repeat until the verdict is
"holds up" or the chosen number of rounds runs out. Report what was judged,
by whom, each round's verdict, what changed and what was left.

**"Holds up, if these are fixed" is not a pass while any of them is blocking,**
because fixes nobody else has looked at bring faults of their own. Fix them, then run a
**fix check**: a fresh reviewer gets
the blocking findings and new captures of only the screens the fixes touched,
and answers two questions. Is each one fixed? Did the fix break anything beside
it? A clean fix check turns that verdict into "holds up". It takes a few minutes,
does not count as a round, and is owed at every depth, the last round included,
whatever that round's verdict was. Nothing is delivered with blocking fixes nobody
has reviewed. If a second fix check still finds something blocking, stop and
ask, or with nobody to ask deliver it as not passed and name what is open.

### Live data and failure get their own look

On a screen that shows live readings (a console, a dashboard, a player, a
balance), a reviewer also sees the state where the source has gone away. The
normal state often holds up while the serious findings are here.

- **Does stale data look live?** When the connection drops, old values lose
  their colour or carry the time of the last reading. A green figure that is
  ten minutes old is a false statement.
- **Do controls move when the data changes?** A button that appears and
  pushes a panel down by 20px moves the thing the person was about to click.
  Compare two states at the same scroll position.
- **Do stopped, crashed and never-started look different?**
- **Can an action still be pressed when it cannot work?**

### How many rounds

The rounds happen before the user sees a first version; they are part of
making it, not something the user has to ask for. How many is the user's
choice, asked once at the start with a recommendation, written in the brief
(section 12: `Standard, 3 rounds`) and reused for later work in the project
until they change it. A standing preference ("always thorough") goes into the
project's instructions.

| Depth | Rounds | What it is for | What it adds |
| --- | --- | --- | --- |
| **Quick** | 1 | A draft to react to, an internal tool, exploring a direction | About 5 to 10 minutes |
| **Standard** | up to 3 | Most product screens. The default when nobody chose | About 25 to 30 minutes |
| **Thorough** | up to 7 | A marketing page, a launch, a signature surface, anything to be shown as finished | About 40 to 60 minutes |

Say these as estimates: a reviewer takes about two minutes, and the rest is fixing and
recapturing. Recommend by what the work is, and say why in a sentence. If the user asks
whether more is worth it: in test builds one round was rarely enough, three reached
"holds up" in many and not all, and more polish after that helped some and not others.

What changes with depth:

- **Quick** stops after one round, its fixes and their fix check, and says
  plainly that it is a draft: which findings were fixed, which were left.
- **Standard** stops at the first "holds up" with nothing blocking.
- **After every round of fixes, recheck what leads,** at any depth. A fix can shrink the
  screen's lead: look at each changed screen's first glance before the next reviewer
  does.
- **Thorough** does not stop at the first "holds up". It needs two fresh
  reviewers in a row to say so about the same state, the second judging it
  beside the named references. Fixes made after a pass reset the count:
  the last round is a review and not a fix. A reviewer always finds more to
  polish, so stop when two in a row return only optional findings, list those
  in the delivery and leave them. After round three, each round takes a new
  main subject in turn: the phone and the widths between, dark mode, states.
- At any depth, stop early and ask when two rounds in a row return the same
  finding (the fix is not working), or when a round's findings would change
  the direction. More rounds do not repair a wrong direction.
- With no one to ask, use standard and say so in the delivery, with one
  line on what a thorough pass would add.

Four things keep the rounds from going in circles:

- **Give each new reviewer the decisions already made.** A short list ("the
  list defaults to Production; the card stays small") with one line of reason
  each. A fresh reviewer who does not know them asks for the opposite, and
  the build swings back and forth. They may still challenge a decision; they
  have to say why the reason fails.
- **When two rounds disagree,** see "When a reviewer reverses an earlier one" below.
- **A build no reviewer passed is reported as that,** never as finished.
- **Check the captures before sending them.** Keep them in the project (a
  folder per round), never in a shared temporary folder another task may
  clear. Look at each one: a chart that had not painted, a fixed bar caught
  mid-page in a full-page capture, or a sidebar that ends at the first screen
  become findings about faults the product does not have. `sable capture`
  takes the whole set, open dialogs and later steps included, from a list in
  `design/captures.json`. It handles those three cases, retakes one screen with
  `--only`, and names any picture it is unsure of (`sable capture --help`).

### When a reviewer reverses an earlier one

A later review is not worth more for being later. Before undoing anything, settle it in
this order:

1. **The person's own words, their brief and their pick.** A reviewer cannot overturn
   these. A strong objection goes to the person as a question, with both versions shown.
2. **The direction.** Take the reading that serves what leads and the device.
3. **Evidence.** A measured fault, or a task someone could not finish, beats a preference.
4. **Still open:** it is a product question. Ask, or with nobody to ask keep the first
   choice and say so.

Then write one line under "Decisions and reviews" in the brief: the date, what was
decided, who decided, why, and what it replaced. "Round 3: list back to one line a row.
Round 1 had asked for two. Direction: thirty rows on a laptop." The next reviewer is
given that list, and can reopen a line only by showing that its reason no longer holds.

## When the user has given direction

A reference, a brand or an instruction that departs from what this guide
would suggest is not a finding. Judge the screen against their direction, and
raise at most a few places where it could go further on their terms.
