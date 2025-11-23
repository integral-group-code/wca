import { NextResponse } from "next/server";
import { incrementHearts } from "@/lib/posts";

export async function POST(_request, { params }) {
  try {
    const { id } = params;
    const post = await incrementHearts(id);
    return NextResponse.json({ post });
  } catch (error) {
    console.error("Failed to send amen", error);
    return NextResponse.json({ error: "Unable to update post" }, { status: 500 });
  }
}
