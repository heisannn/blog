// @ts-check

import { satteri, satteriHeadingIdsPlugin } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://blog.heisannn.dev",
  // Fallback for browsers without Speculation Rules support (e.g. Safari, Firefox).
  // Relies on HTML max-age in public/_headers to avoid duplicate hover requests in Chromium.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: satteri({
      hastPlugins: [
        satteriHeadingIdsPlugin(),
        {
          name: "link-heading-text",
          element: {
            filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
            visit(node, ctx) {
              const id = node.properties?.id;
              if (!id || id === "footnote-label") return;
              /** @type {typeof node.children} */
              const children = [];
              /** @type {typeof node.children} */
              const content = [
                {
                  type: "element",
                  tagName: "span",
                  properties: { className: ["heading-prefix"], "aria-hidden": "true" },
                  children: [{ type: "text", value: "#".repeat(Number(node.tagName[1])) }],
                },
              ];
              function flushLink() {
                if (!content.length) return;
                children.push({
                  type: "element",
                  tagName: "a",
                  properties: {
                    className: ["heading-link"],
                    href: `#${id}`,
                    "aria-label": `Link to ${ctx.textContent(node)}`,
                  },
                  children: content.splice(0),
                });
              }
              for (const child of node.children) {
                if (child.type === "element" && child.tagName === "a") {
                  flushLink();
                  children.push(child);
                } else {
                  content.push(child);
                }
              }
              flushLink();
              ctx.setField(node, "children", children);
            },
          },
        },
      ],
    }),
    shikiConfig: {
      theme: {
        name: "ashes",
        type: "dark",
        colors: { "editor.background": "#1c2023", "editor.foreground": "#c7ccd1" },
        tokenColors: [
          { scope: "comment", settings: { foreground: "#95aec7", fontStyle: "italic" } },
          { scope: "keyword, storage", settings: { foreground: "#ae95c7" } },
          { scope: "string", settings: { foreground: "#aec795" } },
          { scope: "constant", settings: { foreground: "#c7c795" } },
          { scope: "entity.name.function, support.function", settings: { foreground: "#95aec7" } },
          { scope: "entity.name.type, support.type", settings: { foreground: "#95c7ae" } },
          { scope: "entity.name.tag, variable", settings: { foreground: "#c79595" } },
        ],
      },
    },
  },
});
