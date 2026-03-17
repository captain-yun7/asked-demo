import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, follows } from "@/db/schema";
import { eq, count } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    const [user] = await db
      .select({
        id: users.id,
        username: users.username,
        nickname: users.nickname,
        bio: users.bio,
        profileImage: users.profileImage,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { error: "사용자를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const [followerCount] = await db
      .select({ count: count() })
      .from(follows)
      .where(eq(follows.followingId, user.id));

    const [followingCount] = await db
      .select({ count: count() })
      .from(follows)
      .where(eq(follows.followerId, user.id));

    return NextResponse.json({
      ...user,
      followerCount: followerCount.count,
      followingCount: followingCount.count,
    });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
