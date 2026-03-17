import { NextResponse } from "next/server";
import { db } from "@/db";
import { answers, questions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { questionId, content } = await request.json();

    if (!questionId || !content) {
      return NextResponse.json(
        { error: "필수 항목을 입력해주세요." },
        { status: 400 }
      );
    }

    const [question] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);

    if (!question || question.toUserId !== session.user.id) {
      return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
    }

    await db.insert(answers).values({
      questionId,
      userId: session.user.id,
      content,
    });

    await db
      .update(questions)
      .set({ status: "answered" })
      .where(eq(questions.id, questionId));

    return NextResponse.json({ message: "답변이 등록되었습니다!" });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
