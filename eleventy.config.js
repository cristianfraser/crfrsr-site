import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import Fetch from "@11ty/eleventy-fetch";
import Image from "@11ty/eleventy-img";

// Downloads are cached in .cache/. On Cloudflare Pages (CF_PAGES is set) every build fetches
// afresh, so a rebuild picks up a demo's new preview; locally an hour saves refetching on every save.
const FETCH_DURATION = process.env.CF_PAGES ? "0s" : "1h";

const escapeAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// The og:image a page declares, resolved against the page URL ("property" before or after "content").
function ogImageOf(html, pageUrl) {
  const m =
    /<meta\s+[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i.exec(html) ??
    /<meta\s+[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i.exec(html);
  return m ? new URL(m[1], pageUrl).href : null;
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("fonts");
  eleventyConfig.addPassthroughCopy("nw-tracker.jpg");
  eleventyConfig.addPassthroughCopy("_headers");

  // Posts live in posts/*.md, oldest first (the feed plugin expects that);
  // templates list them with `| reverse`.
  eleventyConfig.addCollection("posts", (api) => api.getFilteredByGlob("posts/*.md"));

  // "Dec 5, 2026" for display, "2026-12-05" for <time datetime>.
  eleventyConfig.addFilter("readableDate", (date) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    })
  );
  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));

  // A project card's preview: the link-preview image (og:image) the project's own page declares,
  // fetched at build time and made into 400/800px AVIF and WebP. The page names the file, so a demo
  // can rename or re-render it without a change here. If the image can't be processed, the card
  // loads the original; if the page can't be read, the card keeps its gray placeholder.
  eleventyConfig.addShortcode("projectShot", async function (pageUrl, alt) {
    let src = null;
    try {
      const html = await Fetch(pageUrl, { duration: FETCH_DURATION, type: "text" });
      src = ogImageOf(html, pageUrl);
      if (!src) throw new Error("no og:image");
      // Pass the bytes, not the URL: the plugin names remote files by URL but buffers by content,
      // so a re-rendered preview gets new file names and /img/projects/ can be cached for good.
      const bytes = await Fetch(src, { duration: FETCH_DURATION, type: "buffer" });
      const meta = await Image(bytes, {
        widths: [400, 800],
        formats: ["avif", "webp"],
        outputDir: `${eleventyConfig.directories.output}img/projects/`,
        urlPath: "/img/projects/",
      });
      return `<span class="shot">${Image.generateHTML(meta, {
        alt,
        sizes: "(min-width: 39.5rem) 21rem, calc(100vw - 2.5rem)",
        width: 1200,
        height: 630,
        decoding: "async",
      })}</span>`;
    } catch (err) {
      console.warn(`[projectShot] ${pageUrl}: ${err.message}`);
      if (!src) return `<span class="shot"></span>`;
      return `<span class="shot"><img src="${escapeAttr(src)}" width="1200" height="630" alt="${escapeAttr(alt)}" /></span>`;
    }
  });

  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/blog/feed.xml",
    collection: { name: "posts", limit: 20 },
    metadata: {
      language: "en",
      title: "Cristian Fraser — Blog",
      subtitle: "Notes and write-ups.",
      base: "https://crfrsr.io/",
      author: { name: "Cristian Fraser" },
    },
  });

  return {
    dir: { input: ".", includes: "_includes", output: "_site" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
