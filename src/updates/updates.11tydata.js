// Shared settings for every update entry (the CMS never edits this file).
// Kept as .js (not .json) because the permalink needs page.fileSlug, and markdown bodies are not run through a template engine.
export default {
  layout: "update.njk",
  tags: "updates",
  // Keep the full file name (with its date) so two posts with the same title never share a URL.
  permalink: (data) => `/updates/${data.page.inputPath.split("/").pop().replace(/\.md$/, "")}/`,
};
