"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { AnswerCard } from "@/components/answer-card";
import Link from "next/link";

type FeedItem = {
  answerId: string;
  answerContent: string;
  answerCreatedAt: string;
  questionContent: string;
  userId: string;
  username: string;
  nickname: string | null;
  profileImage: string | null;
  likeCount: number;
  liked: boolean;
};

export default function HomePage() {
  const { data: session, status } = useSession();
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/feed")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setFeed(data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    );
  }

  /* ── Landing for non-logged-in users ── */
  if (!session) {
    return (
      <div className="flex min-h-[calc(100vh-60px)] flex-col items-center justify-center px-4 text-center">
        {/* Instagram-style logo */}
        <h1 className="mb-4 text-5xl font-semibold italic tracking-tight">
          Asked
        </h1>
        <p className="mb-8 max-w-sm text-base text-muted-foreground leading-relaxed">
          친구에게 익명으로 질문하고, 솔직한 답변을 받아보세요.
        </p>

        <div className="w-full max-w-[350px] space-y-3">
          <Link href="/register" className="block">
            <button className="w-full rounded-lg bg-ig-blue py-2.5 text-sm font-semibold text-white transition hover:bg-ig-blue/90">
              가입하기
            </button>
          </Link>
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold text-muted-foreground">
              또는
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>
          <Link href="/login" className="block">
            <button className="w-full rounded-lg border py-2.5 text-sm font-semibold transition hover:bg-muted">
              로그인
            </button>
          </Link>
        </div>
      </div>
    );
  }

  /* ── Feed ── */
  return (
    <div className="mx-auto max-w-[470px]">
      {/* Stories placeholder bar */}
      <div className="flex gap-4 overflow-x-auto border-b px-4 py-4 md:rounded-lg md:border md:mb-4 scrollbar-hide">
        <Link
          href={`/u/${session.user?.name}`}
          className="flex flex-col items-center gap-1"
        >
          <div className="ig-ring">
            <div className="ig-ring-inner">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <span className="text-lg font-semibold">
                  {session.user?.name?.[0]?.toUpperCase() || "U"}
                </span>
              </div>
            </div>
          </div>
          <span className="text-[11px] max-w-[66px] truncate">내 프로필</span>
        </Link>
      </div>

      {feed.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-foreground">
            <svg
              className="h-10 w-10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <h3 className="text-base font-semibold mb-1">팔로우한 사람의 답변</h3>
          <p className="text-sm text-muted-foreground max-w-[280px]">
            다른 사용자를 팔로우하면 답변이 여기에 나타납니다.
          </p>
        </div>
      ) : (
        <div>
          {feed.map((item) => (
            <AnswerCard
              key={item.answerId}
              answerId={item.answerId}
              questionContent={item.questionContent}
              answerContent={item.answerContent}
              answerCreatedAt={item.answerCreatedAt}
              username={item.username}
              nickname={item.nickname}
              profileImage={item.profileImage}
              likeCount={item.likeCount}
              liked={item.liked}
            />
          ))}
        </div>
      )}
    </div>
  );
}
