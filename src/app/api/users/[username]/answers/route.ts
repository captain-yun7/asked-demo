import { NextResponse } from "next/server";
import { db } from "@/db";
import { answers, questions, users, likes } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";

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

    const userAnswers = await db
      .select({
        answerId: answers.id,
        answerContent: answers.content,
        answerCreatedAt: answers.createdAt,
        questionContent: questions.content,
        likeCount: sql<number>`(SELECT COUNT(*) FROM likes WHERE likes.answer_id = ${answers.id})`,
      })
      .from(answers)
      .innerJoin(questions, eq(answers.questionId, questions.id))
      .where(eq(answers.userId, user.id))
      .orderBy(desc(answers.createdAt));

    const session = await auth();
    let likedSet = new Set<string>();

    if (session?.user?.id) {
      const userLikes = await db
        .select({ answerId: likes.answerId })
        .from(likes)
        .where(eq(likes.userId, session.user.id));
      likedSet = new Set(userLikes.map((l) => l.answerId));
    }

    return NextResponse.json(
      userAnswers.map((a) => ({ ...a, liked: likedSet.has(a.answerId) }))
    );
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
