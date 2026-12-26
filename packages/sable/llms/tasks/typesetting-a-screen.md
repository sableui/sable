# Typesetting a screen

Use the actual title, controls, values and paragraphs from the screen. A type specimen can show how a face looks. A screen shows whether people can find a section, read it and act.

## The core

1. Choose the semantic heading level from the document outline and the Sable type tier from the text's job. See `sable docs typography` for the tiers available in the installed version.
2. Zoom out until the words are hard to read. Identify the first thing you see and which text belongs to each heading. If a heading looks like the last line of the previous section, increase the gap above it or reduce the gap below it. Check again before increasing its weight.
3. Return to normal size. Read a full paragraph and the smallest actionable label. Then narrow the view and try 200% browser zoom. Check that every action is still identifiable and that text clears the edges of its control.

## When to read the rest

- **Reading width and line breaks**: for articles, translations and multiline headings.
- **Choosing a typeface**: when evaluating a preset or combining text and code.
- **Figures and font loading**: when values or controls move.
- **Further reading**: the sources behind these checks.

## Reading width and line breaks

For sustained reading, start with Sable's `<Region max="prose">` and start-align the paragraphs. The default measure uses em so the column width stays steady during a font swap. The number of characters that fit still depends on the face and script. Form labels, table rows and short summaries can use the shared container's available width.

Read several lines in the intended language. If you repeatedly lose the start of the next line, try the prose measure first. If lines still look crowded, compare a more open line height in the shared body tier. Judge the change on a whole paragraph. A compact line height that suits a two-line title can make successive lines of prose hard to distinguish.

Read a wrapped heading aloud. If the break separates words that belong together, try clearer wording or the heading tier's balanced wrapping. Resize through the width where it first wraps. Avoid forcing a desktop line break into the mobile title. Keep a measurement such as “12 kg” together where the locale calls for it. Set the content language and direction so the browser can apply its line-breaking rules.

## Choosing a typeface

Compare candidates at the same role on the same screen. In a small menu, can you distinguish a lowercase l from a capital I and a digit 1? Does an accented label clear the top of the control? Compare lowercase height and stroke thickness where inline code meets Latin prose. Two faces set at the same CSS size can look markedly different. Tune a recurring mismatch in the preset or shared component.

If two intended weights render identically, inspect the rendered face and the weights the font file supplies. If small text looks too fine and the face has an optical-size axis, check that automatic optical sizing is enabled. For a spacing problem, look at several words. Inspect kerning when just one letter pair looks loose. Changing tracking affects the entire word.

## Figures and font loading

Use a `text-num-*` tier for prices, counts and other figures people compare. Reserve `text-mono-*` for code and identifiers. Switch a value from 11.11 to 88.88 to check that its neighbors hold still. Use sample values with different digit counts as a separate check that the column has enough room.

If a heading gains a line and pushes a button down as the font loads, compare the same screen with the web font loaded and blocked. Check which fallback actually rendered. Compare glyph widths for changed line breaks and vertical metrics for changed line heights. Where the app owns the font stack, measure the fallback before using `size-adjust` or metric overrides. Repeat with text from a supported language that uses a different script.

## Further reading

- [Cuvii’s typography notes](https://cuvii.dev/notes/typography/)
- [Practical Typography on line length](https://practicaltypography.com/line-length.html)
- [W3C on line breaking across writing systems](https://www.w3.org/International/articles/typography/linebreak.en)
- [MDN on matching font metrics with size-adjust](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face/size-adjust)
