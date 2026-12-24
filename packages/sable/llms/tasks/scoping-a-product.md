# Task: scoping a product, and proposing what it could do next

A direction decides how a product looks. This decides what it does. In test
builds the screens were well made and the products were thin: one strong idea
on three screens, with no search, no filters that matched the data, and none
of the secondary places a real team would need. Reviewers called them
"excellent concepts more than used software". A person judging a product
notices a missing export before they notice the type scale.

Do this after the first conversation and before the direction
([setting-a-direction.md](./setting-a-direction.md)) is final, because what the
product does changes what leads. It is also the whole of the `explore` mode, for a
product that already exists.

## The core

Propose three short lists in one message. They are different kinds of thing and
are never mixed:

| List | The question it answers | How sure you are |
| --- | --- | --- |
| **The floor** | What must any product of this kind do before it is usable at all? | Certain. In a new build it is stated, not offered as a choice; in `explore` it is a ranked list of gaps and the user picks the order. |
| **Parity** | What do the best products in this category do that people now expect? | Known, with sources: say what you checked and what is from memory. The user picks. |
| **Worth exploring** | What could this product do that you did not find in the others? | A proposal, labelled as one: at most three, each with the friction it removes. The user picks, or declines all. |

Find the floor by following one named person through a week, not by expanding the
request: the objects and their verbs, finding, history, other people, getting data
in and out, the account, the dull states. Then sort it into **built in depth** (the
one or two flows that matter most), **present and real** (honest data and an empty
state, from Sable's defaults with care) and **left out, and said so**. A navigation
item always leads somewhere real.

The edges are what gets forgotten, so answer each in the brief even when the answer
is "not built": **arriving** (from nothing to the first thing of value, which is
normally one of the flows built in depth), **getting stuck**, **coming back**,
**growing** and **leaving**. Anything that pays, sends, deletes or publishes shows
what will happen before, and leaves a receipt or an undo after.

With nobody to answer, build the floor, take the parity items marked Expected and
at most one exploration, and label it.

## When to read the rest

- **1. The floor**: writing the scope of a new product; its table of the five
  forgotten moments has what each one needs.
- **2. Parity**: before naming what competitors do.
- **3. Worth exploring**: before proposing ideas of your own.
- **4. Propose it**: writing the message to the user.
- **5. `explore`**: the `explore` mode, with sections 1 to 3.
- **6. Scope meets design**: when the scope changes what leads, or an exploration
  is picked.
- **The check**: before building.

## 1. The floor: walk the week, not the feature list

A feature list written from the request gives the request back. Instead follow
one named person through a week with the product and write down every moment
they would need something.

- **The objects and their verbs.** List the things the product is about (an
  account, a deployment, a deal). For each: create, find, read, change, undo,
  remove, share, export. A verb with no place in the build is a decision; make
  it on purpose.
- **Finding.** Search across the product, filters that match the data's real
  fields, sorting, saved views when a person returns to the same question.
  Anything with more than a screen of rows needs all three.
- **Time.** What happened, who did it, what was true last week. History,
  activity, and a way back.
- **Other people.** Who else touches this: roles, invitations, approval,
  comments, handing a thing to someone. A business product used by one person
  is rare.
- **Getting in and out.** Import, export, connections to what the person
  already uses, notifications and where they are sent.
- **The account.** Settings, profile, billing, security, help. Dull, and
  every real product has them.
- **The dull states.** First use with nothing in it, a failure with a way
  out, a limit reached, a slow answer, a permission the person lacks.

You do not build all of it. Sort the floor into three:

- **Built in depth:** the one or two flows from "what matters most".
- **Present and real:** a destination with honest data and its empty state,
  made from Sable's defaults with care. It takes little time and is what turns
  a concept into a product.
- **Left out, and said so:** listed in the delivery as not built.

A navigation item always leads somewhere real. A "coming soon" page and a
dead link both tell the person the product is unfinished; leaving the item out
is better than either.

### What is overlooked until it is too late

The week in the middle of a product's life is the part everyone designs. The
moments at its edges decide whether anyone reaches that week, and they are
routinely left for last and then shipped as defaults. Walk these five too.
Each is a question about one named person; answer it in the brief, even when
the answer is "not built, and said so".

| Moment | The question | What gets forgotten |
| --- | --- | --- |
| **Arriving** | From nothing, how does this person reach the first thing of value, and how long does it take? | Sign-up and sign-in with their errors; the first screen with no data; onboarding that does the first task with them, not a tour of the chrome; a sample or an import so the product is not empty; an invitation as seen by the person invited. |
| **Getting stuck** | When it goes wrong, what do they see and what can they do? | Errors that name the cause and the next step; offline and slow; a search with no results; a permission they lack; an expired session mid-task; a way to reach a human; undo for anything destructive. |
| **Coming back** | What brings them back, and what has changed since? | Notifications and the emails the product sends (they are screens too); what is new since last visit; where they left off; a second device. |
| **Growing** | What happens at ten times the data and five times the people? | Limits and what reaching one looks like; upgrade and billing; roles and approval; bulk actions; the long name, the huge list, the second currency and language; an audit of who did what. |
| **Leaving** | Can they take their work and go, and does the product behave well when they do? | Export; cancelling a plan; deleting an account; handing ownership to someone else; what the people left behind see. |

Three of these outrank the rest so often that they are checked by name:

- **Onboarding is the product's first design, not its last.** For a new
  product, the path from arrival to first value is one of the flows built in
  depth, or the brief says why not. It teaches by doing the real task with
  real controls, can be left and resumed, and ends in the product's normal
  screen, not a congratulation.
- **The first-run screen is a different screen.** An empty home is not the
  full home with the data removed. Design what it says, what one action it
  offers, and what it looks like with one item.
- **Money and irreversible actions get their own review.** Anything that
  pays, sends, deletes or publishes: what is shown before, what confirms it,
  how it is undone or why it cannot be, and the receipt afterwards.

In `explore`, a product missing its arrival or its recovery is reported
before any gap in the middle, because fewer people reach the middle.

## 2. Parity: what the category has taught people to expect

Name the two or three leaders in this category (the user's answers to "the
company it keeps" are the first candidates; add the ones they did not name).
For each, list what it does that its users rely on. Then mark every item.

| Mark | Meaning |
| --- | --- |
| **Expected** | Its absence would be noticed in the first session. Move it to the floor and do not list it again under parity. |
| **Strong** | A reason people choose that product. Offer it. |
| **Theirs** | Part of that product's own idea. Taking it makes yours a copy. Leave it. |

Rules that keep this honest:

- **Say what you know and what you looked up.** With web access, check the
  product's own site, docs or changelog and give the source. Without it, say
  the list is from memory and may be out of date. Never state a competitor's
  feature as fact when you are unsure.
- **Take the need, not the screen.** "People want to see what a card was
  spent on without opening it" is a need. The other product's layout for it is
  theirs; yours comes from your direction.
- **Parity is not the goal.** A product with every competitor's feature and
  no idea of its own is the functional version of a template. Offer the few
  that matter for this person; say which you would leave and why.

Examples of what this turns up, to show the level of detail. They are not a
list to copy: check each against the product in front of you, and expect
several to be Expected and so belong on its floor:

- **Business banking.** Bill pay and invoices, approvals with limits by
  role, receipts matched to card spend, accounting sync, statements and tax
  documents, virtual cards per vendor, a balance over time.
- **A deployment platform.** Preview deployments per branch, instant
  rollback, runtime logs with search, environment variables by environment,
  domains, usage against plan, checks tied to the commit.
- **A CRM.** Email and calendar captured onto the record, pipeline views
  with saved filters, tasks and reminders, import with field matching,
  reports, record-level history.

## 3. Worth exploring: two or three ideas, close to the ground

This is the part the user did not ask for and may be glad of: "here is
something the others do not do". Its value depends on restraint. An idea worth
offering passes all of these.

- **It starts from a friction in this product's own task,** that you can
  name in a sentence: a question the person has to work out by hand, two steps
  that are always done together, a consequence they only see after committing,
  a thing they have to remember.
- **It can be explained in one sentence and tried on one screen.** If it
  needs a diagram, it is a different product.
- **It uses what the product already knows.** No new data the person must
  enter to make it work, and no capability the product would not really have.
  In a prototype with invented data, that means what the real product would
  hold, not only what the sample file contains.
- **It is easy to ignore and easy to remove.** It adds to the product; it
  does not rearrange it. An idea that adds a step (a consequence shown before
  a commit) is allowed when you state that cost and keep the old path one
  key away.
- **It is not novelty for its own sake.** "Add an assistant" is not an idea.
  If an idea involves a model, say exactly what it reads and what it writes,
  and what happens when it is wrong.

Ways to find one, each a question to ask of the floor and parity lists:

| Move | The question |
| --- | --- |
| Answer before asked | What does the person always compute or look up next? Show it there. |
| Consequence before commit | What would they want to see before pressing the button? |
| Collapse a pair | Which two actions always follow each other? |
| Borrow from next door | What is ordinary in an adjacent category and absent in this one? (Version history in a spreadsheet; undo-send in payments; a diff for a setting.) |
| Make the implicit explicit | What does the team know that the product does not show? Whose turn, what is blocked, what changed since I last looked. |
| The object remembers | What would this record say about itself over time? |

Offer two or three, no more. For each, three things are required: the
friction, the idea in a sentence, and what would show it is not working.
Where it lives and what it costs fit on one more line. Say which one you
would try first. Do not claim nobody does it: say you did not find it in the
products you checked. "None of these" is a good answer
from the user; do not build an exploration nobody chose.

## 4. Propose it

One message, the three lists, your recommendation marked, then stop for the
answer. Keep it short enough to read in a minute:

```text
Floor: built in depth: send money, home. Present and real: transactions,
cards, statements, team, settings. Not built: accounting sync.

Parity, worth having now (from Mercury and Ramp; checked on their sites):
1. Approvals with a limit by role   recommended
2. Receipts matched to card spend   recommended
3. Bill pay from an uploaded invoice

Worth exploring:
A. Show the balance after this payment and after the week's scheduled
   payments, on the review step.   recommended first
B. A card that explains its own declines: the rule that stopped it and who
   can change it.
```

With no one to answer (an unattended run): build the floor as sorted, take
the parity items marked Expected, take at most one exploration, and label it
as an exploration in the brief and the delivery so the user can remove it.

Record the three lists under "Scope" in `design/brief.md`. They are what `explore` reads the next
time, and what stops the same ideas being proposed twice.

## 5. `explore`: the same, for a product that exists

`explore <product or area>` proposes; it does not build.

1. Read the app: its routes, its objects, what each screen lets a person do.
   Use it by hand where you can, and say so when you could only read the
   source. Write the map of what exists.
2. Run sections 1 to 3 against that map. The floor becomes a list of gaps.
   Every gap cites the screen, record or sample row where a person would hit
   it; a gap you cannot place is a checklist item, not a finding, and is
   dropped. Keep the six that matter most, ranked by how soon a person hits
   them and how badly, and say how many you left off.
3. Defects you find on the way (a control that writes the wrong thing, a
   broken state) are not ideas. List them first under their own heading and
   offer them as a `fix`.
4. Propose, gaps before parity before explorations, because a missing basic
   outranks a new idea:

   ```text
   Found while reading (fix): the "Add to Production" form also replaces
   the Preview value.

   Gaps, in order
   1. No runtime logs: freight-quotes shows 0.4% errors and nowhere to
      read them.   recommended
   2. Deployments stop at 30 with no search; the team already has 37.

   What the category offers (checked in Vercel's and Netlify's docs)
   1. Hold production after a rollback.   recommended

   Worth exploring
   A. On a preview, list variables Preview has and Production lacks.
      Not working if people ignore it.   I'd try this first
   ```
5. Write the lists and the user's picks under "Scope" in `design/brief.md`,
   creating it when there is none. That is the only file `explore` writes; it
   stops the same proposal being made twice.
6. Stop. What the user picks becomes a `build` of that feature inside the
   existing direction, or a `polish` when it reworks a screen. An idea that
   would change what the product is for goes back to the user as a question,
   not into the build.

## 6. Scope meets design

- **What the product does decides what leads.** Settle the floor before the
  direction's first line; an approvals queue changes a banking home.
- **Depth is not more on each screen.** A dense screen and a deep product are
  different things. Depth lives in the frame (places to go), in the controls
  that match the data (search, filter, sort, bulk), and in the states.
- **The ordinary parts get the direction too.** The settings page, the plain
  table and the phone tab bar are where products come out alike. They need
  not carry the device; they do need the direction's type, density, shape and
  colour job ([designing-an-app.md](./designing-an-app.md), judgment 7 of its core).
- **An exploration is designed as part of the product,** in its type and
  components, with no "new" or "beta" decoration unless the user asks for one.
  Label it in the delivery, not on the screen.

## The check

Before building, each of these has an answer:

- [ ] One person, one week: every moment they need something is on the floor
      list, sorted into built, present, or left out.
- [ ] Arriving, getting stuck, coming back, growing and leaving each have an
      answer; onboarding to first value is built in depth or the brief says
      why not.
- [ ] Every navigation item leads to a real screen.
- [ ] Parity items name their product and say whether they were checked or
      recalled.
- [ ] No more than three explorations, each with its friction, its one
      sentence, and how you would know it failed.
- [ ] The user chose, or the run was unattended and the delivery says what
      was assumed.
