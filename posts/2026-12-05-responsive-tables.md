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

## Example: a Jira issues table

Here's the issues table from Jira, the kind that also gets embedded in a Confluence
page or a ticket's description. That's a narrow container even on a wide monitor.
Use the buttons, or drag the frame's corner.

<figure class="demo">
  <div class="demo-bar"><strong>Before: one column per field</strong><span class="demo-widths"></span></div>
  <div class="demo-frame jira-look">
    <table class="classic">
      <thead><tr><th>Key</th><th>Summary</th><th>T</th><th>Created</th><th>Updated</th><th>Assignee</th><th>Reporter</th><th>P</th><th>Status</th><th>Resolution</th><th>Linked issues</th></tr></thead>
      <tbody>
        <tr><td><a href="#">WEB-142</a></td><td><a href="#">Let users move between workspaces</a></td><td><span class="type story">S</span></td><td>Nov 11, 2026</td><td>Dec 3, 2026</td><td>Ana Rojas</td><td>Tomás Vidal</td><td><span class="prio high" title="High priority" role="img"></span></td><td><span class="lozenge blue">In progress</span></td><td>Unresolved</td><td><a href="#">OPS-4</a>, <a href="#">OPS-6</a>, <a href="#">OPS-7</a></td></tr>
        <tr><td><a href="#">WEB-139</a></td><td><a href="#">Detect unused attachments</a></td><td><span class="type story">S</span></td><td>Nov 9, 2026</td><td>Nov 30, 2026</td><td>Unassigned</td><td>Tomás Vidal</td><td><span class="prio low" title="Low priority" role="img"></span></td><td><span class="lozenge">To do</span></td><td>Unresolved</td><td><a href="#">OPS-5</a></td></tr>
        <tr><td><a href="#">WEB-131</a></td><td><a href="#">Export fails for reports over 10 MB</a></td><td><span class="type bug">B</span></td><td>Oct 28, 2026</td><td>Dec 4, 2026</td><td>Lucía Paz</td><td>Ana Rojas</td><td><span class="prio high" title="High priority" role="img"></span></td><td><span class="lozenge blue">In review</span></td><td>Unresolved</td><td></td></tr>
        <tr><td><a href="#">WEB-127</a></td><td><a href="#">Hide "last updated by" on public pages</a></td><td><span class="type task">T</span></td><td>Oct 20, 2026</td><td>Nov 18, 2026</td><td>Unassigned</td><td>Lucía Paz</td><td><span class="prio low" title="Low priority" role="img"></span></td><td><span class="lozenge green">Done</span></td><td>Done</td><td></td></tr>
      </tbody>
    </table>
  </div>
  <figcaption>At narrow widths it either squeezes every column or scrolls sideways. Atlassian's own tracker has open reports of both.</figcaption>
</figure>

The refactor keeps the rows, decides what each one is about, and orders the rest:

