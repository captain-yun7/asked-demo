import { NextResponse } from "next/server";
import { db } from "@/db";
import { answers, questions, users, follows, likes } from "@/db/schema";
import { eq, desc, sql, inArray } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();

    let feedAnswers;

    if (session?.user?.id) {
      const followingIds = await db
        .select({ followingId: follows.followingId })
        .from(follows)
        .where(eq(follows.followerId, session.user.id));

      const ids = followingIds.map((f) => f.followingId);

      if (ids.length === 0) {
        feedAnswers = await db
          .select({
            answerId: answers.id,
            answerContent: answers.content,
            answerCreatedAt: answers.createdAt,
            questionContent: questions.content,
            questionIsAnonymous: questions.isAnonymous,
            userId: users.id,
            username: users.username,
            nickname: users.nickname,
            profileImage: users.profileImage,
            likeCount: sql<number>`(SELECT COUNT(*) FROM likes WHERE likes.answer_id = ${answers.id})`,
          })
          .from(answers)
          .innerJoin(questions, eq(answers.questionId, questions.id))
          .innerJoin(users, eq(answers.userId, users.id))
          .orderBy(desc(answers.createdAt))
          .limit(50);
      } else {
        feedAnswers = await db
          .select({
            answerId: answers.id,
            answerContent: answers.content,
            answerCreatedAt: answers.createdAt,
            questionContent: questions.content,
            questionIsAnonymous: questions.isAnonymous,
            userId: users.id,
            username: users.username,
            nickname: users.nickname,
            profileImage: users.profileImage,
            likeCount: sql<number>`(SELECT COUNT(*) FROM likes WHERE likes.answer_id = ${answers.id})`,
          })
          .from(answers)
          .innerJoin(questions, eq(answers.questionId, questions.id))
          .innerJoin(users, eq(answers.userId, users.id))
          .where(inArray(answers.userId, ids))
          .orderBy(desc(answers.createdAt))
          .limit(50);
      }

      // Get user's liked answer ids
      const userLikes = await db
        .select({ answerId: likes.answerId })
        .from(likes)
        .where(eq(likes.userId, session.user.id));

      const likedSet = new Set(userLikes.map((l) => l.answerId));

      return NextResponse.json(
        feedAnswers.map((a) => ({ ...a, liked: likedSet.has(a.answerId) }))
      );
    }

    // Not logged in - show latest
    feedAnswers = await db
      .select({
        answerId: answers.id,
        answerContent: answers.content,
        answerCreatedAt: answers.createdAt,
        questionContent: questions.content,
        questionIsAnonymous: questions.isAnonymous,
        userId: users.id,
        username: users.username,
        nickname: users.nickname,
        profileImage: users.profileImage,
        likeCount: sql<number>`(SELECT COUNT(*) FROM likes WHERE likes.answer_id = ${answers.id})`,
      })
      .from(answers)
      .innerJoin(questions, eq(answers.questionId, questions.id))
      .innerJoin(users, eq(answers.userId, users.id))
      .orderBy(desc(answers.createdAt))
      .limit(50);

    return NextResponse.json(
      feedAnswers.map((a) => ({ ...a, liked: false }))
    );
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
