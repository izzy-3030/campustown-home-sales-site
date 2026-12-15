# Agent log

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```

## 2026-11-19: Show rounded city median prices

- **Asked:** "Read AGENTS.md and docs/data_description_sheet.md first. Then show every median sale price on index.html rounded to whole dollars, in both the chart and the table."
- **Agent produced:** Replaced the starter page with a chart and table generated from the CSV. Prices below $1,000 are excluded as described in the data sheet; displayed medians are rounded to whole dollars.
- **Checked or changed:** Read the project instructions and data description sheet before editing. The page fetches the repository CSV and computes each city/state median in the browser; open the page on the published site to see the chart and table.

## 2026-12-15 — Campus Atlas dashboard

- **Asked** (excerpts) “Answer each question on your site in its own section, labeled **Q1** to **Q10**.” “Improve the design over at least three rounds after your first working version.”
- **Agent produced** a CSV-backed dashboard, ten analyses, two insights and a methods section in 6ea79a8. The design passes were 8607214 (layout), 5383296 (map and charts) and 4f9f40f (mobile and navigation).
- **Checked or changed** The agent spotted clipped bedroom text in a 320 px browser screenshot and shortened the option. It tested reloading the URL and checked the city and campus summaries against SQLite. Exact $400,000 sales with both dates in Iowa City gave 10 sales and a median of 5 days. Illinois at $400,000 or less with at least three bedrooms gave 2,601 sales at a median 2.8 miles.

## 2026-12-15 — Rainbow question colors

- **Asked** “can we make each question answered a different color? like rainbow gradient”
- **Agent produced** coordinated color accents for Q1–Q10 and their navigation links.
- **Checked** Chromium showed ten different accent colors in both themes at desktop and phone widths.

## 2026-12-15 — CollegeTown Insights

- **Asked** ‘make the name collegetown insights, and change "housing market overview" to "U.S. College and University Housing Market Overview"’
- **Agent produced** a new navigation label, page title and balanced heading.
- **Checked** No horizontal overflow at 320, 375 or 1360 pixels in Chromium.
