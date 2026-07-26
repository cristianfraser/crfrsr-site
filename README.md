# crfrsr-site

Personal site for [crfrsr.io](https://crfrsr.io) — projects and work history.

A single static page (`index.html`), no build step, no dependencies.

## Hosting

- **Cloudflare Pages**, git-connected to this repo: production branch `main`, no build
  command, build output directory `/`. Every push to `main` deploys.
- **Domains:** `crfrsr.io` + `www.crfrsr.io` point at the Pages project
  (Namecheap Advanced DNS: `@`/`www` → the Cloudflare Pages host).

## Notes

- The nw-tracker card links to the hosted demo on Render
  (`nw-tracker-demo.onrender.com`) — see the
  [nw-tracker](https://github.com/cristianfraser/nw-tracker) repo.
- The demo's visit analytics recognize `?src=` tags on inbound links
  (`?src=homepage` / `linkedin` / `cv`).
- This page previously lived in the nw-tracker repo under `homepage/`
  (extracted 2026-07).
