import { feedPlugin } from "@11ty/eleventy-plugin-rss";

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("fonts");
  eleventyConfig.addPassthroughCopy("nw-tracker.jpg");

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
