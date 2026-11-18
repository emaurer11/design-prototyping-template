// Build: inline every local stylesheet, script and font into one dist/index.html,
// so the prototype works anywhere a single file can be hosted (Spacefast, an
// Artifact, an email attachment). No dependencies: run `node scripts/build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
const MIME = { ".woff2":"font/woff2", ".woff":"font/woff", ".ttf":"font/ttf", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".gif":"image/gif", ".webp":"image/webp" };
const isLocal = (u) => !/^(https?:)?\/\//.test(u) && !u.startsWith("data:");

// Fonts and images that a stylesheet points at become data: URIs.
function inlineCss(file) {
  const css = readFileSync(file, "utf8");
  return css.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, q, u) => {
    if (!isLocal(u) || u.startsWith("#")) return m;
    const p = resolve(dirname(file), u.split(/[?#]/)[0]);
    if (!existsSync(p)) { console.warn(`  missing asset ${u} (in ${file})`); return m; }
    return `url("data:${MIME[extname(p).toLowerCase()] || "application/octet-stream"};base64,${readFileSync(p).toString("base64")}")`;
  });
}

let html = readFileSync(join(root, "index.html"), "utf8");
html = html.replace(/<!--[\s\S]*?-->\n?/g, "");   // commented-out kits stay out of the build
html = html.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g, (m, href) => {
  if (!isLocal(href)) return m;
  return `<style>/* ${href} */\n${inlineCss(join(root, href))}\n</style>`;
});
html = html.replace(/<script\s+src="([^"]+)"\s*><\/script>/g, (m, src) => {
  if (!isLocal(src)) return m;
  const js = readFileSync(join(root, src), "utf8").replace(/<\/script/gi, "<\\/script");
  return `<script>/* ${src} */\n${js}\n</script>`;
});
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), html);
console.log(`Built dist/index.html (${Math.round(html.length / 1024)} KB)`);
