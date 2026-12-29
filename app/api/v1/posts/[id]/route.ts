import { ok, route } from "@/lib/api-response";
import { deletePost, getPostById, replacePost, updatePost } from "@/lib/data/posts";
import { NotFoundError } from "@/lib/errors";
import { revalidatePostPaths } from "@/lib/revalidate";
import { postPatchSchema, postReplaceSchema } from "@/lib/validations";

type Context = RouteContext<"/api/v1/posts/[id]">;

export const GET = route<Context>(async (_request, { params }) => {
  const post = await getPostById((await params).id);
  if (!post) throw new NotFoundError("Post not found");
  return ok(post);
});

export const PUT = route<Context>(async (request, { params }) => {
  const input = postReplaceSchema.parse(await request.json());
  const post = await replacePost((await params).id, input);
  revalidatePostPaths(post);
  return ok(post, "Post replaced");
});

export const PATCH = route<Context>(async (request, { params }) => {
  const input = postPatchSchema.parse(await request.json());
  const post = await updatePost((await params).id, input);
  revalidatePostPaths(post);
  return ok(post, "Post updated");
});

export const DELETE = route<Context>(async (_request, { params }) => {
  const post = await deletePost((await params).id);
  revalidatePostPaths(post);
  return ok({ id: post.id }, "Post deleted");
});
