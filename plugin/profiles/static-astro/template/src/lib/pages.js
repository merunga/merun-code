import { getCollection } from "astro:content";

export async function getPages() {
  const pages = await getCollection("pages");
  return pages.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export const pageUrl = (page) => `${import.meta.env.BASE_URL}${page.id === "index" ? "" : `${page.id}/`}`;
