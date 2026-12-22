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
