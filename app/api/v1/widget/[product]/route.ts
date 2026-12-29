import { ok, route, withCors } from "@/lib/api-response";
import { WIDGET_LIMIT } from "@/lib/constants";
import { listPosts } from "@/lib/data/posts";
import { getProductBySlug } from "@/lib/data/products";
import { NotFoundError } from "@/lib/errors";

type Context = RouteContext<"/api/v1/widget/[product]">;

const feed = route<Context>(async (request, { params }) => {
  const product = await getProductBySlug((await params).product);
  if (!product) throw new NotFoundError("Product not found");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const posts = await listPosts({ product: product.slug, limit: WIDGET_LIMIT });

  const response = ok({
    product: { name: product.name, slug: product.slug },
    posts: posts.map((post) => ({
      title: post.title,
      summary: post.summary,
      type: post.type,
      version: post.version,
      publishedAt: post.publishedAt,
      url: new URL(`/changelog/${product.slug}/${post.slug}`, appUrl).href,
    })),
  });
  response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  return response;
});

// CORS is added outside `route` so that error responses carry it too.
export async function GET(request: Request, context: Context) {
  return withCors(await feed(request, context));
}

export function OPTIONS() {
  return withCors(new Response(null, { status: 204 }));
}
