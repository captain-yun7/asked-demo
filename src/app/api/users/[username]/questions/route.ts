import { NextResponse } from "next/server";
import { db } from "@/db";
import { questions, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { error: "사용자를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const pendingQuestions = await db
      .select({
        id: questions.id,
        content: questions.content,
        createdAt: questions.createdAt,
      })
      .from(questions)
      .where(
        and(
          eq(questions.toUserId, user.id),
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
