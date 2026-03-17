import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { nickname, bio, profileImage } = await request.json();

    await db
      .update(users)
      .set({
        nickname: nickname?.slice(0, 25),
        bio: bio?.slice(0, 500),
        profileImage,
      })
      .where(eq(users.id, session.user.id));

    return NextResponse.json({ message: "프로필이 업데이트되었습니다." });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
