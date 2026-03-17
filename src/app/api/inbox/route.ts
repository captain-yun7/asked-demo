import { NextResponse } from "next/server";
import { db } from "@/db";
import { questions, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const pendingQuestions = await db
      .select({
        id: questions.id,
        content: questions.content,
        isAnonymous: questions.isAnonymous,
        fromUsername: users.username,
        createdAt: questions.createdAt,
      })
      .from(questions)
      .leftJoin(users, eq(questions.fromUserId, users.id))
      .where(
        and(
          eq(questions.toUserId, session.user.id),
          eq(questions.status, "pending")
        )
      )
      .orderBy(desc(questions.createdAt));

    return NextResponse.json(pendingQuestions);
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
