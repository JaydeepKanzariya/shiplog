import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/constants";
import { DOCS } from "@/content/docs";
import { listPosts } from "@/lib/data/posts";
import { listProducts } from "@/lib/data/products";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([listProducts(), listPosts()]);
  const paths = [
    "",
    "/about",
    "/changelog",
    "/roadmap",
    "/docs",
    ...DOCS.map((doc) => `/docs/${doc.slug}`),
    ...products.map((product) => `/changelog/${product.slug}`),
    ...posts.map((post) => `/changelog/${post.product.slug}/${post.slug}`),
  ];
  return paths.map((path) => ({ url: `${APP_URL}${path}` }));
}
