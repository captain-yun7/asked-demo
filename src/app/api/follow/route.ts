import { NextResponse } from "next/server";
import { db } from "@/db";
import { follows } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { followingId } = await request.json();

    if (followingId === session.user.id) {
      return NextResponse.json(
        { error: "자기 자신을 팔로우할 수 없습니다." },
        { status: 400 }
      );
    }

    const existing = await db
      .select()
      .from(follows)
      .where(
        and(
          eq(follows.followerId, session.user.id),
          eq(follows.followingId, followingId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .delete(follows)
        .where(
          and(
            eq(follows.followerId, session.user.id),
            eq(follows.followingId, followingId)
          )
        );
      return NextResponse.json({ followed: false });
    }

    await db.insert(follows).values({
      followerId: session.user.id,
      followingId,
    });

    return NextResponse.json({ followed: true });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