<figure class="demo">
  <div class="demo-bar"><strong>After: rows with a hierarchy</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="jira">
      <li class="head" aria-hidden="true"><span>Issue</span><span>Summary</span><span>Assignee</span><span>Updated</span><span></span></li>
      <li>
        <span class="issue"><span class="key"><span class="type story" title="Story">S</span> WEB-142</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge blue">In progress</span></span></span>
        <a class="summary" href="#">Let users move between workspaces</a>
        <span class="meta"><span class="who"><span class="avatar">AR</span>Ana Rojas</span><span class="dates"><span class="created" title="Created Nov 11, 2026"><span class="label">created </span>Nov 11</span><span class="updated" title="Updated"><span class="label">updated </span>2d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-142" aria-label="More about WEB-142"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-142" hidden><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Created</dt><dd>Nov 11, 2026</dd></div><div><dt>Type</dt><dd>Story</dd></div><div><dt>Priority</dt><dd>High</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Linked issues</dt><dd><a href="#">OPS-4</a>, <a href="#">OPS-6</a>, <a href="#">OPS-7</a></dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type story" title="Story">S</span> WEB-139</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge">To do</span></span></span>
        <a class="summary" href="#">Detect unused attachments</a>
        <span class="meta"><span class="who"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="dates"><span class="created" title="Created Nov 9, 2026"><span class="label">created </span>Nov 9</span><span class="updated" title="Updated"><span class="label">updated </span>5d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-139" aria-label="More about WEB-139"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-139" hidden><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Created</dt><dd>Nov 9, 2026</dd></div><div><dt>Type</dt><dd>Story</dd></div><div><dt>Priority</dt><dd>Low</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Linked issues</dt><dd><a href="#">OPS-5</a></dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type bug" title="Bug">B</span> WEB-131</span><span class="status"><span class="prio high" title="High priority" role="img"></span><span class="lozenge blue">In review</span></span></span>
        <a class="summary" href="#">Export fails for reports over 10 MB</a>
        <span class="meta"><span class="who"><span class="avatar">LP</span>Lucía Paz</span><span class="dates"><span class="created" title="Created Oct 28, 2026"><span class="label">created </span>Oct 28</span><span class="updated" title="Updated"><span class="label">updated </span>1d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-131" aria-label="More about WEB-131"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-131" hidden><dl><div><dt>Reporter</dt><dd>Ana Rojas</dd></div><div><dt>Created</dt><dd>Oct 28, 2026</dd></div><div><dt>Type</dt><dd>Bug</dd></div><div><dt>Priority</dt><dd>High</dd></div><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Linked issues</dt><dd><span class="muted">None</span></dd></div></dl></div>
      </li>
      <li>
        <span class="issue"><span class="key"><span class="type task" title="Task">T</span> WEB-127</span><span class="status"><span class="prio low" title="Low priority" role="img"></span><span class="lozenge green">Done</span></span></span>
        <a class="summary" href="#">Hide "last updated by" on public pages</a>
        <span class="meta"><span class="who"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="dates"><span class="created" title="Created Oct 20, 2026"><span class="label">created </span>Oct 20</span><span class="updated" title="Updated"><span class="label">updated </span>17d ago</span></span></span>
        <button class="expand" type="button" aria-expanded="false" aria-controls="x-web-127" aria-label="More about WEB-127"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button>
        <div class="extra" id="x-web-127" hidden><dl><div><dt>Reporter</dt><dd>Lucía Paz</dd></div><div><dt>Created</dt><dd>Oct 20, 2026</dd></div><div><dt>Type</dt><dd>Task</dd></div><div><dt>Priority</dt><dd>Low</dd></div><div><dt>Resolution</dt><dd>Done</dd></div><div><dt>Linked issues</dt><dd><span class="muted">None</span></dd></div></dl></div>
      </li>
    </ul>
  </div>
  <figcaption>Wide: a table, with status under the key and the created date under the summary. Narrow: the issue column stays on the left, the summary takes the rest, and assignee and dates share a line (with an avatar, now that the name isn't alone). Very narrow: key and status on one line, then summary, then the rest. ⋯ opens the fields that didn't make the list.</figcaption>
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
- **Reporter, Resolution and Linked issues** answer questions about one issue, not
  about a list. They go behind ⋯, in a panel under the row, so they're one click away
  without costing every row a column. (Resolution mostly repeats Status anyway.)

### Edge case: every column turned on

Jira lets you pick your own columns: a brand-new site offers 46, and real sites add
custom fields on top. Even the default 12 make an 1840px table in Jira's own list
view. Turn them all on and no hierarchy fits in one row.

So the fields get grouped, and the groups take turns. The eight you scan a list
for stay in one pinned card: key and type, summary, status and priority, assignee,
updated, and a flag when there is one. The other 38 go into seven groups (people,
dates, workflow, hierarchy, release, time tracking, details), and each group is one
page beside the card. Jira's column picker is one flat list of 46 checkboxes; here
it has the same groups, so turning off a whole group is one click.

<figure class="demo">
  <div class="demo-bar"><strong>After: all 46 fields, grouped</strong><span class="demo-widths"></span></div>
  <div class="demo-frame free">
    <div class="jall" role="region" aria-label="Issues with all 46 fields; use the arrow keys for more groups" tabindex="0">
    <ul class="jall-list">
      <li class="head"><span class="card">Issue <span class="n">8</span><button type="button" class="cols-btn" popovertarget="jall-cols" aria-label="Choose columns"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12M2 8h12M2 13h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="5" cy="3" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/><circle cx="11" cy="8" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/><circle cx="7" cy="13" r="1.6" fill="Canvas" stroke="currentColor" stroke-width="1.3"/></svg></button><span class="pager"><button type="button" class="prev" aria-label="Previous group">‹</button><button type="button" class="next" aria-label="Next group">›</button></span></span><span class="pg" data-group="People">People <span class="n">5</span></span><span class="pg" data-group="Dates">Dates <span class="n">4</span></span><span class="pg" data-group="Workflow">Workflow <span class="n">4</span></span><span class="pg" data-group="Hierarchy">Hierarchy <span class="n">4</span></span><span class="pg" data-group="Release">Release <span class="n">6</span></span><span class="pg" data-group="Time tracking">Time tracking <span class="n">9</span></span><span class="pg" data-group="Details">Details <span class="n">6</span></span></li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type story" data-f="T" title="Story">S</span> WEB-142</span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge blue" data-f="Status">In progress</span></span></span><a class="summary" href="#">Let users move between workspaces</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">AR</span>Ana Rojas</span><span class="updated" data-f="Updated" title="Updated Dec 3, 2026"><span class="k">updated</span> 2d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-142" aria-label="All fields of WEB-142"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Tomás Vidal</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Tomás Vidal</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 3</span><span class="f" data-f="Votes"><span class="k">Votes</span> 4</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Dec 12</span><span class="f" data-f="Start"><span class="k">Start</span> Nov 20</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Nov 11</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Today 9:14</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge blue" title="Status category">In progress</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Dec 1</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <a href="#">WEB-100</a></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <a href="#">WEB-143</a>, <a href="#">WEB-144</a></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <a href="#">OPS-4</a>, <a href="#">OPS-6</a>, <a href="#">OPS-7</a></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.5</span><span class="f" data-f="Components"><span class="k">Components</span> Web</span><span class="f" data-f="Labels"><span class="tag">workspaces</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> 2.4</span><span class="f" data-f="Color"><span class="k">Color</span> purple</span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001b:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 40%" role="img" aria-label="40% done"></span> 40%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 1d</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 3d</span><span class="f" data-f="Remain"><span class="k">Left</span> 2d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 33%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 30%" role="img" aria-label="30% done"></span> 30%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 1d 4h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 5d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 3d 4h</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Users in several workspaces have to sign out to switch.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 2 branches</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-142" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Team</dt><dd>Web core</dd></div><div><dt>Creator</dt><dd>Tomás Vidal</dd></div><div><dt>Watchers</dt><dd>3</dd></div><div><dt>Votes</dt><dd>4</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd>Dec 12</dd></div><div><dt>Start date</dt><dd>Nov 20</dd></div><div><dt>Created</dt><dd>Nov 11</dd></div><div><dt>Last viewed</dt><dd>Today 9:14</dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div><dt>Status category</dt><dd><span class="lozenge blue" title="Status category">In progress</span></dd></div><div><dt>Status category changed</dt><dd>Dec 1</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><a href="#">WEB-100</a></dd></div><div><dt>Sub-tasks</dt><dd><a href="#">WEB-143</a>, <a href="#">WEB-144</a></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><a href="#">OPS-4</a>, <a href="#">OPS-6</a>, <a href="#">OPS-7</a></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.5</dd></div><div><dt>Components</dt><dd>Web</dd></div><div><dt>Labels</dt><dd><span class="tag">workspaces</span></dd></div><div><dt>Affects versions</dt><dd>2.4</dd></div><div><dt>Issue color</dt><dd>purple</dd></div><div><dt>Rank</dt><dd>0|i0001b:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 40%" role="img" aria-label="40% done"></span> 40%</dd></div><div><dt>Time spent</dt><dd>1d</dd></div><div><dt>Original estimate</dt><dd>3d</dd></div><div><dt>Remaining estimate</dt><dd>2d</dd></div><div><dt>Work ratio</dt><dd>33%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 30%" role="img" aria-label="30% done"></span> 30%</dd></div><div><dt>Σ Time spent</dt><dd>1d 4h</dd></div><div><dt>Σ Original estimate</dt><dd>5d</dd></div><div><dt>Σ Remaining estimate</dt><dd>3d 4h</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>Users in several workspaces have to sign out to switch.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd><span class="muted">—</span></dd></div><div><dt>Development</dt><dd>2 branches</dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type story" data-f="T" title="Story">S</span> WEB-139</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge " data-f="Status">To do</span></span></span><a class="summary" href="#">Detect unused attachments</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="updated" data-f="Updated" title="Updated Nov 30, 2026"><span class="k">updated</span> 5d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-139" aria-label="All fields of WEB-139"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Tomás Vidal</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Ana Rojas</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 1</span><span class="f" data-f="Votes"><span class="k">Votes</span> 1</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Nov 9</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Yesterday</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge " title="Status category">To do</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 9</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <a href="#">OPS-5</a></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.6</span><span class="f" data-f="Components"><span class="k">Components</span> Search</span><span class="f" data-f="Labels"><span class="tag">storage</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001c:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 0m</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 2d</span><span class="f" data-f="Remain"><span class="k">Left</span> 2d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 0%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 0m</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 2d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 2d</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Flag files that no page links to any more.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> <span class="muted">—</span></span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-139" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Team</dt><dd>Platform</dd></div><div><dt>Creator</dt><dd>Ana Rojas</dd></div><div><dt>Watchers</dt><dd>1</dd></div><div><dt>Votes</dt><dd>1</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div><dt>Start date</dt><dd><span class="muted">—</span></dd></div><div><dt>Created</dt><dd>Nov 9</dd></div><div><dt>Last viewed</dt><dd>Yesterday</dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div><dt>Status category</dt><dd><span class="lozenge " title="Status category">To do</span></dd></div><div><dt>Status category changed</dt><dd>Nov 9</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><a href="#">OPS-5</a></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.6</dd></div><div><dt>Components</dt><dd>Search</dd></div><div><dt>Labels</dt><dd><span class="tag">storage</span></dd></div><div><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div><dt>Rank</dt><dd>0|i0001c:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div><dt>Time spent</dt><dd>0m</dd></div><div><dt>Original estimate</dt><dd>2d</dd></div><div><dt>Remaining estimate</dt><dd>2d</dd></div><div><dt>Work ratio</dt><dd>0%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div><dt>Σ Time spent</dt><dd>0m</dd></div><div><dt>Σ Original estimate</dt><dd>2d</dd></div><div><dt>Σ Remaining estimate</dt><dd>2d</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>Flag files that no page links to any more.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd><span class="muted">—</span></dd></div><div><dt>Development</dt><dd><span class="muted">—</span></dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type bug" data-f="T" title="Bug">B</span> WEB-131<span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment"><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge blue" data-f="Status">In review</span></span></span><a class="summary" href="#">Export fails for reports over 10 MB</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">LP</span>Lucía Paz</span><span class="updated" data-f="Updated" title="Updated Dec 4, 2026"><span class="k">updated</span> 1d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-131" aria-label="All fields of WEB-131"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Ana Rojas</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Lucía Paz</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 6</span><span class="f" data-f="Votes"><span class="k">Votes</span> 9</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Dec 8</span><span class="f" data-f="Start"><span class="k">Start</span> Nov 28</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 28</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Today 8:02</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge blue" title="Status category">In progress</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 28</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.4.1</span><span class="f" data-f="Components"><span class="k">Components</span> Reports</span><span class="f" data-f="Labels"><span class="tag">export</span><span class="tag">p1</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> 2.3</span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001a:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 1d 4h</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 2d</span><span class="f" data-f="Remain"><span class="k">Left</span> 4h</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 75%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 1d 4h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 2d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 4h</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">CSV export stops at 10 MB with no error.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> Chrome 141, macOS</span><span class="f" data-f="Images"><span class="k">Images</span> 1</span><span class="f" data-f="Development"><span class="k">Dev</span> 1 open PR</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> Internal</span></span></div>
        <div class="extra" id="xa-web-131" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Ana Rojas</dd></div><div><dt>Team</dt><dd>Web core</dd></div><div><dt>Creator</dt><dd>Lucía Paz</dd></div><div><dt>Watchers</dt><dd>6</dd></div><div><dt>Votes</dt><dd>9</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd>Dec 8</dd></div><div><dt>Start date</dt><dd>Nov 28</dd></div><div><dt>Created</dt><dd>Oct 28</dd></div><div><dt>Last viewed</dt><dd>Today 8:02</dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div><dt>Status category</dt><dd><span class="lozenge blue" title="Status category">In progress</span></dd></div><div><dt>Status category changed</dt><dd>Nov 28</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.4.1</dd></div><div><dt>Components</dt><dd>Reports</dd></div><div><dt>Labels</dt><dd><span class="tag">export</span><span class="tag">p1</span></dd></div><div><dt>Affects versions</dt><dd>2.3</dd></div><div><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div><dt>Rank</dt><dd>0|i0001a:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</dd></div><div><dt>Time spent</dt><dd>1d 4h</dd></div><div><dt>Original estimate</dt><dd>2d</dd></div><div><dt>Remaining estimate</dt><dd>4h</dd></div><div><dt>Work ratio</dt><dd>75%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</dd></div><div><dt>Σ Time spent</dt><dd>1d 4h</dd></div><div><dt>Σ Original estimate</dt><dd>2d</dd></div><div><dt>Σ Remaining estimate</dt><dd>4h</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>CSV export stops at 10 MB with no error.</dd></div><div><dt>Environment</dt><dd>Chrome 141, macOS</dd></div><div><dt>Images</dt><dd>1</dd></div><div><dt>Development</dt><dd>1 open PR</dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd>Internal</dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type task" data-f="T" title="Task">T</span> WEB-127</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge green" data-f="Status">Done</span></span></span><a class="summary" href="#">Hide &quot;last updated by&quot; on public pages</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="updated" data-f="Updated" title="Updated Nov 18, 2026"><span class="k">updated</span> 17d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-127" aria-label="All fields of WEB-127"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Lucía Paz</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Lucía Paz</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 2</span><span class="f" data-f="Votes"><span class="k">Votes</span> 0</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> Nov 3</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 20</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Nov 18</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Done</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> Nov 18</span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge green" title="Status category">Done</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 18</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <a href="#">WEB-90</a></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.4</span><span class="f" data-f="Components"><span class="k">Components</span> Pages</span><span class="f" data-f="Labels"><span class="tag">privacy</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001e:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 3h</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 4h</span><span class="f" data-f="Remain"><span class="k">Left</span> 0m</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 75%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 3h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 4h</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 0m</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Public pages show who last edited them.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 1 PR merged</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-127" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Lucía Paz</dd></div><div><dt>Team</dt><dd>Platform</dd></div><div><dt>Creator</dt><dd>Lucía Paz</dd></div><div><dt>Watchers</dt><dd>2</dd></div><div><dt>Votes</dt><dd>0</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div><dt>Start date</dt><dd>Nov 3</dd></div><div><dt>Created</dt><dd>Oct 20</dd></div><div><dt>Last viewed</dt><dd>Nov 18</dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Done</dd></div><div><dt>Resolved</dt><dd>Nov 18</dd></div><div><dt>Status category</dt><dd><span class="lozenge green" title="Status category">Done</span></dd></div><div><dt>Status category changed</dt><dd>Nov 18</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><a href="#">WEB-90</a></dd></div><div><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.4</dd></div><div><dt>Components</dt><dd>Pages</dd></div><div><dt>Labels</dt><dd><span class="tag">privacy</span></dd></div><div><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div><dt>Rank</dt><dd>0|i0001e:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div><dt>Time spent</dt><dd>3h</dd></div><div><dt>Original estimate</dt><dd>4h</dd></div><div><dt>Remaining estimate</dt><dd>0m</dd></div><div><dt>Work ratio</dt><dd>75%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div><dt>Σ Time spent</dt><dd>3h</dd></div><div><dt>Σ Original estimate</dt><dd>4h</dd></div><div><dt>Σ Remaining estimate</dt><dd>0m</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>Public pages show who last edited them.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd><span class="muted">—</span></dd></div><div><dt>Development</dt><dd>1 PR merged</dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type bug" data-f="T" title="Bug">B</span> WEB-125</span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge blue" data-f="Status">In progress</span></span></span><a class="summary" href="#">Search ignores accents in names</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">AR</span>Ana Rojas</span><span class="updated" data-f="Updated" title="Updated Dec 2, 2026"><span class="k">updated</span> 3d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-125" aria-label="All fields of WEB-125"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Lucía Paz</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Lucía Paz</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 4</span><span class="f" data-f="Votes"><span class="k">Votes</span> 6</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Dec 10</span><span class="f" data-f="Start"><span class="k">Start</span> Nov 25</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 18</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Yesterday</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge blue" title="Status category">In progress</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 25</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.5</span><span class="f" data-f="Components"><span class="k">Components</span> Search</span><span class="f" data-f="Labels"><span class="tag">i18n</span><span class="tag">search</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> 2.3</span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001f:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 50%" role="img" aria-label="50% done"></span> 50%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 1d</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 2d</span><span class="f" data-f="Remain"><span class="k">Left</span> 1d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 50%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 50%" role="img" aria-label="50% done"></span> 50%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 1d</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 2d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 1d</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">&quot;Rojas&quot; finds Ana; &quot;Lucia&quot; doesn&#x27;t find Lucía.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 1 branch</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-125" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Lucía Paz</dd></div><div><dt>Team</dt><dd>Web core</dd></div><div><dt>Creator</dt><dd>Lucía Paz</dd></div><div><dt>Watchers</dt><dd>4</dd></div><div><dt>Votes</dt><dd>6</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd>Dec 10</dd></div><div><dt>Start date</dt><dd>Nov 25</dd></div><div><dt>Created</dt><dd>Oct 18</dd></div><div><dt>Last viewed</dt><dd>Yesterday</dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div><dt>Status category</dt><dd><span class="lozenge blue" title="Status category">In progress</span></dd></div><div><dt>Status category changed</dt><dd>Nov 25</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.5</dd></div><div><dt>Components</dt><dd>Search</dd></div><div><dt>Labels</dt><dd><span class="tag">i18n</span><span class="tag">search</span></dd></div><div><dt>Affects versions</dt><dd>2.3</dd></div><div><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div><dt>Rank</dt><dd>0|i0001f:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 50%" role="img" aria-label="50% done"></span> 50%</dd></div><div><dt>Time spent</dt><dd>1d</dd></div><div><dt>Original estimate</dt><dd>2d</dd></div><div><dt>Remaining estimate</dt><dd>1d</dd></div><div><dt>Work ratio</dt><dd>50%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 50%" role="img" aria-label="50% done"></span> 50%</dd></div><div><dt>Σ Time spent</dt><dd>1d</dd></div><div><dt>Σ Original estimate</dt><dd>2d</dd></div><div><dt>Σ Remaining estimate</dt><dd>1d</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>&quot;Rojas&quot; finds Ana; &quot;Lucia&quot; doesn&#x27;t find Lucía.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd><span class="muted">—</span></dd></div><div><dt>Development</dt><dd>1 branch</dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type story" data-f="T" title="Story">S</span> WEB-122</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge " data-f="Status">To do</span></span></span><a class="summary" href="#">Dark mode for the editor</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="updated" data-f="Updated" title="Updated Nov 29, 2026"><span class="k">updated</span> 6d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-122" aria-label="All fields of WEB-122"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Tomás Vidal</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Tomás Vidal</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 7</span><span class="f" data-f="Votes"><span class="k">Votes</span> 12</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 15</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge " title="Status category">To do</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Oct 15</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.6</span><span class="f" data-f="Components"><span class="k">Components</span> Editor</span><span class="f" data-f="Labels"><span class="tag">theme</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> green</span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001g:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 0m</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 5d</span><span class="f" data-f="Remain"><span class="k">Left</span> 5d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 0%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 0m</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 5d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 5d</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Follow the system setting, with a toggle to override it.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> <span class="muted">—</span></span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-122" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Team</dt><dd>Platform</dd></div><div><dt>Creator</dt><dd>Tomás Vidal</dd></div><div><dt>Watchers</dt><dd>7</dd></div><div><dt>Votes</dt><dd>12</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div><dt>Start date</dt><dd><span class="muted">—</span></dd></div><div><dt>Created</dt><dd>Oct 15</dd></div><div><dt>Last viewed</dt><dd><span class="muted">—</span></dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div><dt>Status category</dt><dd><span class="lozenge " title="Status category">To do</span></dd></div><div><dt>Status category changed</dt><dd>Oct 15</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.6</dd></div><div><dt>Components</dt><dd>Editor</dd></div><div><dt>Labels</dt><dd><span class="tag">theme</span></dd></div><div><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div><dt>Issue color</dt><dd>green</dd></div><div><dt>Rank</dt><dd>0|i0001g:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div><dt>Time spent</dt><dd>0m</dd></div><div><dt>Original estimate</dt><dd>5d</dd></div><div><dt>Remaining estimate</dt><dd>5d</dd></div><div><dt>Work ratio</dt><dd>0%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div><dt>Σ Time spent</dt><dd>0m</dd></div><div><dt>Σ Original estimate</dt><dd>5d</dd></div><div><dt>Σ Remaining estimate</dt><dd>5d</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>Follow the system setting, with a toggle to override it.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd><span class="muted">—</span></dd></div><div><dt>Development</dt><dd><span class="muted">—</span></dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type task" data-f="T" title="Task">T</span> WEB-120</span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge green" data-f="Status">Done</span></span></span><a class="summary" href="#">Rotate API keys for the export service</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">TV</span>Tomás Vidal</span><span class="updated" data-f="Updated" title="Updated Nov 27, 2026"><span class="k">updated</span> 8d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-120" aria-label="All fields of WEB-120"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Ana Rojas</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Ana Rojas</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 2</span><span class="f" data-f="Votes"><span class="k">Votes</span> 0</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Nov 30</span><span class="f" data-f="Start"><span class="k">Start</span> Nov 24</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 12</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Nov 27</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Done</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> Nov 27</span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge green" title="Status category">Done</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 27</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.4.1</span><span class="f" data-f="Components"><span class="k">Components</span> Reports</span><span class="f" data-f="Labels"><span class="tag">security</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001h:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 2h</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 4h</span><span class="f" data-f="Remain"><span class="k">Left</span> 0m</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 50%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 2h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 4h</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 0m</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Old keys stop working on Dec 15.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 1 PR merged</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> Internal</span></span></div>
        <div class="extra" id="xa-web-120" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Ana Rojas</dd></div><div><dt>Team</dt><dd>Platform</dd></div><div><dt>Creator</dt><dd>Ana Rojas</dd></div><div><dt>Watchers</dt><dd>2</dd></div><div><dt>Votes</dt><dd>0</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd>Nov 30</dd></div><div><dt>Start date</dt><dd>Nov 24</dd></div><div><dt>Created</dt><dd>Oct 12</dd></div><div><dt>Last viewed</dt><dd>Nov 27</dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Done</dd></div><div><dt>Resolved</dt><dd>Nov 27</dd></div><div><dt>Status category</dt><dd><span class="lozenge green" title="Status category">Done</span></dd></div><div><dt>Status category changed</dt><dd>Nov 27</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.4.1</dd></div><div><dt>Components</dt><dd>Reports</dd></div><div><dt>Labels</dt><dd><span class="tag">security</span></dd></div><div><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div><dt>Rank</dt><dd>0|i0001h:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div><dt>Time spent</dt><dd>2h</dd></div><div><dt>Original estimate</dt><dd>4h</dd></div><div><dt>Remaining estimate</dt><dd>0m</dd></div><div><dt>Work ratio</dt><dd>50%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div><dt>Σ Time spent</dt><dd>2h</dd></div><div><dt>Σ Original estimate</dt><dd>4h</dd></div><div><dt>Σ Remaining estimate</dt><dd>0m</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>Old keys stop working on Dec 15.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd><span class="muted">—</span></dd></div><div><dt>Development</dt><dd>1 PR merged</dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd>Internal</dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type bug" data-f="T" title="Bug">B</span> WEB-118</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge blue" data-f="Status">In review</span></span></span><a class="summary" href="#">Comment count wrong after a merge</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">LP</span>Lucía Paz</span><span class="updated" data-f="Updated" title="Updated Dec 3, 2026"><span class="k">updated</span> 2d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-118" aria-label="All fields of WEB-118"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Tomás Vidal</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Tomás Vidal</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 2</span><span class="f" data-f="Votes"><span class="k">Votes</span> 1</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> Nov 30</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 9</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Today 7:45</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge blue" title="Status category">In progress</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 30</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <a href="#">WEB-90</a></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.5</span><span class="f" data-f="Components"><span class="k">Components</span> Pages</span><span class="f" data-f="Labels"><span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> 2.4</span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001i:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 6h</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 1d</span><span class="f" data-f="Remain"><span class="k">Left</span> 2h</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 75%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 6h</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 1d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 2h</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Merging two pages adds their counts, then counts the moved comments again.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> 2</span><span class="f" data-f="Development"><span class="k">Dev</span> 1 open PR</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-118" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Tomás Vidal</dd></div><div><dt>Team</dt><dd>Web core</dd></div><div><dt>Creator</dt><dd>Tomás Vidal</dd></div><div><dt>Watchers</dt><dd>2</dd></div><div><dt>Votes</dt><dd>1</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div><dt>Start date</dt><dd>Nov 30</dd></div><div><dt>Created</dt><dd>Oct 9</dd></div><div><dt>Last viewed</dt><dd>Today 7:45</dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div><dt>Status category</dt><dd><span class="lozenge blue" title="Status category">In progress</span></dd></div><div><dt>Status category changed</dt><dd>Nov 30</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><a href="#">WEB-90</a></dd></div><div><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.5</dd></div><div><dt>Components</dt><dd>Pages</dd></div><div><dt>Labels</dt><dd><span class="muted">—</span></dd></div><div><dt>Affects versions</dt><dd>2.4</dd></div><div><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div><dt>Rank</dt><dd>0|i0001i:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</dd></div><div><dt>Time spent</dt><dd>6h</dd></div><div><dt>Original estimate</dt><dd>1d</dd></div><div><dt>Remaining estimate</dt><dd>2h</dd></div><div><dt>Work ratio</dt><dd>75%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 75%" role="img" aria-label="75% done"></span> 75%</dd></div><div><dt>Σ Time spent</dt><dd>6h</dd></div><div><dt>Σ Original estimate</dt><dd>1d</dd></div><div><dt>Σ Remaining estimate</dt><dd>2h</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>Merging two pages adds their counts, then counts the moved comments again.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd>2</dd></div><div><dt>Development</dt><dd>1 open PR</dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type story" data-f="T" title="Story">S</span> WEB-115<span class="flagged" data-f="Flagged" role="img" aria-label="Flagged: Impediment" title="Flagged: Impediment"><svg class="ico flag" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 2.5h8l-2 3 2 3H4z" fill="currentColor"/></svg></span></span><span class="status"><span class="prio high" data-f="P" title="High priority" role="img" aria-label="High priority"></span><span class="lozenge " data-f="Status">To do</span></span></span><a class="summary" href="#">Pin pages to the sidebar</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar">AR</span>Ana Rojas</span><span class="updated" data-f="Updated" title="Updated Dec 1, 2026"><span class="k">updated</span> 4d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-115" aria-label="All fields of WEB-115"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Lucía Paz</span><span class="f" data-f="Team"><span class="k">Team</span> Web core</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Lucía Paz</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 5</span><span class="f" data-f="Votes"><span class="k">Votes</span> 15</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> Dec 19</span><span class="f" data-f="Start"><span class="k">Start</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Oct 2</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Unresolved</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge " title="Status category">To do</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Oct 2</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <a href="#">WEB-116</a>, <a href="#">WEB-117</a></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <a href="#">OPS-9</a></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.6</span><span class="f" data-f="Components"><span class="k">Components</span> Web</span><span class="f" data-f="Labels"><span class="tag">navigation</span><span class="tag">sidebar</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> purple</span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001j:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 0m</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 3d</span><span class="f" data-f="Remain"><span class="k">Left</span> 3d</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 0%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 0m</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 4d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 4d</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">Waiting on the new sidebar API before this can start.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> <span class="muted">—</span></span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-115" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Lucía Paz</dd></div><div><dt>Team</dt><dd>Web core</dd></div><div><dt>Creator</dt><dd>Lucía Paz</dd></div><div><dt>Watchers</dt><dd>5</dd></div><div><dt>Votes</dt><dd>15</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd>Dec 19</dd></div><div><dt>Start date</dt><dd><span class="muted">—</span></dd></div><div><dt>Created</dt><dd>Oct 2</dd></div><div><dt>Last viewed</dt><dd><span class="muted">—</span></dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Unresolved</dd></div><div><dt>Resolved</dt><dd><span class="muted">—</span></dd></div><div><dt>Status category</dt><dd><span class="lozenge " title="Status category">To do</span></dd></div><div><dt>Status category changed</dt><dd>Oct 2</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div><dt>Sub-tasks</dt><dd><a href="#">WEB-116</a>, <a href="#">WEB-117</a></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><a href="#">OPS-9</a></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.6</dd></div><div><dt>Components</dt><dd>Web</dd></div><div><dt>Labels</dt><dd><span class="tag">navigation</span><span class="tag">sidebar</span></dd></div><div><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div><dt>Issue color</dt><dd>purple</dd></div><div><dt>Rank</dt><dd>0|i0001j:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div><dt>Time spent</dt><dd>0m</dd></div><div><dt>Original estimate</dt><dd>3d</dd></div><div><dt>Remaining estimate</dt><dd>3d</dd></div><div><dt>Work ratio</dt><dd>0%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 0%" role="img" aria-label="0% done"></span> 0%</dd></div><div><dt>Σ Time spent</dt><dd>0m</dd></div><div><dt>Σ Original estimate</dt><dd>4d</dd></div><div><dt>Σ Remaining estimate</dt><dd>4d</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>Waiting on the new sidebar API before this can start.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd><span class="muted">—</span></dd></div><div><dt>Development</dt><dd><span class="muted">—</span></dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
      <li>
        <div class="card"><span class="top"><span class="key"><span class="type task" data-f="T" title="Task">T</span> WEB-112</span><span class="status"><span class="prio low" data-f="P" title="Low priority" role="img" aria-label="Low priority"></span><span class="lozenge green" data-f="Status">Done</span></span></span><a class="summary" href="#">Remove the legacy share dialog</a><span class="who"><span class="name" data-f="Assignee"><span class="avatar none">?</span><span class="muted">Unassigned</span></span><span class="updated" data-f="Updated" title="Updated Nov 23, 2026"><span class="k">updated</span> 12d ago</span></span><button class="expand" type="button" aria-expanded="false" aria-controls="xa-web-112" aria-label="All fields of WEB-112"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg></button></div>
        <div class="pg" data-group="People"><span class="l1"><span class="f" data-f="Reporter"><span class="k">Reporter</span> Ana Rojas</span><span class="f" data-f="Team"><span class="k">Team</span> Platform</span></span><span class="l2"><span class="f" data-f="Creator"><span class="k">Creator</span> Tomás Vidal</span><span class="f" data-f="Watchers"><span class="k">Watchers</span> 1</span><span class="f" data-f="Votes"><span class="k">Votes</span> 0</span></span></div><div class="pg" data-group="Dates"><span class="l1"><span class="f" data-f="Due"><span class="k">Due</span> <span class="muted">—</span></span><span class="f" data-f="Start"><span class="k">Start</span> Nov 18</span></span><span class="l2"><span class="f" data-f="Created"><span class="k">Created</span> Sep 28</span><span class="f" data-f="LastViewed"><span class="k" title="Last viewed" role="img" aria-label="Last viewed"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg></span> Nov 23</span></span></div><div class="pg" data-group="Workflow"><span class="l1"><span class="f" data-f="Resolution"><span class="k">Resolution</span> Done</span><span class="f" data-f="Resolved"><span class="k">Resolved</span> Nov 23</span></span><span class="l2"><span class="f" data-f="StatusCategory"><span class="lozenge green" title="Status category">Done</span></span><span class="f" data-f="CategoryChanged"><span class="k">changed</span> Nov 23</span></span></div><div class="pg" data-group="Hierarchy"><span class="l1"><span class="f" data-f="Parent"><span class="k">Parent</span> <span class="muted">—</span></span><span class="f" data-f="Subtasks"><span class="k">Sub-tasks</span> <span class="muted">—</span></span></span><span class="l2"><span class="f" data-f="Project"><span class="k">Project</span> Web</span><span class="f" data-f="Linked"><span class="k">Linked</span> <span class="muted">—</span></span></span></div><div class="pg" data-group="Release"><span class="l1"><span class="f" data-f="Fix"><span class="k">Fix</span> 2.4</span><span class="f" data-f="Components"><span class="k">Components</span> Web</span><span class="f" data-f="Labels"><span class="tag">cleanup</span></span></span><span class="l2"><span class="f" data-f="Affects"><span class="k">Affects</span> <span class="muted">—</span></span><span class="f" data-f="Color"><span class="k">Color</span> <span class="muted">—</span></span><span class="f" data-f="Rank"><span class="k">Rank</span> 0|i0001k:</span></span></div><div class="pg" data-group="Time tracking"><span class="l1"><span class="f" data-f="Progress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="Spent"><span class="k">Spent</span> 1d</span><span class="f" data-f="Orig"><span class="k">Estimate</span> 1d</span><span class="f" data-f="Remain"><span class="k">Left</span> 0m</span><span class="f" data-f="Ratio"><span class="k">Ratio</span> 100%</span></span><span class="l2"><span class="f" data-f="SProgress"><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</span><span class="f" data-f="SSpent"><span class="k">Σ spent</span> 1d</span><span class="f" data-f="SOrig"><span class="k">Σ estimate</span> 1d</span><span class="f" data-f="SRemain"><span class="k">Σ left</span> 0m</span></span></div><div class="pg" data-group="Details"><span class="l1"><span class="f desc" data-f="Description">The new dialog has covered every case since 2.2.</span></span><span class="l2"><span class="f" data-f="Environment"><span class="k">Env</span> <span class="muted">—</span></span><span class="f" data-f="Images"><span class="k">Images</span> <span class="muted">—</span></span><span class="f" data-f="Development"><span class="k">Dev</span> 1 PR merged</span><span class="f" data-f="Agent"><span class="k">Agents</span> <span class="muted">—</span></span><span class="f" data-f="Security"><span class="k">Security</span> <span class="muted">—</span></span></span></div>
        <div class="extra" id="xa-web-112" hidden><section><h4>People</h4><dl><div><dt>Reporter</dt><dd>Ana Rojas</dd></div><div><dt>Team</dt><dd>Platform</dd></div><div><dt>Creator</dt><dd>Tomás Vidal</dd></div><div><dt>Watchers</dt><dd>1</dd></div><div><dt>Votes</dt><dd>0</dd></div></dl></section><section><h4>Dates</h4><dl><div><dt>Due date</dt><dd><span class="muted">—</span></dd></div><div><dt>Start date</dt><dd>Nov 18</dd></div><div><dt>Created</dt><dd>Sep 28</dd></div><div><dt>Last viewed</dt><dd>Nov 23</dd></div></dl></section><section><h4>Workflow</h4><dl><div><dt>Resolution</dt><dd>Done</dd></div><div><dt>Resolved</dt><dd>Nov 23</dd></div><div><dt>Status category</dt><dd><span class="lozenge green" title="Status category">Done</span></dd></div><div><dt>Status category changed</dt><dd>Nov 23</dd></div></dl></section><section><h4>Hierarchy</h4><dl><div><dt>Parent</dt><dd><span class="muted">—</span></dd></div><div><dt>Sub-tasks</dt><dd><span class="muted">—</span></dd></div><div><dt>Project</dt><dd>Web</dd></div><div><dt>Linked issues</dt><dd><span class="muted">—</span></dd></div></dl></section><section class="span"><h4>Release</h4><dl><div><dt>Fix versions</dt><dd>2.4</dd></div><div><dt>Components</dt><dd>Web</dd></div><div><dt>Labels</dt><dd><span class="tag">cleanup</span></dd></div><div><dt>Affects versions</dt><dd><span class="muted">—</span></dd></div><div><dt>Issue color</dt><dd><span class="muted">—</span></dd></div><div><dt>Rank</dt><dd>0|i0001k:</dd></div></dl></section><section class="span time"><h4>Time tracking</h4><dl><div><dt>Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div><dt>Time spent</dt><dd>1d</dd></div><div><dt>Original estimate</dt><dd>1d</dd></div><div><dt>Remaining estimate</dt><dd>0m</dd></div><div><dt>Work ratio</dt><dd>100%</dd></div><div><dt>Σ Progress</dt><dd><span class="bar" style="--p: 100%" role="img" aria-label="100% done"></span> 100%</dd></div><div><dt>Σ Time spent</dt><dd>1d</dd></div><div><dt>Σ Original estimate</dt><dd>1d</dd></div><div><dt>Σ Remaining estimate</dt><dd>0m</dd></div></dl></section><section class="span"><h4>Details</h4><dl><div class="span"><dt>Description</dt><dd>The new dialog has covered every case since 2.2.</dd></div><div><dt>Environment</dt><dd><span class="muted">—</span></dd></div><div><dt>Images</dt><dd><span class="muted">—</span></dd></div><div><dt>Development</dt><dd>1 PR merged</dd></div><div><dt>Agent sessions</dt><dd><span class="muted">—</span></dd></div><div><dt>Security level</dt><dd><span class="muted">—</span></dd></div></dl></section></div>
      </li>
    </ul>
    </div>
    <div class="cols-pop" id="jall-cols" popover><div class="cols-top"><strong>Columns</strong><span class="cols-count"></span><button type="button" data-preset="default">Jira default</button><button type="button" data-preset="all">All</button></div><ul class="cols-groups"><li><label class="grp"><input type="checkbox" data-group="Issue" checked> Issue</label><ul><li><label><input type="checkbox" value="Key" checked disabled> Key and summary</label></li><li><label><input type="checkbox" value="T" checked> Type</label></li><li><label><input type="checkbox" value="P" checked> Priority</label></li><li><label><input type="checkbox" value="Status" checked> Status</label></li><li><label><input type="checkbox" value="Assignee" checked> Assignee</label></li><li><label><input type="checkbox" value="Updated" checked> Updated</label></li><li><label><input type="checkbox" value="Flagged" checked> Flagged</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="People" checked> People</label><ul><li><label><input type="checkbox" value="Reporter" checked> Reporter</label></li><li><label><input type="checkbox" value="Team" checked> Team</label></li><li><label><input type="checkbox" value="Creator" checked> Creator</label></li><li><label><input type="checkbox" value="Watchers" checked> Watchers</label></li><li><label><input type="checkbox" value="Votes" checked> Votes</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Dates" checked> Dates</label><ul><li><label><input type="checkbox" value="Due" checked> Due date</label></li><li><label><input type="checkbox" value="Start" checked> Start date</label></li><li><label><input type="checkbox" value="Created" checked> Created</label></li><li><label><input type="checkbox" value="LastViewed" checked> Last viewed</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Workflow" checked> Workflow</label><ul><li><label><input type="checkbox" value="Resolution" checked> Resolution</label></li><li><label><input type="checkbox" value="Resolved" checked> Resolved</label></li><li><label><input type="checkbox" value="StatusCategory" checked> Status category</label></li><li><label><input type="checkbox" value="CategoryChanged" checked> Status category changed</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Hierarchy" checked> Hierarchy</label><ul><li><label><input type="checkbox" value="Parent" checked> Parent</label></li><li><label><input type="checkbox" value="Subtasks" checked> Sub-tasks</label></li><li><label><input type="checkbox" value="Project" checked> Project</label></li><li><label><input type="checkbox" value="Linked" checked> Linked issues</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Release" checked> Release</label><ul><li><label><input type="checkbox" value="Fix" checked> Fix versions</label></li><li><label><input type="checkbox" value="Components" checked> Components</label></li><li><label><input type="checkbox" value="Labels" checked> Labels</label></li><li><label><input type="checkbox" value="Affects" checked> Affects versions</label></li><li><label><input type="checkbox" value="Color" checked> Issue color</label></li><li><label><input type="checkbox" value="Rank" checked> Rank</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Time tracking" checked> Time tracking</label><ul><li><label><input type="checkbox" value="Progress" checked> Progress</label></li><li><label><input type="checkbox" value="Spent" checked> Time spent</label></li><li><label><input type="checkbox" value="Orig" checked> Original estimate</label></li><li><label><input type="checkbox" value="Remain" checked> Remaining estimate</label></li><li><label><input type="checkbox" value="Ratio" checked> Work ratio</label></li><li><label><input type="checkbox" value="SProgress" checked> Σ Progress</label></li><li><label><input type="checkbox" value="SSpent" checked> Σ Time spent</label></li><li><label><input type="checkbox" value="SOrig" checked> Σ Original estimate</label></li><li><label><input type="checkbox" value="SRemain" checked> Σ Remaining estimate</label></li></ul></li><li><label class="grp"><input type="checkbox" data-group="Details" checked> Details</label><ul><li><label><input type="checkbox" value="Description" checked> Description</label></li><li><label><input type="checkbox" value="Environment" checked> Environment</label></li><li><label><input type="checkbox" value="Images" checked> Images</label></li><li><label><input type="checkbox" value="Development" checked> Development</label></li><li><label><input type="checkbox" value="Agent" checked> Agent sessions</label></li><li><label><input type="checkbox" value="Security" checked> Security level</label></li></ul></li></ul></div>
  </div>
  <figcaption>Wide: the card on the left holds the eight fields you scan for. The other 38 come in seven groups, one or two per screen: ‹ › (or a sideways swipe) slides every row a whole group at a time. Each group is two lines: the fields you look for, then the rest, smaller. Labels only where the value needs one: an eye for last viewed, pills for status category and labels, a flag on the card only when the issue is flagged. The column picker is Jira's list, grouped the same way; a group with nothing ticked drops its page. ⋯ opens every group for one issue, and the row sticks to the top of the screen until you're past them. Narrow: no pages, just the card; the groups live behind ⋯.</figcaption>
</figure>

Sideways movement is back, but on a budget, and it still isn't a scroll box. The
card never moves; a page is exactly the width beside it, and ‹ › swaps one whole
group for the next, so you never see half a column or line up 46 headers. With
nothing scrolling but the page itself, an open row can stay pinned to the top of
the screen while you read through its groups. Below tablet width the pages go: the
card is the row, and ⋯ holds the groups.

## Example: recruiting tables

Recruiting software is full of tables like this, and they're used all day, often in a
pane next to something else. Two examples, from Greenhouse and Workday.

### Greenhouse: all jobs

The jobs list gives eight columns to a job title, two text fields that are cut off
with "…" even on a wide screen, and three small numbers:

<figure class="demo">
  <div class="demo-bar"><strong>Before: one column per field</strong><span class="demo-widths"></span></div>
  <div class="demo-frame gr-look">
    <div class="app-bar">17 Jobs</div>
    <table class="classic">
      <thead><tr><th><span class="cb"></span></th><th>Job</th><th>Req ID</th><th>Department</th><th>Office</th><th>Candidates</th><th>New</th><th>Days Open</th></tr></thead>
      <tbody>
        <tr><td><span class="cb"></span></td><td class="job">Staff Frontend Engineer<span class="tmpl">Template job</span></td><td>14</td><td class="trunc">Engineering and Platform</td><td class="trunc">Distributed – Latin America</td><td>9</td><td>2</td><td>18</td></tr>
        <tr><td><span class="cb"></span></td><td class="job">Senior Product Designer</td><td>5</td><td class="trunc">Design</td><td class="trunc">Santiago, Buenos Aires, Remote</td><td>6</td><td>0</td><td>48</td></tr>
        <tr><td><span class="cb"></span></td><td class="job">Talent Partner</td><td>7</td><td class="trunc">People and Talent</td><td class="trunc">Remote</td><td>7</td><td>1</td><td>48</td></tr>
      </tbody>
    </table>
  </div>
  <figcaption>A recreation of Greenhouse's All Jobs list with invented data. Department and office are truncated while three numbers each hold a column.</figcaption>
</figure>

As rows, department and office become line 2 of the job, so they never need
truncating. The req ID moves in front of the title as a muted "#14", "New" becomes a pill
after the candidate count, and the template label sits next to the title:

<figure class="demo">
  <div class="demo-bar"><strong>After: rows with a hierarchy</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="jobs">
      <li class="head" aria-hidden="true"><span>Job</span><span>Candidates</span><span>Open</span></li>
      <li><span class="req">#14</span><span class="job"><a href="#">Staff Frontend Engineer</a><span class="tmpl">Template</span></span><span class="where">Engineering and Platform · Distributed – Latin America</span><span class="cands num">9<span class="new">+2 new</span><span class="label"> candidates</span></span><span class="open num">18<span class="label">d open</span></span></li>
      <li><span class="req">#5</span><span class="job"><a href="#">Senior Product Designer</a></span><span class="where">Design · Santiago, Buenos Aires, Remote</span><span class="cands num">6<span class="label"> candidates</span></span><span class="open num">48<span class="label">d open</span></span></li>
      <li><span class="req">#7</span><span class="job"><a href="#">Talent Partner</a></span><span class="where">People and Talent · Remote</span><span class="cands num">7<span class="new">+1 new</span><span class="label"> candidates</span></span><span class="open num">48<span class="label">d open</span></span></li>
    </ul>
  </div>
  <figcaption>Wide: muted req number and job over department · office, then Candidates (new ones as a pill after the count) and Days open. Narrow: candidates stay on the right of line 1; days open, labelled, joins line 2.</figcaption>
</figure>

### Workday: candidates in a side pane

Workday's candidate grid opens in a pane beside the list of job postings, so it is a
narrow container on any screen. In the real one, names wrap onto two or three lines
while columns run off the right edge mid-word:

<figure class="demo">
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

<figure class="demo">
  <div class="demo-bar"><strong>After: rows with a hierarchy</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="cands">
      <li class="head"><input class="pick" type="checkbox" checked aria-label="Select all candidates" /><span aria-hidden="true">Candidate</span><span aria-hidden="true">Step</span><span aria-hidden="true">Applied</span><span aria-hidden="true">Awaiting me</span><span></span></li>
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

## Examples from nw-tracker

### Expense lines: two lines at every width

The card-expenses list started as an eleven-column table: select, origin, statement
close, purchase date, merchant, amount, installment, category, group, notes, actions.
Here it is, as it was:

<figure class="demo">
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

<figure class="demo">
  <div class="demo-bar"><strong>After: expense lines</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="expenses">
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

### P/L per account: a table while it fits

This was a plain four-column table: account, this month, year to date, cumulative.
It's still a table when there's room. Under 34rem each row puts the account and the
number that matters most on line 1, and the other two figures, now labelled, on line 2.

<figure class="demo">
  <div class="demo-bar"><strong>Before: a plain table</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <table class="classic plain-nums">
      <thead><tr><th>Account</th><th>This month's P/L</th><th>YTD</th><th>Cumulative</th></tr></thead>
      <tbody>
        <tr><td>Index fund (global equities)</td><td>+$212.300</td><td>+$1.904.100</td><td>+$4.380.900</td></tr>
        <tr><td>Pension fund</td><td>−$48.700</td><td>+$736.500</td><td>+$2.115.000</td></tr>
        <tr><td>Savings account</td><td>+$9.800</td><td>+$101.200</td><td>+$290.400</td></tr>
        <tr><th>Total</th><th>+$173.400</th><th>+$2.741.800</th><th>+$6.786.300</th></tr>
      </tbody>
    </table>
  </div>
  <figcaption>Three figures of equal weight, left-aligned, and an account name that wraps into a tall row as soon as the table is squeezed.</figcaption>
</figure>

<figure class="demo">
  <div class="demo-bar"><strong>After: P/L per account</strong><span class="demo-widths"></span></div>
  <div class="demo-frame">
    <ul class="pl">
      <li class="head" aria-hidden="true"><span>Account</span><span>This month</span><span>YTD</span><span>Cumulative</span></li>
      <li><span class="name">Index fund (global equities)</span><span class="meta"><span class="month num"><span class="label">Month </span><span class="pos">+$212.300</span></span><span class="ytd num"><span class="label">YTD </span><span class="pos">+$1.904.100</span></span></span><span class="cum num pos">+$4.380.900</span></li>
      <li><span class="name">Pension fund</span><span class="meta"><span class="month num"><span class="label">Month </span><span class="neg">−$48.700</span></span><span class="ytd num"><span class="label">YTD </span><span class="pos">+$736.500</span></span></span><span class="cum num pos">+$2.115.000</span></li>
      <li><span class="name">Savings account</span><span class="meta"><span class="month num"><span class="label">Month </span><span class="pos">+$9.800</span></span><span class="ytd num"><span class="label">YTD </span><span class="pos">+$101.200</span></span></span><span class="cum num pos">+$290.400</span></li>
      <li class="total"><span class="name">Total</span><span class="meta"><span class="month num"><span class="label">Month </span><span class="pos">+$173.400</span></span><span class="ytd num"><span class="label">YTD </span><span class="pos">+$2.741.800</span></span></span><span class="cum num pos">+$6.786.300</span></li>
    </ul>
  </div>
  <figcaption>Wide: aligned columns under a header. Narrow: account and cumulative on line 1; month and YTD, labelled, on line 2.</figcaption>
</figure>

Other tables in the app went the same way:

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

## How it's built

There's no `<table>` in the "after" versions. It's a list, and three CSS features do the work.

**Subgrid** keeps columns aligned down the list while rows fit on one line. The list
defines the columns, and each row borrows them:

```css
.pl {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content max-content max-content;
}
.pl li {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  grid-template-areas: "name month ytd cum";
}
.pl .meta { display: contents; } /* month + ytd sit in their own columns */
```

**Container queries** decide when to re-stack, based on the width of the list's
container, not the window's. That's what makes it work in a side panel or an
embedded macro:

```css
.frame { container: pl / inline-size; }

@container pl (max-width: 34rem) {
  .pl { grid-template-columns: minmax(0, 1fr) max-content; }
  .pl .head { display: none; }
  .pl li { grid-template-areas: "name cum" "meta meta"; }
  .pl .meta { grid-area: meta; display: flex; justify-content: space-between; }
}
```

**Grid template areas** describe each layout as a picture, so moving a field to
another line is a one-line change, and the DOM order (what a screen reader reads)
stays the same.

Some details that took a while to find:

- **Pick breakpoints per list, not per site.** A list with long account names breaks
  sooner than one with short ones. I measure the narrowest width where the one-line
  version fits (in both languages), add 10%, and round up to a rem.
- **Figures:** monospace or `tabular-nums`, right-aligned, `nowrap`. Names may
  wrap (`overflow-wrap: anywhere`); numbers never do.
- **Keep labels for line 2.** On one line the header names the columns; once the
  header is gone, the secondary figures need their own small labels.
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

<script>
  // Width presets for the demo frames (dragging the corner works on desktop too).
  // "Before" tables (a plain <table>) start at tablet width, where they no longer fit.
  for (const demo of document.querySelectorAll(".demo")) {
    const frame = demo.querySelector(".demo-frame");
    const bar = demo.querySelector(".demo-widths");
    const presets = [["Full", "100%"], ["Tablet", "34rem"], ["Phone", "22rem"]];
    const start = frame.querySelector(":scope > table") ? "34rem" : "100%";
    frame.style.width = start;
    for (const [label, width] of presets) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.setAttribute("aria-pressed", String(width === start));
      b.addEventListener("click", () => {
        frame.style.width = width;
        for (const o of bar.children) o.setAttribute("aria-pressed", String(o === b));
      });
      bar.append(b);
    }
  }
  // A bouncing "Scroll →" on frames that scroll sideways, until the reader scrolls one.
  for (const frame of document.querySelectorAll(".demo-frame")) {
    if (!frame.querySelector(":scope > table")) continue;
    const nudge = document.createElement("span");
    nudge.className = "scroll-nudge";
    nudge.setAttribute("aria-hidden", "true");
    nudge.textContent = "Scroll →";
    frame.append(nudge);
    let scrolled = false;
    const update = () => {
      nudge.hidden = scrolled || frame.scrollWidth <= frame.clientWidth + 1;
    };
    frame.addEventListener("scroll", () => {
      if (frame.scrollLeft > 4) {
        scrolled = true;
        update();
      }
    }, { passive: true });
    new ResizeObserver(update).observe(frame);
    update();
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
  // Columns picker: ticking a field shows it on the card or its group's page; a group
  // with nothing ticked drops its page (and the list gets one page shorter).
  for (const pop of document.querySelectorAll(".cols-pop")) {
    const sc = pop.closest(".demo-frame").querySelector(".jall");
    const list = sc.querySelector(".jall-list");
    const btn = sc.querySelector(".cols-btn");
    const fields = [...pop.querySelectorAll("input[value]")];
    const groups = [...pop.querySelectorAll("input[data-group]")];
    const defaults = new Set(["Key", "T", "P", "Status", "Assignee", "Updated", "Flagged", "Reporter", "Resolution", "Created", "Due"]);
    const apply = () => {
      for (const f of fields) {
        for (const el of list.querySelectorAll(`[data-f="${f.value}"]`)) {
          if (!el.closest(".extra")) el.hidden = !f.checked;
        }
      }
      let pages = 0;
      for (const g of groups) {
        const items = [...g.closest("li").querySelectorAll("input[value]")];
        const on = items.filter((i) => i.checked).length;
        g.checked = on === items.length;
        g.indeterminate = on > 0 && on < items.length;
        const name = g.dataset.group;
        const count = name === "Issue" ? on + 1 : on; // key and summary are two fields
        for (const el of sc.querySelectorAll(`.pg[data-group="${name}"]`)) el.hidden = on === 0;
        const n = name === "Issue" ? sc.querySelector(".head .card .n") : sc.querySelector(`.head .pg[data-group="${name}"] .n`);
        n.textContent = count;
        if (name !== "Issue" && on) pages++;
      }
      list.style.setProperty("--groups", Math.max(pages, 1));
      list.classList.toggle("no-pages", pages === 0);
      pop.querySelector(".cols-count").textContent = `${fields.filter((f) => f.checked).length + 1} of 46`;
      sc.dispatchEvent(new Event("jall-change"));
    };
    for (const g of groups) {
      g.addEventListener("change", () => {
        for (const i of g.closest("li").querySelectorAll("input[value]:not(:disabled)")) i.checked = g.checked;
        apply();
      });
    }
    for (const f of fields) f.addEventListener("change", apply);
    for (const b of pop.querySelectorAll("[data-preset]")) {
      b.addEventListener("click", () => {
        for (const f of fields) f.checked = f.disabled || b.dataset.preset === "all" || defaults.has(f.value);
        apply();
      });
    }
    // The list scrolls, so the picker sits in the top layer, placed under its button.
    pop.addEventListener("toggle", (e) => {
      if (e.newState !== "open") return;
      const r = btn.getBoundingClientRect();
      pop.style.top = `${r.bottom + 6}px`;
      pop.style.left = `${Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8))}px`;
    });
    addEventListener("scroll", () => pop.matches(":popover-open") && pop.hidePopover(), { passive: true });
    apply();
  }
  // ‹ › on the grouped list: no scroll box, the pages slide (--at) a whole page at a
  // time. Sideways wheel, swipe and arrow keys do the same; tabbing to a field on a
  // page that's out of view brings it in.
  for (const sc of document.querySelectorAll(".jall")) {
    const list = sc.querySelector(".jall-list");
    const prev = sc.querySelector(".prev");
    const next = sc.querySelector(".next");
    let at = 0;
    const pages = () => [...sc.querySelectorAll(".head .pg")].filter((p) => !p.hidden && p.offsetWidth);
    const perScreen = () => {
      const p = pages()[0];
      if (!p) return 0;
      return Math.max(1, Math.round((sc.clientWidth - sc.querySelector(".head .card").offsetWidth) / p.offsetWidth));
    };
    const go = (to) => {
      const n = pages().length;
      at = Math.max(0, Math.min(to, n - perScreen()));
      list.style.setProperty("--at", at);
      prev.disabled = at === 0;
      next.disabled = at >= n - perScreen();
    };
    prev.addEventListener("click", () => go(at - 1));
    next.addEventListener("click", () => go(at + 1));
    sc.addEventListener("keydown", (e) => {
      if (e.target !== sc) return;
      if (e.key === "ArrowLeft") go(at - 1);
      else if (e.key === "ArrowRight") go(at + 1);
      else return;
      e.preventDefault();
    });
    let acc = 0;
    let until = 0;
    sc.addEventListener("wheel", (e) => {
      if (!pages().length || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (performance.now() < until) return;
      acc += e.deltaX;
      if (Math.abs(acc) > 40) {
        go(at + Math.sign(acc));
        acc = 0;
        until = performance.now() + 500;
      }
    }, { passive: false });
    let start = null;
    sc.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") start = [e.clientX, e.clientY];
    });
    sc.addEventListener("pointerup", (e) => {
      if (!start) return;
      const dx = e.clientX - start[0];
      const dy = e.clientY - start[1];
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(at - Math.sign(dx));
    });
    sc.addEventListener("pointercancel", () => { start = null; });
    sc.addEventListener("focusin", (e) => {
      const pg = e.target.closest("li:not(.head) .pg");
      if (!pg) return;
      const i = [...pg.parentElement.querySelectorAll(".pg:not([hidden])")].indexOf(pg);
      if (i < at || i >= at + perScreen()) go(i);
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
  // Frames without a scroll box can't use CSS resize; drag the grip instead.
  for (const grip of document.querySelectorAll(".demo-frame.free")) {
    const frame = grip;
    const handle = Object.assign(document.createElement("span"), { className: "demo-grip" });
    handle.setAttribute("aria-hidden", "true");
    frame.append(handle);
    handle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { handle.setPointerCapture(e.pointerId); } catch {}
      const x0 = e.clientX;
      const w0 = frame.offsetWidth;
      const move = (m) => { frame.style.width = `${Math.max(240, Math.min(w0 + m.clientX - x0, frame.parentElement.clientWidth))}px`; };
      const up = () => { handle.removeEventListener("pointermove", move); handle.removeEventListener("pointerup", up); };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
    });
  }
</script>
