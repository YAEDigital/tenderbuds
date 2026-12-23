// Tender Buds site: Eleventy config. Only Eleventy's own features are used.
import { HtmlBasePlugin } from "@11ty/eleventy";
import { existsSync } from "node:fs";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function toDate(value) {
  if (value instanceof Date) return value;
  const s = String(value ?? "").trim();
  // "2026-12-22" parses as UTC midnight; ISO datetimes carry their own offset.
  const d = new Date(s);
  return isNaN(d) ? null : d;
}

export default function (eleventyConfig) {
  // Files copied as-is. The class checker has JS template literals, so it must never reach Liquid/Nunjucks.
  // The site lives at https://yaedigital.github.io/tenderbuds/ (a sub-path). HtmlBasePlugin adds the
  // "/tenderbuds/" prefix to every root-relative href/src in the built .html files, including CMS-written
  // paths such as /photos/uploads/x.webp. class-checker/ and legal/ are passthrough, so they use relative links.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  for (const p of ["styles.css", "main.js", "gallery.js", "lead-popup.js", "favicon.svg", "logo.svg", "logo-mark.svg", "logo-512.png", "apple-touch-icon.png", "yae-logo.svg", "photos", "admin", "class-checker", "legal"]) {
    if (existsSync(`src/${p}`)) eleventyConfig.addPassthroughCopy({ [`src/${p}`]: p });
  }

  // "22 December 2026", always in UTC so 2026-12-22 never shows as 21 Dec.
  eleventyConfig.addFilter("niceDate", (value) => {
    const d = toDate(value);
    return d ? `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : "";
  });
  eleventyConfig.addFilter("isoDate", (value) => {
    const d = toDate(value);
    return d ? d.toISOString().slice(0, 10) : "";
  });

  // Percent-encode a URL path (safe to run on an already-encoded path)
  eleventyConfig.addFilter("encodeUrl", (p) => { const s = String(p ?? ""); try { return encodeURI(decodeURI(s)); } catch { return encodeURI(s); } });

  // A single string, a list, or nothing -> always a clean list of non-empty strings
  eleventyConfig.addFilter("asList", (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => String(x ?? "").trim()).filter(Boolean));

  // Gallery items that have a photo
  eleventyConfig.addFilter("validPhotos", (items) => (Array.isArray(items) ? items : []).filter((i) => i && i.photo));

  // Markdown: raw HTML in a post is shown as text, never run
  eleventyConfig.amendLibrary("md", (md) => md.set({ html: false, breaks: true }));

  eleventyConfig.addFilter("first", (arr, n) => (arr || []).slice(0, n));

  // WhatsApp link, same format as main.js
  eleventyConfig.addFilter("wa", (text, phone) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`);

  // Plain-text excerpt (about 140 characters) from a markdown body.
  eleventyConfig.addFilter("excerpt", (item, max = 140) => {
    let t = String(item?.page?.rawInput ?? item?.rawInput ?? "");
    t = t.replace(/^---[\s\S]*?---\s*/, "")
      .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/^\s*#{1,6}\s+/gm, "").replace(/[`*_>~]/g, "")
      .replace(/^\s*(?:[-+]|\d+\.)\s+/gm, "")
      .replace(/\s+/g, " ")
      .trim();
    if (t.length <= max) return t;
    const cut = t.slice(0, max);
    return cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).replace(/[.,;:\s-]+$/, "") + "…";
  });

  // Updates, newest first (ties broken by file name).
  eleventyConfig.addCollection("updatesNewest", (api) =>
    api.getFilteredByTag("updates").sort((a, b) => {
      const da = toDate(a.data.date)?.getTime() ?? 0, db = toDate(b.data.date)?.getTime() ?? 0;
      return db - da || b.inputPath.localeCompare(a.inputPath);
    })
  );

  return {
    pathPrefix: "/tenderbuds/",
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: false,
  };
}
