import products from "../src/data/products.js";
import fs from "node:fs/promises";

function createProductSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const urls = [
  {
    loc: "https://evanovara.com/",
    priority: "1.0",
  },
  ...products.map((product) => ({
    loc: `https://evanovara.com/products/${createProductSlug(product.name)}`,
    priority: "0.8",
  })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${url.loc}</loc>
    <changefreq>weekly</changefreq>
    <priority>${url.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

await fs.writeFile("public/sitemap.xml", xml, "utf8");

console.log(`Sitemap generated: ${urls.length} URLs`);
