import { NextResponse } from "next/server";
import { createPost, getPosts } from "@/lib/posts";

export async function GET() {
  try {
    const posts = await getPosts();
    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Failed to fetch posts", error);
    return NextResponse.json({ error: "Failed to load posts" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { memberId, message, tags } = body;

    if (!memberId || !message) {
      return NextResponse.json(
        { error: "memberId and message are required" },
        { status: 400 }
      );
    }

    const post = await createPost({
      memberId,
      message: message.trim(),
      tags: Array.isArray(tags) ? tags : [],
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Failed to create post", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
