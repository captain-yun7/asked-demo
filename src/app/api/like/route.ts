import { NextResponse } from "next/server";
import { db } from "@/db";
import { likes } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { answerId } = await request.json();

    const existing = await db
      .select()
      .from(likes)
      .where(
        and(eq(likes.userId, session.user.id), eq(likes.answerId, answerId))
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .delete(likes)
        .where(
          and(eq(likes.userId, session.user.id), eq(likes.answerId, answerId))
        );
      return NextResponse.json({ liked: false });
    }

    await db.insert(likes).values({
      userId: session.user.id,
      answerId,
    });

    return NextResponse.json({ liked: true });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
