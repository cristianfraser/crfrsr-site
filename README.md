# crfrsr-site

Personal site for [crfrsr.io](https://crfrsr.io): projects, work history and a blog.

Built with [Eleventy](https://www.11ty.dev/) into `_site/`.

## Layout

- `index.html` is the homepage. It is a Nunjucks template and lists the 3 latest posts.
- `posts/*.md` holds the blog posts, named `YYYY-MM-DD-slug.md`. Each one is served at `/blog/<slug>/`.
  Front matter: `title`, `description` (shown in the post list), `date`, and optionally
  `styles`, a list of extra stylesheets for that post (e.g. `/css/posts/<slug>.css`).
- `blog.njk` is the post list at `/blog/`. The Atom feed is at `/blog/feed.xml`.
- `404.njk` is the page for unknown addresses. Without a `404.html` in the build, Cloudflare Pages
  answers them with the homepage and status 200.
- `_includes/` holds the layouts (`base.njk`, `post.njk`). `css/site.css` holds the shared styles.
- Markdown is run through Nunjucks too, so a literal `{{` or `{%` in a post must be wrapped in
  `{% raw %}…{% endraw %}`.

## Local

```bash
npm install
npm start        # http://localhost:8080, live reload
npm run build    # writes _site/
```

`npm start` serves the pages only. To run the visit log too:

```bash
npm run preview             # http://localhost:8788, with a local database
npm run visits -- --local   # its report
npm test
```

## Visit log

Anonymous page views and clicks, stored in Cloudflare D1. `/privacy/` says what is recorded; keep it true.

- `js/visits.js` runs on every page and posts to `/api/visits` (`functions/api/`, logic in `tracker/`).
  It records on crfrsr.io, www and localhost only: preview deployments store nothing.
- Name what a visitor can click with `data-track="…"` and a part of a page with
  `data-track-section="…"`. Links name themselves. Text and labels are never sent.
- `npm run visits` prints the report from the live database (`npx wrangler login` once).
- Open <https://crfrsr.io/api/owner> once in each of your own browsers, and again after about a
  year: their visits are reported apart.
- `migrations/` holds the tables: `npx wrangler d1 migrations apply crfrsr-site-visits --remote`,
  before pushing code that needs them.
- `wrangler.jsonc` holds the Pages project's settings, in place of the dashboard's.

## Hosting

- **Cloudflare Pages**, git-connected to this repo: production branch `main`, build
  command `npm run build`, build output directory `_site`. Every push to `main` deploys.
- **Domains:** `crfrsr.io` + `www.crfrsr.io` point at the Pages project
  (Namecheap Advanced DNS: `@`/`www` → the Cloudflare Pages host).

## Notes

- The nw-tracker card links to the hosted demo on Render
  (`nw-demo.crfrsr.io`) — see the
  [nw-tracker](https://github.com/cristianfraser/nw-tracker) repo.
- The demo's visit analytics recognize `?src=` tags on inbound links
  (`?src=homepage` / `linkedin` / `cv`).
- This page previously lived in the nw-tracker repo under `homepage/`
  (extracted 2026-07).
