import type { APIRoute, InferGetStaticPropsType } from "astro";
import { getCollection } from "astro:content";
import { SITE_TITLE } from "../../consts";
import { renderOgImage } from "../../utils/og-image";

export async function getStaticPaths() {
  const posts = await getCollection("blog");
  return [
    { params: { slug: "home" }, props: { title: SITE_TITLE, author: "heisannn" } },
    ...posts.map(({ id, data }) => ({
      params: { slug: `articles/${id}` },
      props: { title: data.title, author: SITE_TITLE, date: data.pubDate },
    })),
  ];
}

export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = async ({ props }) => {
  const image = await renderOgImage(props);
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/png" } });
};
