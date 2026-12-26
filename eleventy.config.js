const { loadAttacks, loadCampaignsWithMembers } = require("./src/_lib/catalog");

module.exports = function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addFilter("paragraphs", function(value) {
    if (!value) {
      return [];
    }
    return String(value)
      .trim()
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
  });
  // Story prose is written with markdown-style backtick spans and [[record-id]]
  // or [[record-id|label]] cross-links. Those are the whole of the markup the
  // templates need, so the site does not carry a markdown dependency for it. A
  // link to an unknown record falls back to its label.
  let recordURLs;
  eleventyConfig.addFilter("inlineCode", function(value) {
    const escaped = String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
    recordURLs ??= new Map([
      ...loadCampaignsWithMembers().map((record) => [record.id, `/campaign/${record.slug}/`]),
      ...loadAttacks().map((record) => [record.id, `/attack/${record.slug}/`])
    ]);
    return escaped
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, label = id) =>
        recordURLs.has(id) ? `<a href="${recordURLs.get(id)}">${label}</a>` : label)
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  });
  return {
    dir: {
      input: "src",
      output: "_site"
    }
  }
}
