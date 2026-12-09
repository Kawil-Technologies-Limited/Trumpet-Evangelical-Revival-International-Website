// Defaults for everything in /src/pages: page layout and clean folder URLs from the file name.
export default {
  layout: "layouts/page.njk",
  eleventyComputed: {
    permalink: (data) => data.permalink || (data.page.fileSlug === "pages" || data.page.fileSlug === "index" ? "/" : `/${data.page.fileSlug}/`),
  },
};
