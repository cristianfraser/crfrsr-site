---
title: "Stop drawing tables like they're printed"
description: Tables shouldn't scroll sideways, and one column per data point is a habit from paper. A row can carry its own hierarchy.
summary: "Tables without horizontal scroll: a responsive-first design."
date: 2026-12-05
styles:
  - /css/posts/responsive-tables.css
scripts:
  - /js/posts/responsive-tables.js
---

Most tables on the web are still drawn as if they were printed: one column per data
point, a header over each column, every row the same shape. That made sense on paper
and on a 1280px monitor showing nothing else. It breaks the moment the table lands
in a phone, a side panel, or a ticket description, and the usual fixes make it worse.

So why are they still drawn that way? Partly because the column model still works:
one header per field is quick to build, easy to extend, and good enough on the
screen it was designed for. And partly because the alternative costs more. A table
with its own hierarchy has to be designed list by list. Every new field needs a place
in the row, not just one more column, and every layout needs checking at every width,
again each time the data changes. Next to everything else a team has to ship, a table
that scrolls sideways on a phone rarely makes the cut.

Does it still have to cost that much? What changes when writing and maintaining
those layouts, and checking them at every width, is work you can hand to an
LLM-assisted workflow?

While building [nw-tracker](https://nw-demo.crfrsr.io/?src=blog) I ended up
rewriting nearly every table in it. These are the rules I came out with.

[Part two](/blog/responsive-tables-examples/) applies them to three real tables: Jira's issues list, Workday's
candidate grid, and nw-tracker's expense lines.

## 1. Never scroll sideways

A horizontal scrollbar inside a table means that a reader on a narrow screen sees
the first three columns and has to guess the rest exist. Comparing a value at the far
right with the name at the far left takes a drag, then a drag back. On a phone the
scroll box also fights the page's own scrolling, and it clips anything that hangs out
of a row, like tooltips and menus.

So in nw-tracker the rule is plain: a table wider than its container is a table to
fix, not one to scroll. The check is just as plain: the page's `scrollWidth` must
equal its `clientWidth` at every width from 375px up.

## 2. One data point per column is antiquated

The column model treats every field as equal: the issue's summary gets one column,
and so does the reporter's name. When space runs out it has three moves, all bad:

- **Squeeze.** Every column wraps, rows grow five lines tall, and words break mid-way.
- **Hide columns.** The data is gone, though you can often still sort by it.
- **Stack into label/value cards.** Each row becomes a little form: `Created: Nov 11`,
  `Updated: Jul 11`, … Nothing is lost, but nothing stands out either, and the list
  gets very long. In nw-tracker, the tax-return page as cards was 11,250px tall on a
  phone, about five codes per screen. Rebuilt as a row list it's 1,700px.

## 3. A row can have its own hierarchy

A row is not a strip of equal cells. It has a subject (the thing it is about), one
or two figures that matter, and metadata that's useful but secondary. Email clients
worked this out decades ago: an inbox row is a sender, a subject with a snippet, a
date on the right and some label chips. Nobody calls that a table, but it is one,
and it fits any width.

So the shape I use now:

- **Line 1:** the subject, and the figure that matters, on the right.
- **Line 2:** the metadata, smaller and muted, joined with `·` or spread out.
- **Badges** for state (status, category), and only when there's something to say.

While the container is wide, the same rows line up under a header and look like a
table. When it narrows, each row re-stacks into its hierarchy. Same markup, no
second "mobile" rendering.

Many products already have this design; they just keep it for phones. Their phone
apps, or a separate mobile list, show each item as a row with a subject, a figure and
a line of metadata, while the web app on a laptop, or in any window wider than a
phone, still serves the column table. Stripe's payments list does exactly that
([more in part two](/blog/responsive-tables-examples/)). Nothing technical forces
that split. The same rows can be the web table too, switching layout on the
container's width instead of on the device.

The smallest version of the idea: four issues from a Jira issues list with its default
columns, then the same four issues as rows. Use the buttons<span class="drag-only">, or drag the frame's right edge</span>.

<figure class="demo mini" data-track-section="issues-before" data-app="1200">
  <div class="demo-bar"><strong>Before: one column per field</strong><span class="demo-widths"></span></div>
  <div class="demo-frame jira-look jb-look">
    <div class="app-bar">4 issues</div>
    <table class="classic jb">
      <thead><tr><th class="pin cbc"><span class="cb"></span></th><th class="pin work">Work</th><th data-f="Assignee">Assignee</th><th data-f="Reporter">Reporter</th><th data-f="P">Priority</th><th data-f="Status">Status</th><th data-f="Resolution">Resolution</th><th data-f="Created">Created</th><th data-f="Updated">Updated</th><th data-f="Due">Due date</th><th class="acts"></th></tr></thead>
      <tbody>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type story" title="Story">S</span> <a href="#">WEB-142</a> <span class="sum">Let users move between workspaces</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="Reporter"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="P"><span class="prio high" aria-hidden="true"></span>High</td><td data-f="Status"><span class="lozenge blue">In progress</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Nov 11, 2026</td><td data-f="Updated">Dec 3, 2026</td><td data-f="Due">Dec 12, 2026</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type story" title="Story">S</span> <a href="#">WEB-139</a> <span class="sum">Detect unused attachments</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar none">?</span>Unassigned</span></td><td data-f="Reporter"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="P"><span class="prio low" aria-hidden="true"></span>Low</td><td data-f="Status"><span class="lozenge ">To do</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Nov 9, 2026</td><td data-f="Updated">Nov 30, 2026</td><td data-f="Due">—</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type bug" title="Bug">B</span> <a href="#">WEB-131</a> <span class="sum">Export fails for reports over 10 MB</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="Reporter"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="P"><span class="prio high" aria-hidden="true"></span>High</td><td data-f="Status"><span class="lozenge blue">In review</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Oct 28, 2026</td><td data-f="Updated">Dec 4, 2026</td><td data-f="Due">Dec 8, 2026</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type task" title="Task">T</span> <a href="#">WEB-127</a> <span class="sum">Hide &quot;last updated by&quot; on public pages</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar none">?</span>Unassigned</span></td><td data-f="Reporter"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="P"><span class="prio low" aria-hidden="true"></span>Low</td><td data-f="Status"><span class="lozenge green">Done</span></td><td data-f="Resolution">Done</td><td data-f="Created">Oct 20, 2026</td><td data-f="Updated">Nov 18, 2026</td><td data-f="Due">—</td><td class="acts">⋯</td></tr>
      </tbody>
    </table>
  </div>
  <figcaption>Jira's default columns, each at a fixed width, so even four issues make a table wider than the app: it scrolls sideways at any width. Narrow, you see the key and summary and little else.</figcaption>
</figure>

<figure class="demo mini" data-track-section="issues-after" data-app="1200">
  <div class="demo-bar"><strong>After: rows with a hierarchy</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="jira">
      <li class="head" aria-hidden="true"><span>Issue</span><span class="sum-h">Summary</span><span class="wide">Assignee</span><span class="wide">Updated</span><span></span></li>
      <li>
        <span class="issue"><span class="key"><span class="type story" title="Story">S</span> WEB-142</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge blue">In progress</span></span></span>
        <a class="summary" href="#">Let users move between workspaces</a>
        <span class="meta"><span class="who"><span class="avatar">AR</span>Ana Rojas</span><span class="dates"><span class="created" title="Created Nov 11, 2026"><span class="label">created </span>Nov 11</span><span class="updated" title="Updated"><span class="label">updated </span>2d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="m-web-142" aria-label="More about WEB-142"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="m-web-142" hidden><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Due date</dt><dd>Dec 12, 2026</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Nov 11, 2026</dd></div><div><dt>Type</dt><dd>Story</dd></div><div><dt>Priority</dt><dd>High</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type story" title="Story">S</span> WEB-139</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge">To do</span></span></span>
        <a class="summary" href="#">Detect unused attachments</a>
        <span class="meta"><span class="who"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="dates"><span class="created" title="Created Nov 9, 2026"><span class="label">created </span>Nov 9</span><span class="updated" title="Updated"><span class="label">updated </span>5d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="m-web-139" aria-label="More about WEB-139"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="m-web-139" hidden><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Due date</dt><dd><span class="muted">None</span></dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Nov 9, 2026</dd></div><div><dt>Type</dt><dd>Story</dd></div><div><dt>Priority</dt><dd>Low</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type bug" title="Bug">B</span> WEB-131</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge blue">In review</span></span></span>
        <a class="summary" href="#">Export fails for reports over 10 MB</a>
        <span class="meta"><span class="who"><span class="avatar">LP</span>Lucía Paz</span><span class="dates"><span class="created" title="Created Oct 28, 2026"><span class="label">created </span>Oct 28</span><span class="updated" title="Updated"><span class="label">updated </span>1d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="m-web-131" aria-label="More about WEB-131"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="m-web-131" hidden><dl><div><dt>Reporter</dt><dd>Ana Rojas</dd></div><div><dt>Due date</dt><dd>Dec 8, 2026</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Oct 28, 2026</dd></div><div><dt>Type</dt><dd>Bug</dd></div><div><dt>Priority</dt><dd>High</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type task" title="Task">T</span> WEB-127</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge green">Done</span></span></span>
        <a class="summary" href="#">Hide &quot;last updated by&quot; on public pages</a>
        <span class="meta"><span class="who"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="dates"><span class="created" title="Created Oct 20, 2026"><span class="label">created </span>Oct 20</span><span class="updated" title="Updated"><span class="label">updated </span>17d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="m-web-127" aria-label="More about WEB-127"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="m-web-127" hidden><dl><div><dt>Reporter</dt><dd>Lucía Paz</dd></div><div><dt>Due date</dt><dd><span class="muted">None</span></dd></div><div><dt>Resolution</dt><dd>Done</dd></div><div><dt>Created</dt><dd>Oct 20, 2026</dd></div><div><dt>Type</dt><dd>Task</dd></div><div><dt>Priority</dt><dd>Low</dd></div></dl></div>
      </li>
    </ul>
  </div>
  <figcaption>Status goes under the key, the created date under the summary, and ⋯ holds what you only need for one issue. Narrow, each row re-stacks; nothing scrolls.</figcaption>
</figure>

The full-size versions, with every column Jira lets you turn on, are in
[the examples](/blog/responsive-tables-examples/#ex-jira).

## How it's built

There's no `<table>` in the "after" versions. It's a list, and three CSS features do the work.

**Subgrid** keeps columns aligned down the list while rows fit on one line. The list
defines the columns, and each row borrows them. Here's the Jira list from the top of
the post, trimmed:

```css
.jira {
  display: grid;
  /* issue | summary | assignee | updated | ⋯ */
  grid-template-columns: max-content minmax(0, 1fr) max-content max-content 2.75rem;
}
.jira li {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  grid-template-areas:
    "issue summary who updated more"
    "issue created who updated more";
}
.jira .meta { display: contents; } /* assignee and dates sit in their own columns */
```

**Container queries** decide when to re-stack, based on the width of the list's
container, not the window's. That's what makes it work in a side panel or an
embedded macro:

```css
.frame { container: demo / inline-size; }

@container demo (max-width: 40rem) {
  .jira { grid-template-columns: max-content minmax(0, 1fr) 1.6rem; }
  .jira .head .wide { display: none; } /* keep the header; drop what moved to line 2 */
  .jira li {
    grid-template-areas:
      "issue summary more"
      "issue meta    more";
  }
  .jira .meta { grid-area: meta; display: flex; gap: 0.75rem; }
}
```

**Grid template areas** describe each layout as a picture, so moving a field to
another line is a one-line change, and the DOM order (what a screen reader reads)
stays the same.

Some details that took a while to find:

- **Figures:** monospace or `tabular-nums`, right-aligned, `nowrap`. Names may
  wrap (`overflow-wrap: anywhere`); numbers never do.
- **Keep the header, trimmed.** Narrow, it still names the list and whatever still
  stands as a column (the summary, the action), so you know what you're looking at.
  The figures that moved to line 2 lose their header, so they get their own small
  labels.
- **Hide what's empty.** A row with no note shouldn't keep a blank line for it
  (`:empty { display: none }`).
- **Safari** drops a whole `@container` rule that names several containers
  (`@container a (…), b (…)`). Use one container per rule.

## What design systems say

Most design systems still offer the three bad moves. GitHub's
[Primer](https://primer.style/product/components/data-table/guidelines/) defines a
table as "each column is a data point about the item", and its narrow-screen
options are column widths, hiding columns, or horizontal scroll. It does suggest a
list instead when the data reads better with hierarchy. Carbon and Atlassian's
dynamic table don't say much about narrow widths.

A few go further:

- Shopify's [Polaris table](https://shopify.dev/docs/api/app-home/polaris-web-components/layout-and-structure/table)
  renders as a list on narrow screens, and each column says where it goes in the list
  row: `kicker`, `primary`, `secondary`, `inline`, or `labeled`. That's a per-row
  hierarchy as an API.
- GitLab's [Pajamas](https://design.gitlab.com/components/table) keeps horizontal
  scroll only for data that must be compared across rows, and stacks otherwise,
  driven by a container query.
- MUI's DataGrid has a [list view](https://mui.com/x/react-data-grid/list-view/)
  where you render each row yourself.

## The short version

- A table wider than its container is a bug.
- Decide what each row is about. That goes first; its key figure goes on the right.
- Merge, iconify or drop columns before you squeeze them.
- Let rows be a table while they fit, and a stacked hierarchy when they don't.
- Break on the container, not the window.

## Why now

None of this needs new CSS. Subgrid and container queries have worked in every
major browser since 2023. What kept tables in columns was the cost, not the tools:
each list needs its own decisions, each new field needs a place in the hierarchy,
and each layout has to be rechecked at every width whenever the data changes. Most
teams have better things to spend that on, and a table that scrolls still mostly
works.

LLM-assisted coding changes the cost side, and mostly where it was highest:

- **The decisions are still yours.** What a row is about, which fields stay in it,
  what goes behind ⋯. In the [Jira example](/blog/responsive-tables-examples/#ex-jira): Updated keeps a column and Created moves
  under the summary; Resolution goes behind ⋯, since it mostly repeats Status.
  No model should pick those for you.
- **The layout work gets cheap.** Once the hierarchy is decided, the grid areas for
  each width, and the grouped layout for when someone turns on all 46 Jira fields,
  are quick to write and easy to review.
- **So does the upkeep.** When a list gains a field, the question is where it goes in
  the row. Once that's answered, updating the layouts and checking that `scrollWidth`
  equals `clientWidth` at every width is work you can hand off, and run on every
  change.

So "columns, because they're cheap" doesn't hold the way it used to. A table that
reads well on a phone, in a side panel and on a wide monitor is now mostly a design
decision: what each row is about. That part was always the interesting one.

Next: [the examples](/blog/responsive-tables-examples/), three real tables taken apart and put back as rows.
