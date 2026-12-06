---
title: "Thoughts on design: responsive tables"
description: Tables shouldn't scroll sideways, and one column per data point is a habit from paper. A row can carry its own hierarchy.
date: 2026-12-05
styles:
  - /css/posts/responsive-tables.css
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

The smallest version of the idea: five columns from a Jira issues list, then the same
four issues as rows. Use the buttons<span class="drag-only">, or drag the frame's right edge</span>.

<figure class="demo mini" data-app="1200">
  <div class="demo-bar"><strong>Before: one column per field</strong><span class="demo-widths"></span></div>
  <div class="demo-frame jira-look">
    <table class="classic">
      <thead><tr><th>Key</th><th>Summary</th><th>Status</th><th>Assignee</th><th>Updated</th></tr></thead>
      <tbody>
        <tr><td><a href="#">WEB-142</a></td><td><a href="#">Let users move between workspaces</a></td><td><span class="lozenge blue">In progress</span></td><td>Ana Rojas</td><td>Dec 3, 2026</td></tr>
        <tr><td><a href="#">WEB-139</a></td><td><a href="#">Detect unused attachments</a></td><td><span class="lozenge">To do</span></td><td>Unassigned</td><td>Nov 30, 2026</td></tr>
        <tr><td><a href="#">WEB-131</a></td><td><a href="#">Export fails for reports over 10 MB</a></td><td><span class="lozenge blue">In review</span></td><td>Lucía Paz</td><td>Dec 4, 2026</td></tr>
        <tr><td><a href="#">WEB-127</a></td><td><a href="#">Hide "last updated by" on public pages</a></td><td><span class="lozenge green">Done</span></td><td>Unassigned</td><td>Nov 18, 2026</td></tr>
      </tbody>
    </table>
  </div>
  <figcaption>Five columns of equal weight. Narrow, the summary wraps to a word per line, or the table scrolls.</figcaption>
</figure>

<figure class="demo mini" data-app="1200">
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

## Examples

Three real tables, each as it was and as rows with a hierarchy. Jira is the full one, with every column the app lets you turn on; pick another example from the tabs.

<div class="examples">

<section class="example" id="ex-jira" data-tab="Jira">

### Jira: issues list

Here's the issues table from Jira, the kind that also gets embedded in a Confluence
page or a ticket's description. That's a narrow container even on a wide monitor.
Use the buttons<span class="drag-only">, or drag the frame's right edge</span>.

