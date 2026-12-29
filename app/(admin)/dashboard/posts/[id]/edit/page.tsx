import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/post-form";
import { getPostById } from "@/lib/data/posts";
import { idSchema } from "@/lib/validations";

export const metadata: Metadata = { title: "Edit post" };

// Outside the (lists) folder, so no loading.tsx sits above it and an unknown id is a real 404.
export default async function EditPostPage({ params }: PageProps<"/dashboard/posts/[id]/edit">) {
  const id = idSchema.safeParse((await params).id).data;
  const post = id ? await getPostById(id) : null;
  if (!post) notFound();

  const { title, summary, content, type, version, status, product } = post;
  return (
    <>
      <h1 className="mb-6 text-[31px] wrap-anywhere">Edit post</h1>
      <PostForm
        key={post.id}
        post={{ id: post.id, updatedAt: post.updatedAt.toISOString(), title, summary, content, type, version, status, product }}
      />
    </>
  );
}
