const ENTITIES: Record<string, string> = { lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(text: string) {
  return text
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&(lt|gt|quot|apos|nbsp);/g, (_, name: string) => ENTITIES[name])
    .replaceAll("&amp;", "&");
}

/** Joins the paragraphs of rendered HTML, leaving out headings, code and cards. */
export function excerpt(html: string, maxLength = 120) {
  const paragraphs = Array.from(html.matchAll(/<p(?:\s[^>]*)?>(.*?)<\/p>/gs), ([, body]) => body);
  const text = decodeEntities(paragraphs.join(" ").replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .replace(/(?<=[。、！？]) /g, "")
    .trim();
  const characters = Array.from(text);
  if (characters.length <= maxLength) return text;
  const head = characters.slice(0, maxLength - 1).join("");
  return `${head.trimEnd()}…`;
}
