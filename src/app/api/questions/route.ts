import { NextResponse } from "next/server";
import { db } from "@/db";
import { questions } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { toUserId, content, isAnonymous } = await request.json();

    if (!toUserId || !content) {
      return NextResponse.json(
        { error: "필수 항목을 입력해주세요." },
        { status: 400 }
      );
    }

    if (content.length > 500) {
      return NextResponse.json(
        { error: "질문은 500자 이내로 작성해주세요." },
        { status: 400 }
      );
    }

    const session = await auth();
    const fromUserId =
      !isAnonymous && session?.user?.id ? session.user.id : null;

    await db.insert(questions).values({
      toUserId,
      fromUserId,
      content,
      isAnonymous: isAnonymous ?? true,
    });

    return NextResponse.json({ message: "질문이 전송되었습니다!" });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
