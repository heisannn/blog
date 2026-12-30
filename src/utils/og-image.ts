import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import satori from "satori";
import sharp from "sharp";
import avatar from "../assets/avatar.png?inline";

const require = createRequire(import.meta.url);
const [sans, mono] = await Promise.all(
  [
    "@expo-google-fonts/ibm-plex-sans-jp/700Bold/IBMPlexSansJP_700Bold.ttf",
    "@expo-google-fonts/ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf",
  ].map((path) => readFile(require.resolve(path))),
);

interface Node {
  type: string;
  key: null;
  props: Record<string, unknown>;
}

function h(
  type: string,
  style: Record<string, string | number>,
  ...children: (Node | string | undefined)[]
): Node {
  return { type, key: null, props: { style, children } };
}

interface Options {
  title: string;
  author: string;
  date?: Date;
}

export async function renderOgImage({ title, author, date }: Options) {
  const long = Array.from(title).length > 32;
  const svg = await satori(
    h(
      "div",
      {
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        padding: 80,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#1c2023",
        color: "#c7ccd1",
        fontFamily: "IBM Plex Mono",
        fontSize: 32,
      },
      h(
        "div",
        {
          display: "flex",
          gap: long ? 16 : 20,
          color: "#f3f4f5",
          fontFamily: "IBM Plex Sans JP",
          fontSize: long ? 60 : 76,
          lineHeight: 1.35,
        },
        h("div", { color: "#95aec7", flexShrink: 0 }, "#"),
        h("div", { display: "block", flex: 1, lineClamp: long ? 4 : 3 }, title),
      ),
      h(
        "div",
        { display: "flex", alignItems: "center", justifyContent: "space-between" },
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 20 },
          {
            type: "img",
            key: null,
            props: { src: avatar, width: 72, height: 72, style: { borderRadius: 36 } },
          },
          author,
        ),
        date && h("div", { color: "#a3a8ac" }, date.toISOString().slice(0, 10)),
      ),
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "IBM Plex Sans JP", data: sans, weight: 700 },
        { name: "IBM Plex Mono", data: mono, weight: 400 },
      ],
    },
  );
  return sharp(Buffer.from(svg)).png().toBuffer();
}
