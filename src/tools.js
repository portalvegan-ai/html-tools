// HTML tools: change only this file (and names) to make a new product.
import { parse } from "node-html-parser";
import { NodeHtmlMarkdown } from "node-html-markdown";

export const INFO = {
  title: "HTML Cleaner & Markdown Converter",
  description: "Clean HTML you send, convert it to Markdown, or list its links. Never fetches web pages. Cleaned output is not guaranteed safe to display.",
};

const DROP = "script,style,noscript,iframe,frame,object,embed,applet,template,svg,math,form,input,button,select,textarea,link,meta,base";
const KEEP = ["href", "src", "alt", "title", "colspan", "rowspan"];
const safeUrl = (u) => {
  const scheme = u.replace(/[\u0000-\u0020]+/g, "").match(/^([^\/?#]*):/);
  return !scheme || /^(https?|mailto)$/i.test(scheme[1]);
};

export function cleanHtml(html) {
  const root = parse(html, { comment: false, blockTextElements: { script: true, style: true, noscript: true } });
  const removed = { elements: 0, attributes: 0, tracking_pixels: 0 };
  for (const el of root.querySelectorAll(DROP)) { el.remove(); removed.elements++; }
  for (const img of root.querySelectorAll("img")) {
    if (["0", "1"].includes(img.getAttribute("width")) && ["0", "1"].includes(img.getAttribute("height"))) {
      img.remove(); removed.tracking_pixels++;
    }
  }
  for (const el of root.querySelectorAll("*")) {
    for (const [name, value] of Object.entries(el.attributes)) {
      const key = name.toLowerCase();
      if (!KEEP.includes(key) || (["href", "src"].includes(key) && !safeUrl(value))) {
        el.removeAttribute(name); removed.attributes++;
      }
    }
  }
  return { html: root.toString().trim(), removed };
}

function links(html, baseUrl) {
  const found = new Map();
  for (const a of parse(cleanHtml(html).html).querySelectorAll("a")) {
    let url = a.getAttribute("href");
    if (!url) continue;
    if (baseUrl) { try { url = new URL(url, baseUrl).href; } catch {} }
    if (!found.has(url)) found.set(url, { url, text: a.text.replace(/\s+/g, " ").trim() });
  }
  return { count: found.size, links: [...found.values()] };
}

const tool = (path, price, summary, work) => ({
  path, price, summary,
  example: { html: "<h1>Title</h1><p>See <a href=\"https://example.com\">this</a>.</p>" },
  run(b) {
    if (typeof b.html !== "string") return { status: 400, body: { error: 'Send "html" as a string' } };
    try { return { status: 200, body: work(b) }; }
    catch { return { status: 422, body: { error: "Could not process this HTML" } }; }
  },
});

export const TOOLS = [
  tool("/html-clean", "0.002", "Remove scripts, styles, event handlers and tracking pixels from HTML",
    (b) => cleanHtml(b.html)),
  tool("/html-to-markdown", "0.005", "Convert HTML to clean Markdown",
    (b) => ({ markdown: NodeHtmlMarkdown.translate(cleanHtml(b.html).html).trim() })),
  tool("/html-extract-links", "0.002", "List the unique links in HTML, with optional base_url",
    (b) => links(b.html, b.base_url)),
];
