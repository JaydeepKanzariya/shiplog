import { created, ok, queryParams, route } from "@/lib/api-response";
import { createPost, listPosts } from "@/lib/data/posts";
import { revalidatePostPaths } from "@/lib/revalidate";
import { postQuerySchema, postSchema } from "@/lib/validations";

export const GET = route(async (request) =>
  ok(await listPosts(postQuerySchema.parse(queryParams(request)))),
);

export const POST = route(async (request) => {
  const post = await createPost(postSchema.parse(await request.json()));
  revalidatePostPaths(post);
  return created(post, "Post created");
});
