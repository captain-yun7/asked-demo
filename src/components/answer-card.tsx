"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Send, Bookmark } from "lucide-react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

type AnswerCardProps = {
  answerId: string;
  questionContent: string;
  answerContent: string;
  answerCreatedAt: string;
  username: string;
  nickname: string | null;
  profileImage: string | null;
  likeCount: number;
  liked: boolean;
};

export function AnswerCard({
  answerId,
  questionContent,
  answerContent,
  answerCreatedAt,
  username,
  nickname,
  likeCount: initialLikeCount,
  liked: initialLiked,
}: AnswerCardProps) {
  const { data: session } = useSession();
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);

  const handleLike = async () => {
    if (!session) {
      toast.error("로그인이 필요합니다.");
      return;
    }

    const res = await fetch("/api/like", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answerId }),
    });

    if (res.ok) {
      const data = await res.json();
      setLiked(data.liked);
      setLikeCount((prev) => (data.liked ? prev + 1 : prev - 1));
    }
  };

  const timeAgo = getTimeAgo(new Date(answerCreatedAt));

  return (
    <article className="border-b bg-card">
      {/* Header - Instagram style */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Link href={`/u/${username}`}>
          <div className="ig-ring">
            <div className="ig-ring-inner">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                <span className="text-xs font-semibold">
                  {(nickname || username)[0].toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            href={`/u/${username}`}
            className="text-sm font-semibold hover:opacity-70"
          >
            {username}
          </Link>
        </div>
        <button className="text-foreground hover:opacity-50">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="6" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="12" cy="18" r="1.5" />
          </svg>
        </button>
      </div>

      {/* Content area - acts like the "image" */}
      <div className="px-4 pb-2">
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            익명의 질문
          </p>
          <p className="text-[15px] leading-relaxed text-foreground/80">
            {questionContent}
          </p>
        </div>
        <div className="mt-3">
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
            {answerContent}
          </p>
        </div>
      </div>

      {/* Action buttons - Instagram style */}
      <div className="px-4 pt-1 pb-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className="transition-transform active:scale-75"
            >
              <Heart
                className={`h-6 w-6 ${
                  liked
                    ? "fill-red-500 text-red-500"
                    : "text-foreground hover:opacity-50"
                }`}
                strokeWidth={liked ? 0 : 1.5}
              />
            </button>
            <button className="text-foreground hover:opacity-50">
              <MessageCircle className="h-6 w-6" strokeWidth={1.5} />
            </button>
            <button className="text-foreground hover:opacity-50">
              <Send className="h-6 w-6" strokeWidth={1.5} />
            </button>
          </div>
          <button className="text-foreground hover:opacity-50">
            <Bookmark className="h-6 w-6" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Like count */}
      <div className="px-4 pb-1">
        <p className="text-sm font-semibold">
          좋아요 {likeCount.toLocaleString()}개
        </p>
      </div>

      {/* Username + caption preview */}
      <div className="px-4 pb-1">
        <p className="text-sm">
          <Link href={`/u/${username}`} className="font-semibold mr-1">
            {username}
          </Link>
          <span className="text-foreground/80">
            {answerContent.length > 80
              ? answerContent.slice(0, 80) + "..."
              : ""}
          </span>
        </p>
      </div>

      {/* Time */}
      <div className="px-4 pb-4">
        <p className="text-[10px] uppercase text-muted-foreground tracking-wide">
          {timeAgo}
        </p>
      </div>
    </article>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "방금 전";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}일 전`;
  return date.toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
}
