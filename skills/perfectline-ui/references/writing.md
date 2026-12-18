# Writing the words on a PerfectLine page

Blocks arrive with sample copy for invented products. Replace all of it; a page with leftover sample text is not done.

## Voice

- Write for the actual product and its readers. Say what it does in concrete terms: "Replays any captured webhook against staging" beats "Powerful replay capabilities".
- Plain words, short sentences, active verbs. One idea per sentence in heroes and cards.
- No buzzwords: not "seamless", "revolutionize", "unlock", "leverage", "next-generation", "cutting-edge", "supercharge".
- No lorem ipsum, no "Acme", no "John Doe", no "Feature one / two / three".

## Headings and labels

- Sentence case everywhere: "Plans that grow with your traffic", not "Plans That Grow With Your Traffic".
- Hero title: what the product does or changes for the reader, in under ten words. Lead: one or two sentences with the how.
- Section eyebrows: two to four words naming the topic ("Pricing", "How it works"). Section titles make a claim; the lead backs it up.
- Buttons say what happens: "Start a 14-day trial", "Create project", "Copy code". The primary button is the one thing you want done on that view.
- Links in running text describe where they go; never "click here".

## Numbers and facts

- Numbers look real and add up: plan prices with a sensible step, totals that equal their lines, percentages that match their counts, dates in order and in the right year.
- Use units and formats people expect: `1,284`, `98.6%`, `240 ms`, `Dec 16, 2026`, `$19 / month`.
- Mono for code, paths, ids, versions and timestamps.

## People, companies and pictures

- Invented people with initials avatars; invented customer names for logo rows and quotes. Never a real company, product or person.
- No stock photos. Product shots are drawn UI in a `window` or `frame`; otherwise a `ph` placeholder with a ratio.
- Testimonials: specific and modest ("We found the bad deploy in four minutes"), with a name, a role and an invented company.

## Accessibility in words

- One `<h1>` per page; headings in order without skipping levels.
- Icon-only buttons get an `aria-label` naming the action; decorative icons stay `aria-hidden`.
- Every image has `alt`: what it shows, or `alt=""` for decoration.
- Form labels are visible text, not placeholders; hints say what is expected; errors say how to fix it.
