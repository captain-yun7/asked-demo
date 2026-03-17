"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AnswerCard } from "@/components/answer-card";
import { toast } from "sonner";
import {
  MessageCircleQuestion,
  Link as LinkIcon,
  Send,
  Grid3X3,
  HelpCircle,
  Settings,
} from "lucide-react";
import Link from "next/link";

type UserProfile = {
  id: string;
  username: string;
  nickname: string | null;
  bio: string | null;
  profileImage: string | null;
  followerCount: number;
  followingCount: number;
};

type AnswerItem = {
  answerId: string;
  answerContent: string;
  answerCreatedAt: string;
  questionContent: string;
  likeCount: number;
  liked: boolean;
};

type PendingQuestion = {
  id: string;
  content: string;
  createdAt: string;
};

export default function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const { data: session } = useSession();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [answers, setAnswers] = useState<AnswerItem[]>([]);
  const [pendingQuestions, setPendingQuestions] = useState<PendingQuestion[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"answers" | "questions">("answers");

  useEffect(() => {
    const fetchProfile = async () => {
      const res = await fetch(`/api/users/${username}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data);

        const [answersRes, questionsRes] = await Promise.all([
          fetch(`/api/users/${username}/answers`),
          fetch(`/api/users/${username}/questions`),
        ]);
        if (answersRes.ok) setAnswers(await answersRes.json());
        if (questionsRes.ok) setPendingQuestions(await questionsRes.json());

        if (session?.user?.id) {
          const followRes = await fetch(`/api/follow/status?followingId=${data.id}`);
          if (followRes.ok) {
            const followData = await followRes.json();
            setIsFollowing(followData.following);
          }
        }
      }
      setLoading(false);
    };
    fetchProfile();
  }, [username, session?.user?.id]);

  const handleFollow = async () => {
    if (!session) {
      toast.error("로그인이 필요합니다.");
      return;
    }
    const res = await fetch("/api/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ followingId: user!.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setIsFollowing(data.followed);
      setUser((prev) =>
        prev
          ? { ...prev, followerCount: prev.followerCount + (data.followed ? 1 : -1) }
          : null
      );
    }
  };

  const handleSendQuestion = async () => {
    if (!question.trim()) return;
    setSending(true);
    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toUserId: user!.id, content: question, isAnonymous: true }),
    });
    if (res.ok) {
      toast.success("질문이 전송되었습니다!");
      setQuestion("");
    } else {
      const data = await res.json();
      toast.error(data.error);
    }
    setSending(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/u/${username}`);
    toast.success("프로필 링크가 복사되었습니다!");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-xl font-semibold mb-2">사용자를 찾을 수 없습니다</p>
        <p className="text-sm text-muted-foreground">존재하지 않는 프로필입니다.</p>
      </div>
    );
  }

  const isOwnProfile = session?.user?.id === user.id;

  return (
    <div className="mx-auto max-w-[935px]">
      {/* ── Profile Header ── Instagram-style */}
      <div className="px-4 pt-6 pb-4 md:px-0">
        <div className="flex items-start gap-6 md:gap-20">
          {/* Avatar */}
          <div className="shrink-0">
            <div className="ig-ring">
              <div className="ig-ring-inner">
                <div className="flex h-20 w-20 md:h-[150px] md:w-[150px] items-center justify-center rounded-full bg-muted">
                  <span className="text-2xl md:text-5xl font-semibold">
                    {(user.nickname || user.username)[0].toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 pt-1">
            {/* Username row */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <h1 className="text-xl font-normal">{user.username}</h1>
              {isOwnProfile ? (
                <div className="flex gap-2">
                  <Link href="/settings">
                    <Button variant="secondary" size="sm" className="rounded-lg text-sm font-semibold h-8">
                      프로필 편집
                    </Button>
                  </Link>
                  <Button variant="ghost" size="icon" className="rounded-full h-8 w-8" onClick={handleCopyLink}>
                    <LinkIcon className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button
                    onClick={handleFollow}
                    size="sm"
                    className={`rounded-lg text-sm font-semibold h-8 px-6 ${
                      isFollowing
                        ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                        : "bg-ig-blue text-white hover:bg-ig-blue/90"
                    }`}
                  >
                    {isFollowing ? "팔로잉" : "팔로우"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="rounded-lg text-sm font-semibold h-8"
                    onClick={() => document.getElementById("ask-box")?.focus()}
                  >
                    질문하기
                  </Button>
                </div>
              )}
            </div>

            {/* Stats row - Desktop */}
            <div className="hidden md:flex items-center gap-8 mb-4">
              <span className="text-base">
                답변 <strong>{answers.length}</strong>
              </span>
              <span className="text-base">
                팔로워 <strong>{user.followerCount}</strong>
              </span>
              <span className="text-base">
                팔로잉 <strong>{user.followingCount}</strong>
              </span>
            </div>

            {/* Bio - Desktop */}
            <div className="hidden md:block">
              {user.nickname && user.nickname !== user.username && (
                <p className="text-sm font-semibold">{user.nickname}</p>
              )}
              {user.bio && (
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{user.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Bio - Mobile */}
        <div className="mt-3 md:hidden">
          {user.nickname && user.nickname !== user.username && (
            <p className="text-sm font-semibold">{user.nickname}</p>
          )}
          {user.bio && (
            <p className="text-sm whitespace-pre-wrap leading-relaxed">{user.bio}</p>
          )}
        </div>

        {/* Stats row - Mobile */}
        <div className="mt-4 flex items-center justify-around border-y py-3 md:hidden">
          <div className="flex flex-col items-center">
            <span className="text-sm font-semibold">{answers.length}</span>
            <span className="text-xs text-muted-foreground">답변</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm font-semibold">{user.followerCount}</span>
            <span className="text-xs text-muted-foreground">팔로워</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm font-semibold">{user.followingCount}</span>
            <span className="text-xs text-muted-foreground">팔로잉</span>
          </div>
        </div>
      </div>

      {/* ── Ask Question Box ── */}
      {!isOwnProfile && (
        <div className="border-y md:border md:rounded-lg px-4 py-4 md:mx-0 md:mb-4">
          <Textarea
            id="ask-box"
            placeholder={`${user.nickname || user.username}에게 익명으로 질문하기...`}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={500}
            rows={2}
            className="resize-none border-0 bg-transparent p-0 text-sm focus-visible:ring-0 placeholder:text-muted-foreground/60"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">익명으로 전송됩니다</span>
            <Button
              size="sm"
              onClick={handleSendQuestion}
              disabled={!question.trim() || sending}
              className="rounded-lg bg-ig-blue text-white hover:bg-ig-blue/90 font-semibold text-sm h-8"
            >
              {sending ? "전송 중..." : "보내기"}
            </Button>
          </div>
        </div>
      )}

      {/* ── Tabs ── Instagram style */}
      <div className="flex border-t">
        <button
          onClick={() => setActiveTab("answers")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-t -mt-px ${
            activeTab === "answers"
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Grid3X3 className="h-3.5 w-3.5" />
          답변
        </button>
        <button
          onClick={() => setActiveTab("questions")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-t -mt-px ${
            activeTab === "questions"
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          받은 질문
        </button>
      </div>

      {/* ── Tab Content ── */}
      {activeTab === "answers" ? (
        answers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-foreground">
              <MessageCircleQuestion className="h-8 w-8" strokeWidth={1} />
            </div>
            <h3 className="text-2xl font-bold mb-1">아직 답변이 없습니다</h3>
            <p className="text-sm text-muted-foreground">
              질문을 보내면 답변이 여기에 표시됩니다.
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-[470px]">
            {answers.map((answer) => (
              <AnswerCard
                key={answer.answerId}
                answerId={answer.answerId}
                questionContent={answer.questionContent}
                answerContent={answer.answerContent}
                answerCreatedAt={answer.answerCreatedAt}
                username={user.username}
                nickname={user.nickname}
                profileImage={user.profileImage}
                likeCount={answer.likeCount}
                liked={answer.liked}
              />
            ))}
          </div>
        )
      ) : pendingQuestions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-foreground">
            <HelpCircle className="h-8 w-8" strokeWidth={1} />
          </div>
          <h3 className="text-2xl font-bold mb-1">대기 중인 질문이 없습니다</h3>
          <p className="text-sm text-muted-foreground">
            새로운 질문이 오면 여기에 표시됩니다.
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-[470px] divide-y">
          {pendingQuestions.map((q) => (
            <div key={q.id} className="px-4 py-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                  <span className="text-xs">?</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-muted-foreground mb-1">익명</p>
                  <p className="text-[15px] leading-relaxed">{q.content}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {new Date(q.createdAt).toLocaleDateString("ko-KR")}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