<figure class="demo" data-app="1200">
  <div class="demo-bar"><strong>Before: one column per field</strong><span class="demo-cols"><button type="button" data-cols="default">Default columns</button><button type="button" data-cols="all">All columns</button><button type="button" class="cols-btn" popovertarget="jb-cols"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12M2 8h12M2 13h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="5" cy="3" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/><circle cx="11" cy="8" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/><circle cx="7" cy="13" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/></svg> Pick…</button></span><span class="demo-widths"></span></div>
  <div class="demo-frame jira-look jb-look">
    <div class="app-bar">10 issues</div>
    <table class="classic jb">
      <thead><tr><th class="pin cbc"><span class="cb"></span></th><th class="pin work">Work</th><th data-f="Assignee">Assignee</th><th data-f="Reporter">Reporter</th><th data-f="P">Priority</th><th data-f="Status">Status</th><th data-f="Resolution">Resolution</th><th data-f="Created">Created</th><th data-f="Updated">Updated</th><th data-f="Due">Due date</th><th data-f="Linked">Linked Issues</th><th data-f="Affects">Affects versions</th><th data-f="Components">Components</th><th data-f="Creator">Creator</th><th data-f="Description">Description</th><th data-f="Environment">Environment</th><th data-f="Fix">Fix versions</th><th data-f="Images">Images</th><th data-f="Labels">Labels</th><th data-f="LastViewed">Last Viewed</th><th data-f="Orig">Original estimate</th><th data-f="Parent">Parent</th><th data-f="Progress">Progress</th><th data-f="Project">Project</th><th data-f="Remain">Remaining Estimate</th><th data-f="Resolved">Resolved</th><th data-f="Security">Security Level</th><th data-f="StatusCategory">Status category</th><th data-f="CategoryChanged">Status category changed</th><th data-f="Subtasks">Sub-tasks</th><th data-f="Spent">Time Spent</th><th data-f="Votes">Votes</th><th data-f="Watchers">Watchers</th><th data-f="Ratio">Work Ratio</th><th data-f="SOrig">Σ Original Estimate</th><th data-f="SProgress">Σ Progress</th><th data-f="SRemain">Σ Remaining Estimate</th><th data-f="SSpent">Σ Time Spent</th><th data-f="Agent">Agent Sessions</th><th data-f="Development">Development</th><th data-f="Flagged">Flagged</th><th data-f="Color">Issue color</th><th data-f="Rank">Rank</th><th data-f="Start">Start date</th><th data-f="Team">Team</th><th class="acts"></th></tr></thead>
      <tbody>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type story" title="Story">S</span> <a href="#">WEB-142</a> <span class="sum">Let users move between workspaces</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="Reporter"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="P"><span class="prio high" aria-hidden="true"></span>High</td><td data-f="Status"><span class="lozenge blue">In progress</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Nov 11, 2026</td><td data-f="Updated">Dec 3, 2026</td><td data-f="Due">Dec 12, 2026</td><td data-f="Linked"><a href="#">OPS-4</a>, <a href="#">OPS-6</a>, <a href="#">OPS-7</a></td><td data-f="Affects">2.4</td><td data-f="Components">Web</td><td data-f="Creator"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="Description"><span class="clip">Users in several workspaces have to sign out to switch.</span></td><td data-f="Environment"></td><td data-f="Fix">2.5</td><td data-f="Images"></td><td data-f="Labels">workspaces</td><td data-f="LastViewed">Today 9:14</td><td data-f="Orig">3d</td><td data-f="Parent"><a href="#">WEB-100</a></td><td data-f="Progress">40%</td><td data-f="Project">Web</td><td data-f="Remain">2d</td><td data-f="Resolved">—</td><td data-f="Security"></td><td data-f="StatusCategory">In progress</td><td data-f="CategoryChanged">Dec 1, 2026</td><td data-f="Subtasks"><a href="#">WEB-143</a>, <a href="#">WEB-144</a></td><td data-f="Spent">1d</td><td data-f="Votes">4</td><td data-f="Watchers">3</td><td data-f="Ratio">33%</td><td data-f="SOrig">5d</td><td data-f="SProgress">30%</td><td data-f="SRemain">3d 4h</td><td data-f="SSpent">1d 4h</td><td data-f="Agent"></td><td data-f="Development">2 branches</td><td data-f="Flagged"></td><td data-f="Color">purple</td><td data-f="Rank">0|i0001b:</td><td data-f="Start">Nov 20, 2026</td><td data-f="Team">Web core</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type story" title="Story">S</span> <a href="#">WEB-139</a> <span class="sum">Detect unused attachments</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar none">?</span>Unassigned</span></td><td data-f="Reporter"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="P"><span class="prio low" aria-hidden="true"></span>Low</td><td data-f="Status"><span class="lozenge ">To do</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Nov 9, 2026</td><td data-f="Updated">Nov 30, 2026</td><td data-f="Due">—</td><td data-f="Linked"><a href="#">OPS-5</a></td><td data-f="Affects"></td><td data-f="Components">Search</td><td data-f="Creator"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="Description"><span class="clip">Flag files that no page links to any more.</span></td><td data-f="Environment"></td><td data-f="Fix">2.6</td><td data-f="Images"></td><td data-f="Labels">storage</td><td data-f="LastViewed">Yesterday</td><td data-f="Orig">2d</td><td data-f="Parent"></td><td data-f="Progress">0%</td><td data-f="Project">Web</td><td data-f="Remain">2d</td><td data-f="Resolved">—</td><td data-f="Security"></td><td data-f="StatusCategory">To do</td><td data-f="CategoryChanged">Nov 9, 2026</td><td data-f="Subtasks"></td><td data-f="Spent">0m</td><td data-f="Votes">1</td><td data-f="Watchers">1</td><td data-f="Ratio">0%</td><td data-f="SOrig">2d</td><td data-f="SProgress">0%</td><td data-f="SRemain">2d</td><td data-f="SSpent">0m</td><td data-f="Agent"></td><td data-f="Development"></td><td data-f="Flagged"></td><td data-f="Color"></td><td data-f="Rank">0|i0001c:</td><td data-f="Start">—</td><td data-f="Team">Platform</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type bug" title="Bug">B</span> <a href="#">WEB-131</a> <span class="sum">Export fails for reports over 10 MB</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="Reporter"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="P"><span class="prio high" aria-hidden="true"></span>High</td><td data-f="Status"><span class="lozenge blue">In review</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Oct 28, 2026</td><td data-f="Updated">Dec 4, 2026</td><td data-f="Due">Dec 8, 2026</td><td data-f="Linked"></td><td data-f="Affects">2.3</td><td data-f="Components">Reports</td><td data-f="Creator"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="Description"><span class="clip">CSV export stops at 10 MB with no error.</span></td><td data-f="Environment">Chrome 141, macOS</td><td data-f="Fix">2.4.1</td><td data-f="Images">1</td><td data-f="Labels">export, p1</td><td data-f="LastViewed">Today 8:02</td><td data-f="Orig">2d</td><td data-f="Parent"></td><td data-f="Progress">75%</td><td data-f="Project">Web</td><td data-f="Remain">4h</td><td data-f="Resolved">—</td><td data-f="Security">Internal</td><td data-f="StatusCategory">In progress</td><td data-f="CategoryChanged">Nov 28, 2026</td><td data-f="Subtasks"></td><td data-f="Spent">1d 4h</td><td data-f="Votes">9</td><td data-f="Watchers">6</td><td data-f="Ratio">75%</td><td data-f="SOrig">2d</td><td data-f="SProgress">75%</td><td data-f="SRemain">4h</td><td data-f="SSpent">1d 4h</td><td data-f="Agent"></td><td data-f="Development">1 open PR</td><td data-f="Flagged">Impediment</td><td data-f="Color"></td><td data-f="Rank">0|i0001a:</td><td data-f="Start">Nov 28, 2026</td><td data-f="Team">Web core</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type task" title="Task">T</span> <a href="#">WEB-127</a> <span class="sum">Hide &quot;last updated by&quot; on public pages</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar none">?</span>Unassigned</span></td><td data-f="Reporter"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="P"><span class="prio low" aria-hidden="true"></span>Low</td><td data-f="Status"><span class="lozenge green">Done</span></td><td data-f="Resolution">Done</td><td data-f="Created">Oct 20, 2026</td><td data-f="Updated">Nov 18, 2026</td><td data-f="Due">—</td><td data-f="Linked"></td><td data-f="Affects"></td><td data-f="Components">Pages</td><td data-f="Creator"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="Description"><span class="clip">Public pages show who last edited them.</span></td><td data-f="Environment"></td><td data-f="Fix">2.4</td><td data-f="Images"></td><td data-f="Labels">privacy</td><td data-f="LastViewed">Nov 18</td><td data-f="Orig">4h</td><td data-f="Parent"><a href="#">WEB-90</a></td><td data-f="Progress">100%</td><td data-f="Project">Web</td><td data-f="Remain">0m</td><td data-f="Resolved">Nov 18, 2026</td><td data-f="Security"></td><td data-f="StatusCategory">Done</td><td data-f="CategoryChanged">Nov 18, 2026</td><td data-f="Subtasks"></td><td data-f="Spent">3h</td><td data-f="Votes">0</td><td data-f="Watchers">2</td><td data-f="Ratio">75%</td><td data-f="SOrig">4h</td><td data-f="SProgress">100%</td><td data-f="SRemain">0m</td><td data-f="SSpent">3h</td><td data-f="Agent"></td><td data-f="Development">1 PR merged</td><td data-f="Flagged"></td><td data-f="Color"></td><td data-f="Rank">0|i0001e:</td><td data-f="Start">Nov 3, 2026</td><td data-f="Team">Platform</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type bug" title="Bug">B</span> <a href="#">WEB-125</a> <span class="sum">Search ignores accents in names</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="Reporter"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="P"><span class="prio high" aria-hidden="true"></span>High</td><td data-f="Status"><span class="lozenge blue">In progress</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Oct 18, 2026</td><td data-f="Updated">Dec 2, 2026</td><td data-f="Due">Dec 10, 2026</td><td data-f="Linked"></td><td data-f="Affects">2.3</td><td data-f="Components">Search</td><td data-f="Creator"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="Description"><span class="clip">&quot;Rojas&quot; finds Ana; &quot;Lucia&quot; doesn&#x27;t find Lucía.</span></td><td data-f="Environment"></td><td data-f="Fix">2.5</td><td data-f="Images"></td><td data-f="Labels">i18n, search</td><td data-f="LastViewed">Yesterday</td><td data-f="Orig">2d</td><td data-f="Parent"></td><td data-f="Progress">50%</td><td data-f="Project">Web</td><td data-f="Remain">1d</td><td data-f="Resolved">—</td><td data-f="Security"></td><td data-f="StatusCategory">In progress</td><td data-f="CategoryChanged">Nov 25, 2026</td><td data-f="Subtasks"></td><td data-f="Spent">1d</td><td data-f="Votes">6</td><td data-f="Watchers">4</td><td data-f="Ratio">50%</td><td data-f="SOrig">2d</td><td data-f="SProgress">50%</td><td data-f="SRemain">1d</td><td data-f="SSpent">1d</td><td data-f="Agent"></td><td data-f="Development">1 branch</td><td data-f="Flagged"></td><td data-f="Color"></td><td data-f="Rank">0|i0001f:</td><td data-f="Start">Nov 25, 2026</td><td data-f="Team">Web core</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type story" title="Story">S</span> <a href="#">WEB-122</a> <span class="sum">Dark mode for the editor</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar none">?</span>Unassigned</span></td><td data-f="Reporter"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="P"><span class="prio low" aria-hidden="true"></span>Low</td><td data-f="Status"><span class="lozenge ">To do</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Oct 15, 2026</td><td data-f="Updated">Nov 29, 2026</td><td data-f="Due">—</td><td data-f="Linked"></td><td data-f="Affects"></td><td data-f="Components">Editor</td><td data-f="Creator"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="Description"><span class="clip">Follow the system setting, with a toggle to override it.</span></td><td data-f="Environment"></td><td data-f="Fix">2.6</td><td data-f="Images"></td><td data-f="Labels">theme</td><td data-f="LastViewed"></td><td data-f="Orig">5d</td><td data-f="Parent"></td><td data-f="Progress">0%</td><td data-f="Project">Web</td><td data-f="Remain">5d</td><td data-f="Resolved">—</td><td data-f="Security"></td><td data-f="StatusCategory">To do</td><td data-f="CategoryChanged">Oct 15, 2026</td><td data-f="Subtasks"></td><td data-f="Spent">0m</td><td data-f="Votes">12</td><td data-f="Watchers">7</td><td data-f="Ratio">0%</td><td data-f="SOrig">5d</td><td data-f="SProgress">0%</td><td data-f="SRemain">5d</td><td data-f="SSpent">0m</td><td data-f="Agent"></td><td data-f="Development"></td><td data-f="Flagged"></td><td data-f="Color">green</td><td data-f="Rank">0|i0001g:</td><td data-f="Start">—</td><td data-f="Team">Platform</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type task" title="Task">T</span> <a href="#">WEB-120</a> <span class="sum">Rotate API keys for the export service</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="Reporter"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="P"><span class="prio high" aria-hidden="true"></span>High</td><td data-f="Status"><span class="lozenge green">Done</span></td><td data-f="Resolution">Done</td><td data-f="Created">Oct 12, 2026</td><td data-f="Updated">Nov 27, 2026</td><td data-f="Due">Nov 30, 2026</td><td data-f="Linked"></td><td data-f="Affects"></td><td data-f="Components">Reports</td><td data-f="Creator"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="Description"><span class="clip">Old keys stop working on Dec 15.</span></td><td data-f="Environment"></td><td data-f="Fix">2.4.1</td><td data-f="Images"></td><td data-f="Labels">security</td><td data-f="LastViewed">Nov 27</td><td data-f="Orig">4h</td><td data-f="Parent"></td><td data-f="Progress">100%</td><td data-f="Project">Web</td><td data-f="Remain">0m</td><td data-f="Resolved">Nov 27, 2026</td><td data-f="Security">Internal</td><td data-f="StatusCategory">Done</td><td data-f="CategoryChanged">Nov 27, 2026</td><td data-f="Subtasks"></td><td data-f="Spent">2h</td><td data-f="Votes">0</td><td data-f="Watchers">2</td><td data-f="Ratio">50%</td><td data-f="SOrig">4h</td><td data-f="SProgress">100%</td><td data-f="SRemain">0m</td><td data-f="SSpent">2h</td><td data-f="Agent"></td><td data-f="Development">1 PR merged</td><td data-f="Flagged"></td><td data-f="Color"></td><td data-f="Rank">0|i0001h:</td><td data-f="Start">Nov 24, 2026</td><td data-f="Team">Platform</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type bug" title="Bug">B</span> <a href="#">WEB-118</a> <span class="sum">Comment count wrong after a merge</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="Reporter"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="P"><span class="prio low" aria-hidden="true"></span>Low</td><td data-f="Status"><span class="lozenge blue">In review</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Oct 9, 2026</td><td data-f="Updated">Dec 3, 2026</td><td data-f="Due">—</td><td data-f="Linked"></td><td data-f="Affects">2.4</td><td data-f="Components">Pages</td><td data-f="Creator"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="Description"><span class="clip">Merging two pages adds their counts, then counts the moved comments again.</span></td><td data-f="Environment"></td><td data-f="Fix">2.5</td><td data-f="Images">2</td><td data-f="Labels"></td><td data-f="LastViewed">Today 7:45</td><td data-f="Orig">1d</td><td data-f="Parent"><a href="#">WEB-90</a></td><td data-f="Progress">75%</td><td data-f="Project">Web</td><td data-f="Remain">2h</td><td data-f="Resolved">—</td><td data-f="Security"></td><td data-f="StatusCategory">In progress</td><td data-f="CategoryChanged">Nov 30, 2026</td><td data-f="Subtasks"></td><td data-f="Spent">6h</td><td data-f="Votes">1</td><td data-f="Watchers">2</td><td data-f="Ratio">75%</td><td data-f="SOrig">1d</td><td data-f="SProgress">75%</td><td data-f="SRemain">2h</td><td data-f="SSpent">6h</td><td data-f="Agent"></td><td data-f="Development">1 open PR</td><td data-f="Flagged"></td><td data-f="Color"></td><td data-f="Rank">0|i0001i:</td><td data-f="Start">Nov 30, 2026</td><td data-f="Team">Web core</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type story" title="Story">S</span> <a href="#">WEB-115</a> <span class="sum">Pin pages to the sidebar</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="Reporter"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="P"><span class="prio high" aria-hidden="true"></span>High</td><td data-f="Status"><span class="lozenge ">To do</span></td><td data-f="Resolution">Unresolved</td><td data-f="Created">Oct 2, 2026</td><td data-f="Updated">Dec 1, 2026</td><td data-f="Due">Dec 19, 2026</td><td data-f="Linked"><a href="#">OPS-9</a></td><td data-f="Affects"></td><td data-f="Components">Web</td><td data-f="Creator"><span class="who"><span class="avatar">LP</span>Lucía Paz</span></td><td data-f="Description"><span class="clip">Waiting on the new sidebar API before this can start.</span></td><td data-f="Environment"></td><td data-f="Fix">2.6</td><td data-f="Images"></td><td data-f="Labels">navigation, sidebar</td><td data-f="LastViewed"></td><td data-f="Orig">3d</td><td data-f="Parent"></td><td data-f="Progress">0%</td><td data-f="Project">Web</td><td data-f="Remain">3d</td><td data-f="Resolved">—</td><td data-f="Security"></td><td data-f="StatusCategory">To do</td><td data-f="CategoryChanged">Oct 2, 2026</td><td data-f="Subtasks"><a href="#">WEB-116</a>, <a href="#">WEB-117</a></td><td data-f="Spent">0m</td><td data-f="Votes">15</td><td data-f="Watchers">5</td><td data-f="Ratio">0%</td><td data-f="SOrig">4d</td><td data-f="SProgress">0%</td><td data-f="SRemain">4d</td><td data-f="SSpent">0m</td><td data-f="Agent"></td><td data-f="Development"></td><td data-f="Flagged">Impediment</td><td data-f="Color">purple</td><td data-f="Rank">0|i0001j:</td><td data-f="Start">—</td><td data-f="Team">Web core</td><td class="acts">⋯</td></tr>
        <tr><td class="pin cbc"><span class="cb"></span></td><td class="pin work"><span class="wk"><span class="type task" title="Task">T</span> <a href="#">WEB-112</a> <span class="sum">Remove the legacy share dialog</span></span></td><td data-f="Assignee"><span class="who"><span class="avatar none">?</span>Unassigned</span></td><td data-f="Reporter"><span class="who"><span class="avatar">AR</span>Ana Rojas</span></td><td data-f="P"><span class="prio low" aria-hidden="true"></span>Low</td><td data-f="Status"><span class="lozenge green">Done</span></td><td data-f="Resolution">Done</td><td data-f="Created">Sep 28, 2026</td><td data-f="Updated">Nov 23, 2026</td><td data-f="Due">—</td><td data-f="Linked"></td><td data-f="Affects"></td><td data-f="Components">Web</td><td data-f="Creator"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span></td><td data-f="Description"><span class="clip">The new dialog has covered every case since 2.2.</span></td><td data-f="Environment"></td><td data-f="Fix">2.4</td><td data-f="Images"></td><td data-f="Labels">cleanup</td><td data-f="LastViewed">Nov 23</td><td data-f="Orig">1d</td><td data-f="Parent"></td><td data-f="Progress">100%</td><td data-f="Project">Web</td><td data-f="Remain">0m</td><td data-f="Resolved">Nov 23, 2026</td><td data-f="Security"></td><td data-f="StatusCategory">Done</td><td data-f="CategoryChanged">Nov 23, 2026</td><td data-f="Subtasks"></td><td data-f="Spent">1d</td><td data-f="Votes">0</td><td data-f="Watchers">1</td><td data-f="Ratio">100%</td><td data-f="SOrig">1d</td><td data-f="SProgress">100%</td><td data-f="SRemain">0m</td><td data-f="SSpent">1d</td><td data-f="Agent"></td><td data-f="Development">1 PR merged</td><td data-f="Flagged"></td><td data-f="Color"></td><td data-f="Rank">0|i0001k:</td><td data-f="Start">Nov 18, 2026</td><td data-f="Team">Platform</td><td class="acts">⋯</td></tr>
      </tbody>
    </table>
    <div class="cols-pop flat" id="jb-cols" popover data-default="Key Assignee Reporter P Status Resolution Created Updated Due"><div class="cols-top"><strong>Columns</strong><span class="cols-count"></span></div><ul class="cols-flat"><li><label><input type="checkbox" value="Key" checked disabled data-n="3"> Work</label></li><li><label><input type="checkbox" value="Affects" checked> Affects versions</label></li><li><label><input type="checkbox" value="Agent" checked> Agent Sessions</label></li><li><label><input type="checkbox" value="Assignee" checked> Assignee</label></li><li><label><input type="checkbox" value="Components" checked> Components</label></li><li><label><input type="checkbox" value="Created" checked> Created</label></li><li><label><input type="checkbox" value="Creator" checked> Creator</label></li><li><label><input type="checkbox" value="Description" checked> Description</label></li><li><label><input type="checkbox" value="Development" checked> Development</label></li><li><label><input type="checkbox" value="Due" checked> Due date</label></li><li><label><input type="checkbox" value="Environment" checked> Environment</label></li><li><label><input type="checkbox" value="Fix" checked> Fix versions</label></li><li><label><input type="checkbox" value="Flagged" checked> Flagged</label></li><li><label><input type="checkbox" value="Images" checked> Images</label></li><li><label><input type="checkbox" value="Color" checked> Issue color</label></li><li><label><input type="checkbox" value="Labels" checked> Labels</label></li><li><label><input type="checkbox" value="LastViewed" checked> Last Viewed</label></li><li><label><input type="checkbox" value="Linked" checked> Linked Issues</label></li><li><label><input type="checkbox" value="Orig" checked> Original estimate</label></li><li><label><input type="checkbox" value="SOrig" checked> Σ Original Estimate</label></li><li><label><input type="checkbox" value="Parent" checked> Parent</label></li><li><label><input type="checkbox" value="P" checked> Priority</label></li><li><label><input type="checkbox" value="Progress" checked> Progress</label></li><li><label><input type="checkbox" value="SProgress" checked> Σ Progress</label></li><li><label><input type="checkbox" value="Project" checked> Project</label></li><li><label><input type="checkbox" value="Rank" checked> Rank</label></li><li><label><input type="checkbox" value="Remain" checked> Remaining Estimate</label></li><li><label><input type="checkbox" value="SRemain" checked> Σ Remaining Estimate</label></li><li><label><input type="checkbox" value="Reporter" checked> Reporter</label></li><li><label><input type="checkbox" value="Resolution" checked> Resolution</label></li><li><label><input type="checkbox" value="Resolved" checked> Resolved</label></li><li><label><input type="checkbox" value="Security" checked> Security Level</label></li><li><label><input type="checkbox" value="Start" checked> Start date</label></li><li><label><input type="checkbox" value="Status" checked> Status</label></li><li><label><input type="checkbox" value="StatusCategory" checked> Status category</label></li><li><label><input type="checkbox" value="CategoryChanged" checked> Status category changed</label></li><li><label><input type="checkbox" value="Subtasks" checked> Sub-tasks</label></li><li><label><input type="checkbox" value="Team" checked> Team</label></li><li><label><input type="checkbox" value="Spent" checked> Time Spent</label></li><li><label><input type="checkbox" value="SSpent" checked> Σ Time Spent</label></li><li><label><input type="checkbox" value="Updated" checked> Updated</label></li><li><label><input type="checkbox" value="Votes" checked> Votes</label></li><li><label><input type="checkbox" value="Watchers" checked> Watchers</label></li><li><label><input type="checkbox" value="Ratio" checked> Work Ratio</label></li></ul></div>
  </div>
  <figcaption>A recreation of Jira Cloud's list view with invented data. Checkbox and Work stay put (on a phone they scroll with the rest, or they'd fill the screen); every other column has a fixed width, so the default twelve already make an 1840px table that scrolls sideways at any width, and all 46 fields a 7000px one. Its column picker is one flat list. (Jira keeps the picker's button at the far right of the header row; here it sits in the bar above.)</figcaption>
</figure>

The refactor keeps the rows, decides what each one is about, and orders the rest:

<figure class="demo" data-app="1200">
  <div class="demo-bar"><strong>After: rows with a hierarchy</strong><span class="demo-cols"><button type="button" data-cols="default">Default columns</button><button type="button" data-cols="all">All columns</button><button type="button" class="cols-btn" popovertarget="jall-cols"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12M2 8h12M2 13h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="5" cy="3" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/><circle cx="11" cy="8" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/><circle cx="7" cy="13" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/></svg> Pick…</button></span><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="jira">
      <li class="head" aria-hidden="true"><span>Issue</span><span class="sum-h">Summary</span><span class="wide">Assignee</span><span class="wide">Updated</span><span></span></li>
      <li>
        <span class="issue"><span class="key"><span class="type story" title="Story">S</span> WEB-142</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge blue">In progress</span></span></span>
        <a class="summary" href="#">Let users move between workspaces</a>
        <span class="meta"><span class="who"><span class="avatar">AR</span>Ana Rojas</span><span class="dates"><span class="created" title="Created Nov 11, 2026"><span class="label">created </span>Nov 11</span><span class="updated" title="Updated"><span class="label">updated </span>2d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-142" aria-label="More about WEB-142"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-142" hidden><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Due date</dt><dd>Dec 12, 2026</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Nov 11, 2026</dd></div><div><dt>Type</dt><dd>Story</dd></div><div><dt>Priority</dt><dd>High</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type story" title="Story">S</span> WEB-139</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge">To do</span></span></span>
        <a class="summary" href="#">Detect unused attachments</a>
        <span class="meta"><span class="who"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="dates"><span class="created" title="Created Nov 9, 2026"><span class="label">created </span>Nov 9</span><span class="updated" title="Updated"><span class="label">updated </span>5d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-139" aria-label="More about WEB-139"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-139" hidden><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Due date</dt><dd><span class="muted">None</span></dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Nov 9, 2026</dd></div><div><dt>Type</dt><dd>Story</dd></div><div><dt>Priority</dt><dd>Low</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type bug" title="Bug">B</span> WEB-131</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge blue">In review</span></span></span>
        <span class="sum"><a class="summary" href="#">Export fails for reports over 10 MB</a><span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment" hidden><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span>
        <span class="meta"><span class="who"><span class="avatar">LP</span>Lucía Paz</span><span class="dates"><span class="created" title="Created Oct 28, 2026"><span class="label">created </span>Oct 28</span><span class="updated" title="Updated"><span class="label">updated </span>1d ago</span></span><span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment" hidden><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-131" aria-label="More about WEB-131"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-131" hidden><dl><div><dt>Reporter</dt><dd>Ana Rojas</dd></div><div><dt>Due date</dt><dd>Dec 8, 2026</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Oct 28, 2026</dd></div><div><dt>Type</dt><dd>Bug</dd></div><div><dt>Priority</dt><dd>High</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type task" title="Task">T</span> WEB-127</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge green">Done</span></span></span>
        <a class="summary" href="#">Hide &quot;last updated by&quot; on public pages</a>
        <span class="meta"><span class="who"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="dates"><span class="created" title="Created Oct 20, 2026"><span class="label">created </span>Oct 20</span><span class="updated" title="Updated"><span class="label">updated </span>17d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-127" aria-label="More about WEB-127"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-127" hidden><dl><div><dt>Reporter</dt><dd>Lucía Paz</dd></div><div><dt>Due date</dt><dd><span class="muted">None</span></dd></div><div><dt>Resolution</dt><dd>Done</dd></div><div><dt>Created</dt><dd>Oct 20, 2026</dd></div><div><dt>Type</dt><dd>Task</dd></div><div><dt>Priority</dt><dd>Low</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type bug" title="Bug">B</span> WEB-125</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge blue">In progress</span></span></span>
        <a class="summary" href="#">Search ignores accents in names</a>
        <span class="meta"><span class="who"><span class="avatar">AR</span>Ana Rojas</span><span class="dates"><span class="created" title="Created Oct 18, 2026"><span class="label">created </span>Oct 18</span><span class="updated" title="Updated"><span class="label">updated </span>3d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-125" aria-label="More about WEB-125"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-125" hidden><dl><div><dt>Reporter</dt><dd>Lucía Paz</dd></div><div><dt>Due date</dt><dd>Dec 10, 2026</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Oct 18, 2026</dd></div><div><dt>Type</dt><dd>Bug</dd></div><div><dt>Priority</dt><dd>High</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type story" title="Story">S</span> WEB-122</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge">To do</span></span></span>
        <a class="summary" href="#">Dark mode for the editor</a>
        <span class="meta"><span class="who"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="dates"><span class="created" title="Created Oct 15, 2026"><span class="label">created </span>Oct 15</span><span class="updated" title="Updated"><span class="label">updated </span>6d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-122" aria-label="More about WEB-122"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-122" hidden><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Due date</dt><dd><span class="muted">None</span></dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Oct 15, 2026</dd></div><div><dt>Type</dt><dd>Story</dd></div><div><dt>Priority</dt><dd>Low</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type task" title="Task">T</span> WEB-120</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge green">Done</span></span></span>
        <a class="summary" href="#">Rotate API keys for the export service</a>
        <span class="meta"><span class="who"><span class="avatar">TV</span>Tomás Vidal</span><span class="dates"><span class="created" title="Created Oct 12, 2026"><span class="label">created </span>Oct 12</span><span class="updated" title="Updated"><span class="label">updated </span>8d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-120" aria-label="More about WEB-120"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-120" hidden><dl><div><dt>Reporter</dt><dd>Ana Rojas</dd></div><div><dt>Due date</dt><dd>Nov 30, 2026</dd></div><div><dt>Resolution</dt><dd>Done</dd></div><div><dt>Created</dt><dd>Oct 12, 2026</dd></div><div><dt>Type</dt><dd>Task</dd></div><div><dt>Priority</dt><dd>High</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type bug" title="Bug">B</span> WEB-118</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge blue">In review</span></span></span>
        <a class="summary" href="#">Comment count wrong after a merge</a>
        <span class="meta"><span class="who"><span class="avatar">LP</span>Lucía Paz</span><span class="dates"><span class="created" title="Created Oct 9, 2026"><span class="label">created </span>Oct 9</span><span class="updated" title="Updated"><span class="label">updated </span>2d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-118" aria-label="More about WEB-118"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-118" hidden><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Due date</dt><dd><span class="muted">None</span></dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Oct 9, 2026</dd></div><div><dt>Type</dt><dd>Bug</dd></div><div><dt>Priority</dt><dd>Low</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type story" title="Story">S</span> WEB-115</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge">To do</span></span></span>
        <span class="sum"><a class="summary" href="#">Pin pages to the sidebar</a><span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment" hidden><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span>
        <span class="meta"><span class="who"><span class="avatar">AR</span>Ana Rojas</span><span class="dates"><span class="created" title="Created Oct 2, 2026"><span class="label">created </span>Oct 2</span><span class="updated" title="Updated"><span class="label">updated </span>4d ago</span></span><span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment" hidden><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-115" aria-label="More about WEB-115"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-115" hidden><dl><div><dt>Reporter</dt><dd>Lucía Paz</dd></div><div><dt>Due date</dt><dd>Dec 19, 2026</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Created</dt><dd>Oct 2, 2026</dd></div><div><dt>Type</dt><dd>Story</dd></div><div><dt>Priority</dt><dd>High</dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type task" title="Task">T</span> WEB-112</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge green">Done</span></span></span>
        <a class="summary" href="#">Remove the legacy share dialog</a>
        <span class="meta"><span class="who"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="dates"><span class="created" title="Created Sep 28, 2026"><span class="label">created </span>Sep 28</span><span class="updated" title="Updated"><span class="label">updated </span>12d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-112" aria-label="More about WEB-112"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-112" hidden><dl><div><dt>Reporter</dt><dd>Ana Rojas</dd></div><div><dt>Due date</dt><dd><span class="muted">None</span></dd></div><div><dt>Resolution</dt><dd>Done</dd></div><div><dt>Created</dt><dd>Sep 28, 2026</dd></div><div><dt>Type</dt><dd>Task</dd></div><div><dt>Priority</dt><dd>Low</dd></div></dl></div>
      </li>
    </ul>
    <div class="jall" role="region" aria-label="Issues with all 46 fields; use the arrow keys for more groups" tabindex="0" hidden>
    <ul class="jall-list">
      <li class="head"><span class="card">Issue <span class="n">8</span><span class="pager"><button type="button" class="prev" aria-label="Previous group">‹</button><button type="button" class="next" aria-label="Next group">›</button></span></span><span class="pg" data-group="People">People <span class="n">5</span></span><span class="pg" data-group="Dates">Dates <span class="n">4</span></span><span class="pg" data-group="Workflow">Workflow <span class="n">4</span></span><span class="pg" data-group="Hierarchy">Hierarchy <span class="n">4</span></span><span class="pg" data-group="Release">Release <span class="n">6</span></span><span class="pg" data-group="Time tracking">Time tracking <span class="n">9</span></span><span class="pg" data-group="Details">Details <span class="n">6</span></span></li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type story" data-f="T" title="Story">S</span> WEB-142</span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge blue" data-f="Status">In progress</span></span></span><a class="summary" href="#">Let users move between workspaces</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">AR</span>Ana Rojas</span><span class="created" data-f="Created" title="Created Nov 11, 2026"><span class="k">created</span> Nov 11</span><span class="updated" data-f="Updated" title="Updated Dec 3, 2026"><span class="k">updated</span> 2d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-142" aria-label="All fields of WEB-142"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Tomás Vidal</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Tomás Vidal</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 3</span><span class="f" data-f="Votes"><span class="k">Votes</span> 4</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Dec 12</span><span class="f" data-f="Start"><span class="k">Start</span> Nov 20</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Nov 11</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Today 9:14</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge blue" title="Status category">In progress</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Dec 1</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <a href="#">WEB-100</a></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <a href="#">WEB-143</a>, <a href="#">WEB-144</a></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <a href="#">OPS-4</a>, <a href="#">OPS-6</a>, <a href="#">OPS-7</a></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.5</span><span class="f" data-f="Components"><span class="k">Components</span> Web</span><span class="f" data-f="Labels"><span class="tag">workspaces</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> 2.4</span><span class="f" data-f="Color"><span class="k">Color</span> purple</span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001b:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 40%" role="img" aria-label="40% done"></span> 40%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 1d</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 3d</span><span class="f" data-f="Remain"><span class="k">Left</span> 2d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 33%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 30%" role="img" aria-label="30% done"></span> 30%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 1d 4h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 5d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 3d 4h</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Users in several workspaces have to sign out to switch.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 2 branches</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-142" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div data-f="Team"><dt>Team</dt><dd>Web core</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Tomás Vidal</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>3</dd></div><div data-f="Votes"><dt>Votes</dt><dd>4</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd>Dec 12</dd></div><div data-f="Start"><dt>Start date</dt><dd>Nov 20</dd></div><div data-f="Created"><dt>Created</dt><dd>Nov 11</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd>Today 9:14</dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Unresolved</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge blue" title="Status category">In progress</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Dec 1</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><a href="#">WEB-100</a></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><a href="#">WEB-143</a>, <a href="#">WEB-144</a></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><a href="#">OPS-4</a>, <a href="#">OPS-6</a>, <a href="#">OPS-7</a></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.5</dd></div><div data-f="Components"><dt>Components</dt><dd>Web</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">workspaces</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd>2.4</dd></div><div data-f="Color"><dt>Issue color</dt><dd>purple</dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001b:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 40%" role="img" aria-label="40% done"></span> 40%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>1d</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>3d</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>2d</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>33%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 30%" role="img" aria-label="30% done"></span> 30%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>1d 4h</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>5d</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>3d 4h</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>Users in several workspaces have to sign out to switch.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd><span class="muted">—</span></dd></div><div data-f="Development"><dt>Development</dt><dd>2 branches</dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type story" data-f="T" title="Story">S</span> WEB-139</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge " data-f="Status">To do</span></span></span><a class="summary" href="#">Detect unused attachments</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="created" data-f="Created" title="Created Nov 9, 2026"><span class="k">created</span> Nov 9</span><span class="updated" data-f="Updated" title="Updated Nov 30, 2026"><span class="k">updated</span> 5d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-139" aria-label="All fields of WEB-139"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Tomás Vidal</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Ana Rojas</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 1</span><span class="f" data-f="Votes"><span class="k">Votes</span> 1</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Nov 9</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Yesterday</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge " title="Status category">To do</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 9</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <a href="#">OPS-5</a></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.6</span><span class="f" data-f="Components"><span class="k">Components</span> Search</span><span class="f" data-f="Labels"><span class="tag">storage</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001c:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 0m</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 2d</span><span class="f" data-f="Remain"><span class="k">Left</span> 2d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 0%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 0m</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 2d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 2d</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Flag files that no page links to any more.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> <span class="muted">—</span></span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-139" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div data-f="Team"><dt>Team</dt><dd>Platform</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Ana Rojas</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>1</dd></div><div data-f="Votes"><dt>Votes</dt><dd>1</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div data-f="Start"><dt>Start date</dt><dd><span class="muted">—</span></dd></div><div data-f="Created"><dt>Created</dt><dd>Nov 9</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd>Yesterday</dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Unresolved</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge " title="Status category">To do</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Nov 9</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><a href="#">OPS-5</a></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.6</dd></div><div data-f="Components"><dt>Components</dt><dd>Search</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">storage</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div data-f="Color"><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001c:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>0m</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>2d</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>2d</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>0%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>0m</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>2d</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>2d</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>Flag files that no page links to any more.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd><span class="muted">—</span></dd></div><div data-f="Development"><dt>Development</dt><dd><span class="muted">—</span></dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type bug" data-f="T" title="Bug">B</span> WEB-131</span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge blue" data-f="Status">In review</span></span></span><span class="sum"><a class="summary" href="#">Export fails for reports over 10 MB</a><span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment"><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span><span class="who"><span class="name" data-f="Assignee"><span class="avatar">LP</span>Lucía Paz</span><span class="created" data-f="Created" title="Created Oct 28, 2026"><span class="k">created</span> Oct 28</span><span class="updated" data-f="Updated" title="Updated Dec 4, 2026"><span class="k">updated</span> 1d ago</span><span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment"><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-131" aria-label="All fields of WEB-131"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Ana Rojas</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Lucía Paz</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 6</span><span class="f" data-f="Votes"><span class="k">Votes</span> 9</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Dec 8</span><span class="f" data-f="Start"><span class="k">Start</span> Nov 28</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 28</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Today 8:02</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge blue" title="Status category">In progress</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 28</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.4.1</span><span class="f" data-f="Components"><span class="k">Components</span> Reports</span><span class="f" data-f="Labels"><span class="tag">export</span><span class="tag">p1</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> 2.3</span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001a:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 1d 4h</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 2d</span><span class="f" data-f="Remain"><span class="k">Left</span> 4h</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 75%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 1d 4h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 2d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 4h</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">CSV export stops at 10 MB with no error.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> Chrome 141, macOS</span><span class="f" data-f="Images"><span class="k">Images</span> 1</span><span class="f" data-f="Development"><span class="k">Dev</span> 1 open PR</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> Internal</span></span></div>
        <div class="extra" id="xa-web-131" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Ana Rojas</dd></div><div data-f="Team"><dt>Team</dt><dd>Web core</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Lucía Paz</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>6</dd></div><div data-f="Votes"><dt>Votes</dt><dd>9</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd>Dec 8</dd></div><div data-f="Start"><dt>Start date</dt><dd>Nov 28</dd></div><div data-f="Created"><dt>Created</dt><dd>Oct 28</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd>Today 8:02</dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Unresolved</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge blue" title="Status category">In progress</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Nov 28</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.4.1</dd></div><div data-f="Components"><dt>Components</dt><dd>Reports</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">export</span><span class="tag">p1</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd>2.3</dd></div><div data-f="Color"><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001a:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>1d 4h</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>2d</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>4h</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>75%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>1d 4h</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>2d</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>4h</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>CSV export stops at 10 MB with no error.</dd></div><div data-f="Environment"><dt>Environment</dt><dd>Chrome 141, macOS</dd></div><div data-f="Images"><dt>Images</dt><dd>1</dd></div><div data-f="Development"><dt>Development</dt><dd>1 open PR</dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd>Internal</dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type task" data-f="T" title="Task">T</span> WEB-127</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge green" data-f="Status">Done</span></span></span><a class="summary" href="#">Hide &quot;last updated by&quot; on public pages</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="created" data-f="Created" title="Created Oct 20, 2026"><span class="k">created</span> Oct 20</span><span class="updated" data-f="Updated" title="Updated Nov 18, 2026"><span class="k">updated</span> 17d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-127" aria-label="All fields of WEB-127"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Lucía Paz</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Lucía Paz</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 2</span><span class="f" data-f="Votes"><span class="k">Votes</span> 0</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> Nov 3</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 20</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Nov 18</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Done</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> Nov 18</span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge green" title="Status category">Done</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 18</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <a href="#">WEB-90</a></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.4</span><span class="f" data-f="Components"><span class="k">Components</span> Pages</span><span class="f" data-f="Labels"><span class="tag">privacy</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001e:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 3h</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 4h</span><span class="f" data-f="Remain"><span class="k">Left</span> 0m</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 75%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 3h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 4h</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 0m</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Public pages show who last edited them.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 1 PR merged</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-127" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Lucía Paz</dd></div><div data-f="Team"><dt>Team</dt><dd>Platform</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Lucía Paz</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>2</dd></div><div data-f="Votes"><dt>Votes</dt><dd>0</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div data-f="Start"><dt>Start date</dt><dd>Nov 3</dd></div><div data-f="Created"><dt>Created</dt><dd>Oct 20</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd>Nov 18</dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Done</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd>Nov 18</dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge green" title="Status category">Done</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Nov 18</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><a href="#">WEB-90</a></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.4</dd></div><div data-f="Components"><dt>Components</dt><dd>Pages</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">privacy</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div data-f="Color"><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001e:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>3h</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>4h</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>0m</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>75%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>3h</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>4h</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>0m</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>Public pages show who last edited them.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd><span class="muted">—</span></dd></div><div data-f="Development"><dt>Development</dt><dd>1 PR merged</dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type bug" data-f="T" title="Bug">B</span> WEB-125</span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge blue" data-f="Status">In progress</span></span></span><a class="summary" href="#">Search ignores accents in names</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">AR</span>Ana Rojas</span><span class="created" data-f="Created" title="Created Oct 18, 2026"><span class="k">created</span> Oct 18</span><span class="updated" data-f="Updated" title="Updated Dec 2, 2026"><span class="k">updated</span> 3d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-125" aria-label="All fields of WEB-125"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Lucía Paz</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Lucía Paz</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 4</span><span class="f" data-f="Votes"><span class="k">Votes</span> 6</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Dec 10</span><span class="f" data-f="Start"><span class="k">Start</span> Nov 25</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 18</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Yesterday</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge blue" title="Status category">In progress</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 25</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.5</span><span class="f" data-f="Components"><span class="k">Components</span> Search</span><span class="f" data-f="Labels"><span class="tag">i18n</span><span class="tag">search</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> 2.3</span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001f:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 50%" role="img" aria-label="50% done"></span> 50%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 1d</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 2d</span><span class="f" data-f="Remain"><span class="k">Left</span> 1d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 50%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 50%" role="img" aria-label="50% done"></span> 50%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 1d</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 2d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 1d</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">&quot;Rojas&quot; finds Ana; &quot;Lucia&quot; doesn&#x27;t find Lucía.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 1 branch</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-125" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Lucía Paz</dd></div><div data-f="Team"><dt>Team</dt><dd>Web core</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Lucía Paz</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>4</dd></div><div data-f="Votes"><dt>Votes</dt><dd>6</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd>Dec 10</dd></div><div data-f="Start"><dt>Start date</dt><dd>Nov 25</dd></div><div data-f="Created"><dt>Created</dt><dd>Oct 18</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd>Yesterday</dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Unresolved</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge blue" title="Status category">In progress</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Nov 25</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.5</dd></div><div data-f="Components"><dt>Components</dt><dd>Search</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">i18n</span><span class="tag">search</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd>2.3</dd></div><div data-f="Color"><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001f:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 50%" role="img" aria-label="50% done"></span> 50%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>1d</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>2d</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>1d</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>50%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 50%" role="img" aria-label="50% done"></span> 50%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>1d</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>2d</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>1d</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>&quot;Rojas&quot; finds Ana; &quot;Lucia&quot; doesn&#x27;t find Lucía.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd><span class="muted">—</span></dd></div><div data-f="Development"><dt>Development</dt><dd>1 branch</dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type story" data-f="T" title="Story">S</span> WEB-122</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge " data-f="Status">To do</span></span></span><a class="summary" href="#">Dark mode for the editor</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="created" data-f="Created" title="Created Oct 15, 2026"><span class="k">created</span> Oct 15</span><span class="updated" data-f="Updated" title="Updated Nov 29, 2026"><span class="k">updated</span> 6d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-122" aria-label="All fields of WEB-122"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Tomás Vidal</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Tomás Vidal</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 7</span><span class="f" data-f="Votes"><span class="k">Votes</span> 12</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 15</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge " title="Status category">To do</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Oct 15</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.6</span><span class="f" data-f="Components"><span class="k">Components</span> Editor</span><span class="f" data-f="Labels"><span class="tag">theme</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> green</span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001g:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 0m</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 5d</span><span class="f" data-f="Remain"><span class="k">Left</span> 5d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 0%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 0m</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 5d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 5d</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Follow the system setting, with a toggle to override it.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> <span class="muted">—</span></span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-122" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div data-f="Team"><dt>Team</dt><dd>Platform</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Tomás Vidal</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>7</dd></div><div data-f="Votes"><dt>Votes</dt><dd>12</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div data-f="Start"><dt>Start date</dt><dd><span class="muted">—</span></dd></div><div data-f="Created"><dt>Created</dt><dd>Oct 15</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd><span class="muted">—</span></dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Unresolved</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge " title="Status category">To do</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Oct 15</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.6</dd></div><div data-f="Components"><dt>Components</dt><dd>Editor</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">theme</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div data-f="Color"><dt>Issue color</dt><dd>green</dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001g:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>0m</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>5d</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>5d</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>0%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>0m</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>5d</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>5d</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>Follow the system setting, with a toggle to override it.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd><span class="muted">—</span></dd></div><div data-f="Development"><dt>Development</dt><dd><span class="muted">—</span></dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type task" data-f="T" title="Task">T</span> WEB-120</span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge green" data-f="Status">Done</span></span></span><a class="summary" href="#">Rotate API keys for the export service</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">TV</span>Tomás Vidal</span><span class="created" data-f="Created" title="Created Oct 12, 2026"><span class="k">created</span> Oct 12</span><span class="updated" data-f="Updated" title="Updated Nov 27, 2026"><span class="k">updated</span> 8d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-120" aria-label="All fields of WEB-120"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Ana Rojas</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Ana Rojas</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 2</span><span class="f" data-f="Votes"><span class="k">Votes</span> 0</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Nov 30</span><span class="f" data-f="Start"><span class="k">Start</span> Nov 24</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 12</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Nov 27</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Done</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> Nov 27</span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge green" title="Status category">Done</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 27</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.4.1</span><span class="f" data-f="Components"><span class="k">Components</span> Reports</span><span class="f" data-f="Labels"><span class="tag">security</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001h:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 2h</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 4h</span><span class="f" data-f="Remain"><span class="k">Left</span> 0m</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 50%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 2h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 4h</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 0m</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Old keys stop working on Dec 15.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 1 PR merged</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> Internal</span></span></div>
        <div class="extra" id="xa-web-120" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Ana Rojas</dd></div><div data-f="Team"><dt>Team</dt><dd>Platform</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Ana Rojas</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>2</dd></div><div data-f="Votes"><dt>Votes</dt><dd>0</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd>Nov 30</dd></div><div data-f="Start"><dt>Start date</dt><dd>Nov 24</dd></div><div data-f="Created"><dt>Created</dt><dd>Oct 12</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd>Nov 27</dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Done</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd>Nov 27</dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge green" title="Status category">Done</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Nov 27</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.4.1</dd></div><div data-f="Components"><dt>Components</dt><dd>Reports</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">security</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div data-f="Color"><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001h:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>2h</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>4h</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>0m</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>50%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>2h</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>4h</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>0m</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>Old keys stop working on Dec 15.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd><span class="muted">—</span></dd></div><div data-f="Development"><dt>Development</dt><dd>1 PR merged</dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd>Internal</dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type bug" data-f="T" title="Bug">B</span> WEB-118</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge blue" data-f="Status">In review</span></span></span><a class="summary" href="#">Comment count wrong after a merge</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">LP</span>Lucía Paz</span><span class="created" data-f="Created" title="Created Oct 9, 2026"><span class="k">created</span> Oct 9</span><span class="updated" data-f="Updated" title="Updated Dec 3, 2026"><span class="k">updated</span> 2d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-118" aria-label="All fields of WEB-118"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Tomás Vidal</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Tomás Vidal</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 2</span><span class="f" data-f="Votes"><span class="k">Votes</span> 1</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> Nov 30</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 9</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Today 7:45</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge blue" title="Status category">In progress</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 30</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <a href="#">WEB-90</a></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.5</span><span class="f" data-f="Components"><span class="k">Components</span> Pages</span><span class="f" data-f="Labels"><span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> 2.4</span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001i:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 6h</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 1d</span><span class="f" data-f="Remain"><span class="k">Left</span> 2h</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 75%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 6h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 1d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 2h</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Merging two pages adds their counts, then counts the moved comments again.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> 2</span><span class="f" data-f="Development"><span class="k">Dev</span> 1 open PR</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-118" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div data-f="Team"><dt>Team</dt><dd>Web core</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Tomás Vidal</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>2</dd></div><div data-f="Votes"><dt>Votes</dt><dd>1</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div data-f="Start"><dt>Start date</dt><dd>Nov 30</dd></div><div data-f="Created"><dt>Created</dt><dd>Oct 9</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd>Today 7:45</dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Unresolved</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge blue" title="Status category">In progress</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Nov 30</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><a href="#">WEB-90</a></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.5</dd></div><div data-f="Components"><dt>Components</dt><dd>Pages</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="muted">—</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd>2.4</dd></div><div data-f="Color"><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001i:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>6h</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>1d</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>2h</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>75%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>6h</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>1d</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>2h</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>Merging two pages adds their counts, then counts the moved comments again.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd>2</dd></div><div data-f="Development"><dt>Development</dt><dd>1 open PR</dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type story" data-f="T" title="Story">S</span> WEB-115</span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge " data-f="Status">To do</span></span></span><span class="sum"><a class="summary" href="#">Pin pages to the sidebar</a><span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment"><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span><span class="who"><span class="name" data-f="Assignee"><span class="avatar">AR</span>Ana Rojas</span><span class="created" data-f="Created" title="Created Oct 2, 2026"><span class="k">created</span> Oct 2</span><span class="updated" data-f="Updated" title="Updated Dec 1, 2026"><span class="k">updated</span> 4d ago</span><span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment"><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-115" aria-label="All fields of WEB-115"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Lucía Paz</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Lucía Paz</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 5</span><span class="f" data-f="Votes"><span class="k">Votes</span> 15</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Dec 19</span><span class="f" data-f="Start"><span class="k">Start</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 2</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge " title="Status category">To do</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Oct 2</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <a href="#">WEB-116</a>, <a href="#">WEB-117</a></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <a href="#">OPS-9</a></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.6</span><span class="f" data-f="Components"><span class="k">Components</span> Web</span><span class="f" data-f="Labels"><span class="tag">navigation</span><span class="tag">sidebar</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> purple</span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001j:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 0m</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 3d</span><span class="f" data-f="Remain"><span class="k">Left</span> 3d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 0%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 0m</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 4d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 4d</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Waiting on the new sidebar API before this can start.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> <span class="muted">—</span></span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-115" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Lucía Paz</dd></div><div data-f="Team"><dt>Team</dt><dd>Web core</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Lucía Paz</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>5</dd></div><div data-f="Votes"><dt>Votes</dt><dd>15</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd>Dec 19</dd></div><div data-f="Start"><dt>Start date</dt><dd><span class="muted">—</span></dd></div><div data-f="Created"><dt>Created</dt><dd>Oct 2</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd><span class="muted">—</span></dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Unresolved</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge " title="Status category">To do</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Oct 2</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><a href="#">WEB-116</a>, <a href="#">WEB-117</a></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><a href="#">OPS-9</a></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.6</dd></div><div data-f="Components"><dt>Components</dt><dd>Web</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">navigation</span><span class="tag">sidebar</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div data-f="Color"><dt>Issue color</dt><dd>purple</dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001j:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>0m</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>3d</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>3d</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>0%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>0m</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>4d</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>4d</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>Waiting on the new sidebar API before this can start.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd><span class="muted">—</span></dd></div><div data-f="Development"><dt>Development</dt><dd><span class="muted">—</span></dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type task" data-f="T" title="Task">T</span> WEB-112</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge green" data-f="Status">Done</span></span></span><a class="summary" href="#">Remove the legacy share dialog</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="created" data-f="Created" title="Created Sep 28, 2026"><span class="k">created</span> Sep 28</span><span class="updated" data-f="Updated" title="Updated Nov 23, 2026"><span class="k">updated</span> 12d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-112" aria-label="All fields of WEB-112"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Ana Rojas</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Tomás Vidal</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 1</span><span class="f" data-f="Votes"><span class="k">Votes</span> 0</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> Nov 18</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Sep 28</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Nov 23</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Done</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> Nov 23</span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge green" title="Status category">Done</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 23</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.4</span><span class="f" data-f="Components"><span class="k">Components</span> Web</span><span class="f" data-f="Labels"><span class="tag">cleanup</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001k:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 1d</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 1d</span><span class="f" data-f="Remain"><span class="k">Left</span> 0m</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 100%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 1d</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 1d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 0m</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">The new dialog has covered every case since 2.2.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 1 PR merged</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-112" hidden><section data-group="People"><h4>People</h4><dl><div data-f="Reporter"><dt>Reporter</dt><dd>Ana Rojas</dd></div><div data-f="Team"><dt>Team</dt><dd>Platform</dd></div><div data-f="Creator"><dt>Creator</dt><dd>Tomás Vidal</dd></div><div data-f="Watchers"><dt>Watchers</dt><dd>1</dd></div><div data-f="Votes"><dt>Votes</dt><dd>0</dd></div></dl></section><section data-group="Dates"><h4>Dates</h4><dl><div data-f="Due"><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div data-f="Start"><dt>Start date</dt><dd>Nov 18</dd></div><div data-f="Created"><dt>Created</dt><dd>Sep 28</dd></div><div data-f="LastViewed"><dt>Last viewed</dt><dd>Nov 23</dd></div></dl></section><section data-group="Workflow"><h4>Workflow</h4><dl><div data-f="Resolution"><dt>Resolution</dt><dd>Done</dd></div><div data-f="Resolved"><dt>Resolved</dt><dd>Nov 23</dd></div><div data-f="StatusCategory"><dt>Status category</dt><dd><span class="lozenge green" title="Status category">Done</span></dd></div><div data-f="CategoryChanged"><dt>Status category changed</dt><dd>Nov 23</dd></div></dl></section><section data-group="Hierarchy"><h4>Hierarchy</h4><dl><div data-f="Parent"><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div data-f="Subtasks"><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div data-f="Project"><dt>Project</dt><dd>Web</dd></div><div data-f="Linked"><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span" data-group="Release"><h4>Release</h4><dl><div data-f="Fix"><dt>Fix versions</dt><dd>2.4</dd></div><div data-f="Components"><dt>Components</dt><dd>Web</dd></div><div data-f="Labels"><dt>Labels</dt><dd><span class="tag">cleanup</span></dd></div><div data-f="Affects"><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div data-f="Color"><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div data-f="Rank"><dt>Rank</dt><dd>0|i0001k:</dd></div></dl></section><section class="span time" data-group="Time tracking"><h4>Time tracking</h4><dl><div data-f="Progress"><dt>Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div data-f="Spent"><dt>Time spent</dt><dd>1d</dd></div><div data-f="Orig"><dt>Original estimate</dt><dd>1d</dd></div><div data-f="Remain"><dt>Remaining estimate</dt><dd>0m</dd></div><div data-f="Ratio"><dt>Work ratio</dt><dd>100%</dd></div><div data-f="SProgress"><dt>Σ Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div data-f="SSpent"><dt>Σ Time spent</dt><dd>1d</dd></div><div data-f="SOrig"><dt>Σ Original estimate</dt><dd>1d</dd></div><div data-f="SRemain"><dt>Σ Remaining estimate</dt><dd>0m</dd></div></dl></section><section class="span" data-group="Details"><h4>Details</h4><dl><div class="span" data-f="Description"><dt>Description</dt><dd>The new dialog has covered every case since 2.2.</dd></div><div data-f="Environment"><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div data-f="Images"><dt>Images</dt><dd><span class="muted">—</span></dd></div><div data-f="Development"><dt>Development</dt><dd>1 PR merged</dd></div><div data-f="Agent"><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div data-f="Security"><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
    </ul>
    </div>
    <div class="cols-pop" id="jall-cols" popover data-default="Key T P Status Assignee Updated Reporter Resolution Created Due"><div class="cols-top"><strong>Columns</strong><span class="cols-count"></span></div><ul class="cols-groups"><li><label class="grp"><input type="checkbox" data-group="Issue" checked> Issue</label><ul><li><label><input type="checkbox" value="Key" checked disabled data-n="2"> Key and summary</label></li><li><label><input type="checkbox" value="T" checked> Type</label></li><li><label><input type="checkbox" value="P" checked> Priority</label></li><li><label><input type="checkbox" value="Status" checked> Status</label></li><li><label><input type="checkbox" value="Assignee" checked> Assignee</label></li><li><label><input type="checkbox" value="Updated" checked> Updated</label></li><li><label><input type="checkbox" value="Flagged" checked> Flagged</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="People" checked> People</label><ul><li><label><input type="checkbox" value="Reporter" checked> Reporter</label></li><li><label><input type="checkbox" value="Team" checked> Team</label></li><li><label><input type="checkbox" value="Creator" checked> Creator</label></li><li><label><input type="checkbox" value="Watchers" checked> Watchers</label></li><li><label><input type="checkbox" value="Votes" checked> Votes</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Dates" checked> Dates</label><ul><li><label><input type="checkbox" value="Due" checked> Due date</label></li><li><label><input type="checkbox" value="Start" checked> Start date</label></li><li><label><input type="checkbox" value="Created" checked> Created</label></li><li><label><input type="checkbox" value="LastViewed" checked> Last viewed</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Workflow" checked> Workflow</label><ul><li><label><input type="checkbox" value="Resolution" checked> Resolution</label></li><li><label><input type="checkbox" value="Resolved" checked> Resolved</label></li><li><label><input type="checkbox" value="StatusCategory" checked> Status category</label></li><li><label><input type="checkbox" value="CategoryChanged" checked> Status category changed</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Hierarchy" checked> Hierarchy</label><ul><li><label><input type="checkbox" value="Parent" checked> Parent</label></li><li><label><input type="checkbox" value="Subtasks" checked> Sub-tasks</label></li><li><label><input type="checkbox" value="Project" checked> Project</label></li><li><label><input type="checkbox" value="Linked" checked> Linked issues</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Release" checked> Release</label><ul><li><label><input type="checkbox" value="Fix" checked> Fix versions</label></li><li><label><input type="checkbox" value="Components" checked> Components</label></li><li><label><input type="checkbox" value="Labels" checked> Labels</label></li><li><label><input type="checkbox" value="Affects" checked> Affects versions</label></li><li><label><input type="checkbox" value="Color" checked> Issue color</label></li><li><label><input type="checkbox" value="Rank" checked> Rank</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Time tracking" checked> Time tracking</label><ul><li><label><input type="checkbox" value="Progress" checked> Progress</label></li><li><label><input type="checkbox" value="Spent" checked> Time spent</label></li><li><label><input type="checkbox" value="Orig" checked> Original estimate</label></li><li><label><input type="checkbox" value="Remain" checked> Remaining estimate</label></li><li><label><input type="checkbox" value="Ratio" checked> Work ratio</label></li><li><label><input type="checkbox" value="SProgress" checked> Σ Progress</label></li><li><label><input type="checkbox" value="SSpent" checked> Σ Time spent</label></li><li><label><input type="checkbox" value="SOrig" checked> Σ Original estimate</label></li><li><label><input type="checkbox" value="SRemain" checked> Σ Remaining estimate</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Details" checked> Details</label><ul><li><label><input type="checkbox" value="Description" checked> Description</label></li><li><label><input type="checkbox" value="Environment" checked> Environment</label></li><li><label><input type="checkbox" value="Images" checked> Images</label></li><li><label><input type="checkbox" value="Development" checked> Development</label></li><li><label><input type="checkbox" value="Agent" checked> Agent sessions</label></li><li><label><input type="checkbox" value="Security" checked> Security level</label></li></ul></li></ul></div>
  </div>
  <figcaption>Default columns get a row designed for them. Wide: a table, with status under the key and the created date under the summary. Narrow: the issue column stays on the left, the summary takes the rest, and assignee and dates share a line. Very narrow: key and status on one line, then summary, then the rest. ⋯ opens the fields that didn't make the row. Turning on Flagged only adds a flag, after the summary when wide and beside ⋯ when narrow; any other set of columns (All, or your own pick) switches to the grouped layout described below.</figcaption>
</figure>

What went, and why:

- **Status moves under the key.** Key and status together say which issue and
  where it is; the summary gets the width it needs.
- **Created goes under the summary**, small and faint, as a second line of the
  issue. Updated keeps its column, relative ("2d ago"): that's the one you scan for.
- **Type and Priority** were already icons; they attach to the key and the status
  instead of each taking a column.
- **Avatars appear only when they help.** Alone in an Assignee column a name needs
  no picture; once it shares a line with the dates, the avatar marks where it starts.
- **Reporter, Due date and Resolution** answer questions about one issue, not about
  a list. They go behind ⋯, in a panel under the row, so they're one click away
  without costing every row a column. (Resolution mostly repeats Status anyway.)

#### Edge case: every column turned on

Jira lets you pick your own columns: a brand-new site offers 46, and real sites add
custom fields on top. Even the default 12 make an 1840px table in Jira's own list
view; press **All columns** on the before above to see all 46.

A row designed for the default columns can't survive that, or whatever set someone
picks. So the after above changes layout as soon as the columns aren't the default,
the flag aside (press **All columns**, or **Pick…** your own): the fields get grouped, and the
groups take turns. The nine you scan a list for stay in one card: key and type,
summary, status and priority, assignee, created and updated, and a flag when there
is one. The other 37 go into seven groups (people, dates, workflow, hierarchy,
release, time tracking, details), and each group is one page beside the card.
Created also stays with the dates, where it's read against due and start.

Jira's picker is one flat list of checkboxes. Here it has the same groups as the
pages, so a whole group goes in one click; a group with nothing picked isn't drawn
at all, one with a single field shows just that field, and ⋯ shows only what's
picked.

Sideways movement is back, but on a budget, and it still isn't a sideways scroll.
The card never moves; a page is exactly the width beside it, and ‹ › swaps one
whole group for the next, so you never line up 46 headers. A sideways wheel or
swipe slides the groups along under your fingers and leaves them where you stop. An
open row stays pinned to the top while you read through its groups. Below tablet width the pages go: the
card is the row, and ⋯ holds the groups.

</section>

<section class="example" id="ex-workday" data-tab="Workday">

### Workday: candidates in a side pane

Recruiting software is full of tables like this, used all day and often squeezed
next to something else. Workday's candidate grid opens in a pane beside the list of
job postings, so it is a narrow container on any screen. In the real one, names wrap onto two or three lines
while columns run off the right edge mid-word:

<figure class="demo" data-app="1040">
  <div class="demo-bar"><strong>Before: one column per field</strong><span class="demo-widths"></span></div>
  <div class="demo-frame wd-look">
    <div class="app-bar">49 items · All 49 selected <span class="tabs"><b>Overview</b> Experience Contact</span></div>
    <table class="classic">
      <thead><tr><th><span class="cbx">✓</span></th><th>Job<br>Application</th><th>Step / Disposition</th><th>Awaiting<br>Action</th><th>Awaiting Me</th><th>Date Applied</th><th>Resume / CV</th><th>Resume / CV Text</th><th>No<br>Show</th><th>Source</th></tr></thead>
      <tbody>
        <tr><td><span class="cbx">✓</span></td><td><a href="#">• Marta<br>Soto</a></td><td>Background Check</td><td class="n">1</td><td><span class="btn">Background</span></td><td>11/20/2026</td><td><a href="#">marta-soto.pdf</a></td><td></td><td></td><td>Career Site</td></tr>
        <tr><td><span class="cbx">✓</span></td><td><a href="#">• Diego<br>Ramírez<br>(Referral)</a></td><td>Interview</td><td class="n">1</td><td><span class="btn">Schedule</span></td><td>11/22/2026</td><td><a href="#">cv-dramirez.pdf</a></td><td></td><td></td><td>Employee Referral</td></tr>
        <tr><td><span class="cbx">✓</span></td><td><a href="#">• Sofía<br>Méndez</a></td><td>Interview</td><td class="n">1</td><td><span class="btn">Schedule</span></td><td>11/22/2026</td><td></td><td></td><td></td><td>LinkedIn</td></tr>
      </tbody>
    </table>
  </div>
  <figcaption>A recreation of Workday's candidate grid with invented data. The action you came for, "Awaiting Me", is the fifth column, and at this width it's already off screen.</figcaption>
</figure>

The row version leads with the person and puts the action on the right, where it
stays at every width:

<figure class="demo" data-app="1040">
  <div class="demo-bar"><strong>After: rows with a hierarchy</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="cands">
      <li class="head"><input class="pick" type="checkbox" checked aria-label="Select all candidates" /><span aria-hidden="true">Candidate</span><span class="wide" aria-hidden="true">Step</span><span class="wide" aria-hidden="true">Applied</span><span aria-hidden="true">Awaiting me</span><span></span></li>
      <li><input class="pick" type="checkbox" checked aria-label="Select Marta Soto" /><span class="who"><a class="name" href="#">Marta Soto</a></span><span class="meta"><span class="step">Background check</span><span class="applied"><span class="label">applied </span>Nov 20</span><span class="source">Career site</span></span><button class="action" type="button">Background</button><button class="expand" type="button" aria-expanded="false" aria-controls="x-wd-1" aria-label="More about Marta Soto"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button><div class="extra" id="x-wd-1" hidden><dl><div><dt>Date applied</dt><dd>Nov 20, 2026</dd></div><div><dt>Source</dt><dd>Career site</dd></div><div><dt>Awaiting action</dt><dd>1</dd></div><div><dt>Resume / CV</dt><dd><a href="#">marta-soto.pdf</a></dd></div><div><dt>No show</dt><dd>—</dd></div></dl></div></li>
      <li><input class="pick" type="checkbox" checked aria-label="Select Diego Ramírez" /><span class="who"><a class="name" href="#">Diego Ramírez</a><span class="badge">Referral</span></span><span class="meta"><span class="step">Interview</span><span class="applied"><span class="label">applied </span>Nov 22</span><span class="source">Employee referral</span></span><button class="action" type="button">Schedule</button><button class="expand" type="button" aria-expanded="false" aria-controls="x-wd-2" aria-label="More about Diego Ramírez"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button><div class="extra" id="x-wd-2" hidden><dl><div><dt>Date applied</dt><dd>Nov 22, 2026</dd></div><div><dt>Source</dt><dd>Employee referral</dd></div><div><dt>Awaiting action</dt><dd>1</dd></div><div><dt>Resume / CV</dt><dd><a href="#">cv-dramirez.pdf</a></dd></div><div><dt>No show</dt><dd>—</dd></div></dl></div></li>
      <li><input class="pick" type="checkbox" checked aria-label="Select Sofía Méndez" /><span class="who"><a class="name" href="#">Sofía Méndez</a></span><span class="meta"><span class="step">Interview</span><span class="applied"><span class="label">applied </span>Nov 22</span><span class="source">LinkedIn</span></span><button class="action" type="button">Schedule</button><button class="expand" type="button" aria-expanded="false" aria-controls="x-wd-3" aria-label="More about Sofía Méndez"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button><div class="extra" id="x-wd-3" hidden><dl><div><dt>Date applied</dt><dd>Nov 22, 2026</dd></div><div><dt>Source</dt><dd>LinkedIn</dd></div><div><dt>Awaiting action</dt><dd>1</dd></div><div><dt>Resume / CV</dt><dd><span class="muted">None</span></dd></div><div><dt>No show</dt><dd>—</dd></div></dl></div></li>
    </ul>
  </div>
  <figcaption>Wide: checkbox, name over source, then step, applied, and the action. Narrow: step · applied · source become line 2 and the action button stays on the right. The referral is a badge, not "(Referral)" inside the name. ⋯ opens the CV and the rest.</figcaption>
</figure>

- **The action is the point of the row.** "Awaiting me" is why a recruiter opens
  this grid, so it's a button on the right at every width, not column five.
- **Awaiting action** was always 1. A count that doesn't vary doesn't need a column.
- **Resume / CV Text** and **No show** are empty for almost everyone. They go
  behind ⋯ with the CV link.

</section>

<section class="example" id="ex-expenses" data-tab="Expense lines">

### Expense lines: two lines at every width

The card-expenses list started as an eleven-column table: select, origin, statement
close, purchase date, merchant, amount, installment, category, group, notes, actions.
Here it is, as it was:

<figure class="demo" data-app="1440">
  <div class="demo-bar"><strong>Before: eleven columns</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <table class="classic">
      <thead><tr><th></th><th>Origin</th><th>Statement close</th><th>Purchase date</th><th>Merchant</th><th>Amount CLP</th><th>Installment</th><th>Category</th><th>Group</th><th>Notes</th><th>Actions</th></tr></thead>
      <tbody>
        <tr><td><input type="checkbox" aria-label="Select" /></td><td>Credit card</td><td>Dec 25, 2026</td><td>Dec 4, 2026</td><td>Corner Café</td><td class="num">$18.400</td><td></td><td>Food</td><td>Variable</td><td>team breakfast</td><td><a href="#">Edit</a> · <a href="#">Split</a> · <a href="#">Delete</a></td></tr>
        <tr><td><input type="checkbox" aria-label="Select" /></td><td>Credit card</td><td>Dec 25, 2026</td><td>Dec 3, 2026</td><td>Airline tickets (US$412,00)</td><td class="num">$389.600</td><td>2/6</td><td>Travel</td><td>Variable</td><td>holidays</td><td><a href="#">Edit</a> · <a href="#">Split</a> · <a href="#">Delete</a></td></tr>
        <tr><td><input type="checkbox" aria-label="Select" /></td><td>Debit</td><td></td><td>Dec 2, 2026</td><td>Supermarket</td><td class="num">$64.990</td><td></td><td>Home</td><td>Fixed</td><td></td><td><a href="#">Edit</a> · <a href="#">Split</a> · <a href="#">Delete</a></td></tr>
        <tr><td><input type="checkbox" aria-label="Select" /></td><td>Credit card</td><td>Dec 25, 2026</td><td>Dec 1, 2026</td><td>Music streaming (US$11,99)</td><td class="num">$11.350</td><td></td><td>Subscriptions</td><td>Fixed</td><td></td><td><a href="#">Edit</a> · <a href="#">Split</a> · <a href="#">Delete</a></td></tr>
      </tbody>
    </table>
  </div>
  <figcaption>Every field gets a column, so every row pays for fields most rows leave empty: installment, notes, statement close.</figcaption>
</figure>

Now every row is two lines, at every width:

<figure class="demo" data-app="1440">
  <div class="demo-bar"><strong>After: expense lines</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="expenses">
      <li class="head" aria-hidden="true"><span class="h-exp">Expense</span><span class="h-amt">Amount</span></li>
      <li><span class="origin"><span class="src card">CC</span></span><span class="date">Dec 4</span><span class="pills"><span class="pill">Food</span></span><span class="vendor">Corner Café<span class="note">team breakfast</span></span><span class="amount num">$18.400</span><button class="expand" type="button" aria-expanded="false" aria-controls="x-exp-1" aria-label="More about Corner Café"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button><div class="extra" id="x-exp-1" hidden><dl><div><dt>Purchase date</dt><dd>Dec 4, 2026</dd></div><div><dt>Statement close</dt><dd>Dec 25, 2026</dd></div><div><dt>Installment</dt><dd>—</dd></div><div><dt>Original amount</dt><dd>—</dd></div><div><dt>Group</dt><dd>Variable</dd></div><div><dt>Note</dt><dd>team breakfast</dd></div><div><dt>Actions</dt><dd><a href="#">Edit</a> · <a href="#">Split</a> · <a href="#">Delete</a></dd></div></dl></div></li>
      <li><span class="origin"><span class="src card">CC</span></span><span class="date">Dec 3</span><span class="pills"><span class="pill">Travel</span></span><span class="vendor">Airline tickets<span class="note">holidays</span></span><span class="amount num"><span class="orig">US$412,00</span>$389.600<sup>2/6</sup></span><button class="expand" type="button" aria-expanded="false" aria-controls="x-exp-2" aria-label="More about Airline tickets"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button><div class="extra" id="x-exp-2" hidden><dl><div><dt>Purchase date</dt><dd>Dec 3, 2026</dd></div><div><dt>Statement close</dt><dd>Dec 25, 2026</dd></div><div><dt>Installment</dt><dd>2 of 6</dd></div><div><dt>Original amount</dt><dd>US$412,00</dd></div><div><dt>Group</dt><dd>Variable</dd></div><div><dt>Note</dt><dd>holidays</dd></div><div><dt>Actions</dt><dd><a href="#">Edit</a> · <a href="#">Split</a> · <a href="#">Delete</a></dd></div></dl></div></li>
      <li><span class="origin"><span class="src debit">DB</span></span><span class="date">Dec 2</span><span class="pills"><span class="pill">Home</span></span><span class="vendor">Supermarket</span><span class="amount num">$64.990</span><button class="expand" type="button" aria-expanded="false" aria-controls="x-exp-3" aria-label="More about Supermarket"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button><div class="extra" id="x-exp-3" hidden><dl><div><dt>Purchase date</dt><dd>Dec 2, 2026</dd></div><div><dt>Statement close</dt><dd>—</dd></div><div><dt>Installment</dt><dd>—</dd></div><div><dt>Original amount</dt><dd>—</dd></div><div><dt>Group</dt><dd>Fixed</dd></div><div><dt>Note</dt><dd><span class="muted">Add a note</span></dd></div><div><dt>Actions</dt><dd><a href="#">Edit</a> · <a href="#">Split</a> · <a href="#">Delete</a></dd></div></dl></div></li>
      <li><span class="origin"><span class="src card">CC</span></span><span class="date">Dec 1</span><span class="pills"><span class="pill">Subscriptions</span></span><span class="vendor">Music streaming</span><span class="amount num"><span class="orig">US$11,99</span>$11.350</span><button class="expand" type="button" aria-expanded="false" aria-controls="x-exp-4" aria-label="More about Music streaming"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button><div class="extra" id="x-exp-4" hidden><dl><div><dt>Purchase date</dt><dd>Dec 1, 2026</dd></div><div><dt>Statement close</dt><dd>Dec 25, 2026</dd></div><div><dt>Installment</dt><dd>—</dd></div><div><dt>Original amount</dt><dd>US$11,99</dd></div><div><dt>Group</dt><dd>Fixed</dd></div><div><dt>Note</dt><dd><span class="muted">Add a note</span></dd></div><div><dt>Actions</dt><dd><a href="#">Edit</a> · <a href="#">Split</a> · <a href="#">Delete</a></dd></div></dl></div></li>
    </ul>
  </div>
  <figcaption>Origin is an icon in a gutter, category a pill, the note follows the merchant, the installment is a superscript on the amount. Under 26rem the foreign-currency original is dropped. ⋯ opens the rest: dates, group, the note and the actions.</figcaption>
</figure>

The columns didn't disappear. They merged into the row:

- origin became an icon, and the selection checkbox appears over it on hover;
- category and group became pills;
- installment became `2/6` on the amount;
- actions and the note editor moved behind a `⋯` that opens a panel under the row;
- statement close was dropped. It's on the statement, not the line.

Other tables in nw-tracker went the same way:

- **Monthly performance** had nine columns (month, closing balance, contributions,
  P/L, % month, P/L YTD, accumulated…). Now it has no column labels at all: flows get
  arrows, the result gets ▲/▼ coloured by sign, totals are a step smaller. Narrow, each
  row becomes the period over its figures, closing first, with the result beside it.
- **Holdings at a glance** went from nine columns to seven by stacking: each period
  cell is % over P/L over that period's contributions, so the separate "day" and
  "contributions" columns disappeared. At each breakpoint a lower-priority column
  drops, and the narrowest version is name and today's value on line 1, month / year /
  total under it.
- **Mortgage payments** once had 41 columns, a spreadsheet pasted into a page. Each
  pair of currency columns became one cell (UF on top, pesos muted underneath), and
  the diagnostic columns went. Nine were left.

</section>

</div>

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

## Other tables worth refactoring

Once you start looking, the column model is everywhere. Some refactors, as line 1 /
line 2 / right side:

- **Stripe payments** already does this on a phone: amount and a status badge on
  line 1, customer and description on line 2. But that's a separate list, and only for
  phones. In a 600px browser window it's still a 14-column table, 1970px wide,
  scrolling inside a 566px box. The same row hierarchy, driven by the container's width,
  would cover both.
- **AWS EC2 instances**, 15+ columns behind a gear menu: name with a state dot /
  `t3.medium · us-east-1a · i-0abc… · public IP` / status checks and age.
- **Kubernetes pods** (`kubectl get pods -o wide`): pod name with the hash suffix
  muted / node · IP · age / ready `2/2`, with a red badge for `CrashLoopBackOff` and
  restarts only when there are any.
- **Salesforce opportunities:** name / account · owner · closes Jan 15 / amount,
  with stage as a badge.

The counter-examples are just as familiar: Gmail's inbox, GitHub's issue and pull
request lists, and Linear's issue list are all row lists with a hierarchy, and nobody
misses the column headers.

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
  what goes behind ⋯. In the Jira example: Updated keeps a column and Created moves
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

<script>
  // Examples as tabs: one example at a time, Jira first. Without JS they're all shown
  // in order. #ex-workday etc. open a tab directly.
  for (const box of document.querySelectorAll(".examples")) {
    const panels = [...box.querySelectorAll(":scope > .example")];
    const list = Object.assign(document.createElement("div"), { className: "ex-tabs" });
    list.setAttribute("role", "tablist");
    list.setAttribute("aria-label", "Examples");
    const tabs = panels.map((panel, i) => {
      const t = document.createElement("button");
      t.type = "button";
      t.id = `${panel.id}-tab`;
      t.textContent = panel.dataset.tab;
      t.setAttribute("role", "tab");
      t.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", t.id);
      panel.tabIndex = 0;
      t.addEventListener("click", () => { select(i, true); toTop(); });
      t.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (step) { select((i + step + panels.length) % panels.length, true); tabs[(i + step + panels.length) % panels.length].focus(); }
      });
      list.append(t);
      return t;
    });
    const select = (n, push) => {
      panels.forEach((p, i) => { p.hidden = i !== n; });
      tabs.forEach((t, i) => { t.setAttribute("aria-selected", String(i === n)); t.tabIndex = i === n ? 0 : -1; });
      if (push) history.replaceState(null, "", n ? `#${panels[n].id}` : location.pathname);
    };
    box.prepend(list);
    box.classList.add("tabbed");
    // The section's title and the tabs stay on top while you read an example; the
    // intro between them scrolls away. Both stick only inside the examples.
    const title = box.parentElement.querySelector(":scope > h2#examples") ?? [...box.parentElement.children].slice(0, [...box.parentElement.children].indexOf(box)).reverse().find((e) => e.tagName === "H2");
    if (title) {
      const wrap = Object.assign(document.createElement("div"), { className: "examples-wrap" });
      title.before(wrap);
      let n = title;
      while (n) { const next = n.nextElementSibling; wrap.append(n); if (n === box) break; n = next; }
      title.classList.add("ex-title");
      new ResizeObserver(() => wrap.style.setProperty("--ex-title-h", `${title.offsetHeight}px`)).observe(title);
    }
    // Switching tabs while scrolled into an example starts the new one at its top.
    const toTop = () => {
      const stuck = (title?.offsetHeight ?? 0) + list.offsetHeight;
      const y = list.parentElement.getBoundingClientRect().top + scrollY - (title?.offsetHeight ?? 0);
      if (box.getBoundingClientRect().top < stuck) scrollTo({ top: y });
    };
    const fromHash = panels.findIndex((p) => `#${p.id}` === location.hash);
    select(Math.max(fromHash, 0), false);
  }
  // Narrow windows (below the 60rem demo column): each example's "before" (its
  // heading, intro and demo) scrolls sideways in its own box, like a page that an
  // unresponsive table has pushed wide. There the buttons and the bar set the width
  // of that box's sheet: Full makes the section scroll, Phone fits it to the screen
  // and leaves the table to scroll in its frame.
  const narrowMQ = matchMedia("(max-width: 62.5rem)");
  for (const ex of document.querySelectorAll(".example")) {
    const first = ex.querySelector(":scope > figure.demo");
    if (!first) continue;
    const kids = [...ex.children].slice(0, [...ex.children].indexOf(first) + 1);
    const page = Object.assign(document.createElement("div"), { className: "bp bp-before" });
    const sheet = Object.assign(document.createElement("div"), { className: "bp-sheet" });
    kids[0].before(page);
    page.append(sheet);
    sheet.append(...kids);
    const note = Object.assign(document.createElement("p"), {
      className: "bp-note",
      textContent: "On a phone, an unresponsive table costs you one of two things: the whole page scrolls sideways (Full), or the table is squashed into the screen and scrolls on its own (Phone).",
    });
    (sheet.querySelector(":scope > h3") ?? sheet.firstChild).after(note);
    // The "afters" get a box too, just around the demo, so their buttons can also
    // go wider than the screen (Full is the app's width there, not the table's).
    for (const fig of ex.querySelectorAll(":scope > figure.demo")) {
      const box = Object.assign(document.createElement("div"), { className: "bp" });
      const inner = Object.assign(document.createElement("div"), { className: "bp-sheet" });
      fig.before(box);
      box.append(inner);
      inner.append(fig);
    }
  }
  // Width presets, and a drag bar on each frame's right edge. The frame sits in a
  // stage that holds the width; the buttons follow it, dragged or not. Every demo
  // starts at Full: the app's own content width in a 1440px window (data-app on the
  // figure: 1200px beside a sidebar, 1440px for top-nav apps, less for a side pane).
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Phones and touch screens get the presets only: no bar, so no tug either.
  const touch = matchMedia("(max-width: 30rem), (hover: none) and (pointer: coarse)");
  for (const demo of document.querySelectorAll(".demo")) {
    const frame = demo.querySelector(".demo-frame");
    const bar = demo.querySelector(".demo-widths");
    const appW = Number(demo.dataset.app) || 960;
    const stage = Object.assign(document.createElement("div"), { className: "demo-stage full" });
    stage.style.setProperty("--app-w", `${appW}px`);
    frame.before(stage);
    const drag = Object.assign(document.createElement("div"), { className: "demo-drag", tabIndex: 0 });
    drag.setAttribute("role", "separator");
    drag.setAttribute("aria-orientation", "vertical");
    drag.setAttribute("aria-label", "Frame width: drag, or use the arrow keys");
    stage.append(frame, drag);
    // In a narrow window a "before" sizes its sheet instead (see above).
    const page = demo.closest(".bp");
    const sheet = page?.firstElementChild;
    const narrow = () => !!page && narrowMQ.matches;
    const before = page?.classList.contains("bp-before");
    const box = () => (narrow() ? sheet : stage);
    // On a phone Full has no cap: the sheet grows to the whole table (at least the
    // app's width), so the table never scrolls in its frame and the section does.
    // On a desktop Full is the app's width, within the window.
    let fitW = appW;
    const fit = () => {
      sheet.style.setProperty("--sheet-w", `${appW}px`);
      const edges = frame.offsetWidth - frame.clientWidth; // borders (and a scrollbar)
      fitW = before ? Math.max(appW, Math.ceil(frame.scrollWidth + edges)) : appW;
      sheet.style.setProperty("--sheet-w", `${fitW}px`);
    };
    let atFull = true;
    const fullW = () => (narrow() ? fitW : Math.min(appW, innerWidth - 2.5 * rem()));
    // A narrower width tells the "Scroll →" hint (it waits to see if you scroll).
    const shrunk = (from) => { if (box().offsetWidth < from) frame.dispatchEvent(new Event("demo-shrunk")); };
    // The tug runs until the reader touches this demo's bar or buttons, and only
    // while the bar is on screen.
    let tug = !calm;
    const stopTug = () => { tug = false; stage.classList.remove("tug", "paused"); };
    new IntersectionObserver(([e]) => {
      if (!tug || touch.matches) return stage.classList.remove("tug", "paused");
      stage.classList.add("tug");
      stage.classList.toggle("paused", !e.isIntersecting);
    }).observe(drag);
    const presets = [[`Full (${appW})`, ""], ["Tablet", "34rem"], ["Phone", "22rem"]];
    const set = (width) => {
      atFull = width === "";
      if (narrow()) {
        // Phone fits the sheet to the screen: no sideways scroll but the table's.
        if (atFull) fit();
        else sheet.style.setProperty("--sheet-w", width === "22rem" ? "100%" : width);
        stage.style.width = stage.style.marginLeft = "";
        stage.classList.add("full");
        return;
      }
      sheet?.style.removeProperty("--sheet-w");
      stage.style.width = width;
      stage.classList.toggle("full", width === "");
      stage.style.marginLeft = "";
    };
    narrowMQ.addEventListener("change", () => set(""));
    set("");
    const buttons = presets.map(([label, width]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => {
        stopTug();
        const from = box().offsetWidth;
        set(width);
        shrunk(from);
      });
      bar.append(b);
      return b;
    });
    // An "after" fits any width, so its Full is a ceiling: "Full (max 1200)". A
    // before's Full is the app's width, except in a narrow window, where it's the
    // whole table (see fit) and says just "Full".
    const isAfter = /^After/.test(demo.querySelector(".demo-bar strong")?.textContent ?? "");
    const label = () => {
      buttons[0].textContent = isAfter ? `Full (max ${appW})` : narrowMQ.matches ? "Full" : presets[0][0];
    };
    narrowMQ.addEventListener("change", label);
    label();
    // Dragging: the right edge follows the pointer and the left edge stays put,
    // until the right edge reaches the window's margin; wider than that grows to
    // the left. Never past the app's width or the window.
    const resizeTo = (right, left) => {
      const margin = 1.25 * rem();
      const w = Math.round(Math.min(fullW(), Math.max(15 * rem(), right - left)));
      const l = Math.max(margin, Math.min(left, innerWidth - margin - w));
      stage.classList.remove("full");
      stage.style.width = `${w}px`;
      stage.style.marginLeft = `${l - stage.parentElement.getBoundingClientRect().left}px`;
    };
    // In a narrow window the bar is the sheet's edge: it widens or narrows the
    // sheet, and held near the screen's edge it scrolls the section along.
    const sheetTo = (w) => {
      atFull = false;
      sheet.style.setProperty("--sheet-w", `${Math.round(Math.min(fitW, Math.max(15 * rem(), w)))}px`);
    };
    drag.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      stopTug();
      drag.setPointerCapture(e.pointerId);
      drag.classList.add("dragging");
      document.documentElement.classList.add("demo-dragging");
      const r = stage.getBoundingClientRect();
      const from = box().offsetWidth;
      let x = e.clientX;
      let raf = 0;
      let move;
      if (narrow()) {
        // Only the scrolling the drag does counts: the box also scrolls back on its
        // own when the sheet narrows, and counting that would shrink it to nothing.
        const startX = e.clientX;
        let carried = 0;
        const apply = () => sheetTo(from + (x - startX) + carried);
        const edge = 2 * rem();
        const tick = () => {
          const step = x > innerWidth - edge ? 8 : x < edge ? -8 : 0;
          if (step) {
            const before = page.scrollLeft;
            page.scrollLeft += step;
            carried += page.scrollLeft - before;
          }
          apply();
          raf = requestAnimationFrame(tick);
        };
        move = (ev) => { x = ev.clientX; apply(); };
        raf = requestAnimationFrame(tick);
      } else {
        const grab = e.clientX - r.right;
        move = (ev) => resizeTo(ev.clientX - grab, r.left);
      }
      const up = () => {
        cancelAnimationFrame(raf);
        drag.classList.remove("dragging");
        document.documentElement.classList.remove("demo-dragging");
        drag.removeEventListener("pointermove", move);
        drag.removeEventListener("pointerup", up);
        drag.removeEventListener("pointercancel", up);
        shrunk(from);
      };
      drag.addEventListener("pointermove", move);
      drag.addEventListener("pointerup", up);
      drag.addEventListener("pointercancel", up);
    });
    drag.addEventListener("keydown", (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key] * (e.shiftKey ? 80 : 16);
      if (!step) return;
      e.preventDefault();
      stopTug();
      const from = box().offsetWidth;
      if (narrow()) sheetTo(from + step);
      else {
        const r = stage.getBoundingClientRect();
        resizeTo(r.right + step, r.left);
      }
      shrunk(from);
    });
    // A width that matches a preset (within 1px) presses it; any other presses none
    // and shows the size.
    const now = Object.assign(document.createElement("span"), { className: "now" });
    bar.append(now);
    const sync = () => {
      const w = box().offsetWidth;
      const phone = narrow() ? page.clientWidth - 2.5 * rem() : 22 * rem();
      const targets = [fullW(), 34 * rem(), phone];
      let pressed = !narrow() && stage.classList.contains("full") ? 0 : -1;
      targets.forEach((t, i) => { if (pressed < 0 && Math.abs(w - t) <= 1) pressed = i; });
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === pressed)));
      now.textContent = pressed < 0 ? `${w}px` : "";
      drag.setAttribute("aria-valuenow", String(w));
      drag.setAttribute("aria-valuetext", `${w}px wide`);
    };
    const ro = new ResizeObserver(sync);
    ro.observe(stage);
    if (sheet) {
      ro.observe(sheet);
      // Full follows the table: when columns are turned on or off, and when a
      // hidden tab is first shown (its table had no width before).
      const refit = () => { if (narrow() && atFull) { fit(); sync(); } };
      demo.addEventListener("change", () => requestAnimationFrame(refit));
      demo.addEventListener("click", (e) => { if (e.target.closest("[data-cols]")) requestAnimationFrame(refit); });
      const table = frame.querySelector("table");
      if (table) new ResizeObserver(() => { if (table.offsetWidth) requestAnimationFrame(refit); }).observe(table);
    }
  }
  // A bouncing "Scroll →" on a "before" table, only once the reader has narrowed it
  // until it overflows and then left it 10s without scrolling. Scrolling hides it.
  for (const frame of document.querySelectorAll(".demo-frame")) {
    if (!frame.querySelector(":scope > table")) continue;
    const nudge = document.createElement("span");
    nudge.className = "scroll-nudge";
    nudge.setAttribute("aria-hidden", "true");
    nudge.textContent = "Scroll →";
    nudge.hidden = true;
    frame.append(nudge);
    let timer;
    const overflows = () => frame.scrollWidth > frame.clientWidth + 1;
    frame.addEventListener("demo-shrunk", () => {
      clearTimeout(timer);
      nudge.hidden = true;
      timer = setTimeout(() => { nudge.hidden = !overflows(); }, 10000);
    });
    frame.addEventListener("scroll", () => {
      if (Math.abs(frame.scrollLeft) < 4) return;
      clearTimeout(timer);
      nudge.hidden = true;
    }, { passive: true });
    new ResizeObserver(() => { if (!overflows()) nudge.hidden = true; }).observe(frame);
  }
  // ⋯ opens the panel with the fields left out of the list.
  // Row checkboxes with a select-all in the header (Workday's list starts with all selected).
  for (const list of document.querySelectorAll(".cands")) {
    const all = list.querySelector(".head .pick");
    const rows = [...list.querySelectorAll("li:not(.head) .pick")];
    all?.addEventListener("change", () => rows.forEach((r) => (r.checked = all.checked)));
    for (const r of rows)
      r.addEventListener("change", () => {
        const n = rows.filter((x) => x.checked).length;
        all.checked = n === rows.length;
        all.indeterminate = n > 0 && n < rows.length;
      });
  }
  for (const btn of document.querySelectorAll(".expand")) {
    btn.addEventListener("click", () => {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      // Group names stick just under the open row, so they need its height.
      if (open && panel.closest(".jall")) {
        const li = btn.closest("li");
        li.style.setProperty("--row-h", `${li.querySelector(".card").offsetHeight}px`);
      }
    });
  }
  // Columns: Default / All in the bar, and Pick… for one field at a time. The before
  // shows or hides real columns. The after keeps its designed rows for the default set
  // and switches to the grouped list for any other; there a group with nothing picked
  // isn't drawn (no page, no ⋯ section), and ⋯ shows only what's picked.
  for (const demo of document.querySelectorAll(".demo:has(.cols-pop)")) {
    const pop = demo.querySelector(".cols-pop");
    const frame = demo.querySelector(".demo-frame");
    const btn = demo.querySelector(".cols-btn");
    const presets = [...demo.querySelectorAll("[data-cols]")];
    const fields = [...pop.querySelectorAll("input[value]")];
    const groups = [...pop.querySelectorAll("input[data-group]")];
    const defaults = new Set(pop.dataset.default.split(" "));
    const rows = frame.querySelector(":scope > ul.jira");
    const sc = frame.querySelector(".jall");
    const set = (all) => {
      for (const f of fields) f.checked = f.disabled || all || defaults.has(f.value);
    };
    const apply = () => {
      for (const f of fields) {
        for (const el of frame.querySelectorAll(`[data-f="${f.value}"]`)) el.hidden = !f.checked;
      }
      const isDefault = fields.every((f) => f.checked === (f.disabled || defaults.has(f.value)));
      const isAll = fields.every((f) => f.checked);
      presets[0].setAttribute("aria-pressed", String(isDefault));
      presets[1].setAttribute("aria-pressed", String(isAll));
      const picked = fields.reduce((n, f) => n + (f.checked ? Number(f.dataset.n || 1) : 0), 0);
      pop.querySelector(".cols-count").textContent = `${picked} of 46`;
      if (!sc) return;
      let pages = 0;
      for (const g of groups) {
        const items = [...g.closest("li").querySelectorAll("input[value]")];
        const on = items.filter((i) => i.checked).length;
        g.checked = on === items.length;
        g.indeterminate = on > 0 && on < items.length;
        const name = g.dataset.group;
        if (name === "Issue") {
          sc.querySelector(".head .card .n").textContent = on + 1; // key and summary are two fields
          continue;
        }
        for (const el of sc.querySelectorAll(`[data-group="${name}"]`)) el.hidden = on === 0;
        sc.querySelector(`.head .pg[data-group="${name}"] .n`).textContent = on;
        if (on) pages++;
      }
      const list = sc.querySelector(".jall-list");
      list.style.setProperty("--groups", Math.max(pages, 1));
      list.classList.toggle("no-pages", pages === 0);
      // Nothing outside the card picked: no ⋯ either.
      for (const b of sc.querySelectorAll(".expand")) {
        b.hidden = pages === 0;
        if (pages === 0 && b.getAttribute("aria-expanded") === "true") b.click();
      }
      // The designed rows take the default set, with or without the flag: the flag
      // has its own spot on the row, so turning it on changes nothing else.
      const fitsRows = fields.every((f) => f.value === "Flagged" || f.checked === (f.disabled || defaults.has(f.value)));
      rows.hidden = !fitsRows;
      sc.hidden = fitsRows;
      sc.dispatchEvent(new Event("jall-change"));
    };
    for (const g of groups) {
      g.addEventListener("change", () => {
        for (const i of g.closest("li").querySelectorAll("input[value]:not(:disabled)")) i.checked = g.checked;
        apply();
      });
    }
    for (const f of fields) f.addEventListener("change", apply);
    presets.forEach((b, i) => b.addEventListener("click", () => { set(i === 1); apply(); }));
    // The picker sits in the top layer (the frame scrolls), placed under its button.
    pop.addEventListener("toggle", (e) => {
      if (e.newState !== "open") return;
      const r = btn.getBoundingClientRect();
      pop.style.top = `${r.bottom + 6}px`;
      pop.style.left = `${Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8))}px`;
    });
    addEventListener("scroll", () => pop.matches(":popover-open") && pop.hidePopover(), { passive: true });
    set(false);
    apply();
  }
  // ‹ › on the grouped list: no scroll box, the pages slide (--at, in pages). The
  // buttons and arrow keys move a whole page; a sideways wheel or swipe follows the
  // fingers and stops where they stop, no snapping. Tabbing to a field on a page
  // that's out of view brings it in.
  for (const sc of document.querySelectorAll(".jall")) {
    const list = sc.querySelector(".jall-list");
    const prev = sc.querySelector(".prev");
    const next = sc.querySelector(".next");
    let at = 0;
    const pages = () => [...sc.querySelectorAll(".head .pg")].filter((p) => !p.hidden && p.offsetWidth);
    const pageW = () => pages()[0]?.offsetWidth || 1;
    const perScreen = () => {
      const p = pages()[0];
      if (!p) return 0;
      return Math.max(1, Math.round((sc.clientWidth - sc.querySelector(".head .card").offsetWidth) / p.offsetWidth));
    };
    const go = (to, glide = true) => {
      const last = Math.max(0, pages().length - perScreen());
      at = Math.max(0, Math.min(to, last));
      list.classList.toggle("sliding", !glide);
      list.style.setProperty("--at", at);
      prev.disabled = at < 0.01;
      next.disabled = at > last - 0.01;
    };
    const step = (dir) => go(dir < 0 ? Math.ceil(at - 0.01) - 1 : Math.floor(at + 0.01) + 1);
    prev.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    sc.addEventListener("keydown", (e) => {
      if (e.target !== sc) return;
      if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else return;
      e.preventDefault();
    });
    sc.addEventListener("wheel", (e) => {
      if (!pages().length || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const px = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      go(at + px / pageW(), false);
    }, { passive: false });
    let drag = null;
    sc.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") drag = { x: e.clientX, at };
    });
    sc.addEventListener("pointermove", (e) => {
      if (drag) go(drag.at - (e.clientX - drag.x) / pageW(), false);
    });
    const end = () => { drag = null; };
    sc.addEventListener("pointerup", end);
    sc.addEventListener("pointercancel", end);
    sc.addEventListener("focusin", (e) => {
      const pg = e.target.closest("li:not(.head) .pg");
      if (!pg) return;
      const i = [...pg.parentElement.querySelectorAll(".pg:not([hidden])")].indexOf(pg);
      if (i < at - 0.01 || i + 1 > at + perScreen() + 0.01) go(i);
    });
    sc.addEventListener("jall-change", () => go(at));
    new ResizeObserver(() => {
      go(at);
      for (const li of sc.querySelectorAll("li:has(> .extra:not([hidden]))")) {
        li.style.setProperty("--row-h", `${li.querySelector(".card").offsetHeight}px`);
      }
    }).observe(sc);
    go(0);
  }
</script>
