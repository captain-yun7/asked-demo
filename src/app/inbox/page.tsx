"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  MessageCircleQuestion,
  Send,
  X,
  Inbox as InboxIcon,
} from "lucide-react";

type Question = {
  id: string;
  content: string;
  isAnonymous: boolean;
  fromUsername: string | null;
  createdAt: string;
};

export default function InboxPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerContent, setAnswerContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/inbox")
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setQuestions(data);
        })
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  const handleAnswer = async (questionId: string) => {
    if (!answerContent.trim()) return;
    setSubmitting(true);
    const res = await fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, content: answerContent }),
    });
    if (res.ok) {
      toast.success("답변이 등록되었습니다!");
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
      setAnsweringId(null);
      setAnswerContent("");
    } else {
      const data = await res.json();
      toast.error(data.error);
    }
    setSubmitting(false);
  };

  const handleReject = async (questionId: string) => {
    const res = await fetch(`/api/questions/${questionId}/reject`, { method: "POST" });
    if (res.ok) {
      toast.success("질문을 거절했습니다.");
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[470px]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b">
        <h1 className="text-base font-semibold">받은 질문</h1>
        <span className="text-sm text-muted-foreground">{questions.length}개</span>
      </div>

      {questions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 border-foreground">
            <InboxIcon className="h-10 w-10" strokeWidth={1} />
          </div>
          <h3 className="text-xl font-bold mb-1">받은 질문이 없습니다</h3>
          <p className="text-sm text-muted-foreground mb-4 max-w-[240px]">
            프로필 링크를 공유하면 익명 질문을 받을 수 있어요
          </p>
          <Button
            onClick={() => {
              navigator.clipboard.writeText(
                `${window.location.origin}/u/${session?.user?.name}`
              );
              toast.success("프로필 링크가 복사되었습니다!");
            }}
            className="rounded-lg bg-ig-blue text-white hover:bg-ig-blue/90 font-semibold text-sm"
          >
            내 프로필 링크 복사
          </Button>
        </div>
      ) : (
        <div className="divide-y">
          {questions.map((q) => (
            <div key={q.id} className="px-4 py-4">
              {/* Question header */}
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500">
                  <span className="text-sm text-white font-bold">?</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">
                      {q.isAnonymous ? "익명" : q.fromUsername ? `@${q.fromUsername}` : "알 수 없음"}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">
                        {new Date(q.createdAt).toLocaleDateString("ko-KR")}
                      </span>
                      <button
                        onClick={() => handleReject(q.id)}
                        className="rounded-full p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-[15px] leading-relaxed">{q.content}</p>

                  {answeringId === q.id ? (
                    <div className="mt-3 space-y-2">
                      <Textarea
                        placeholder="답변을 작성하세요..."
                        value={answerContent}
                        onChange={(e) => setAnswerContent(e.target.value)}
                        rows={3}
                        autoFocus
                        className="resize-none text-sm"
                      />
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-sm"
                          onClick={() => { setAnsweringId(null); setAnswerContent(""); }}
                        >
                          취소
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleAnswer(q.id)}
                          disabled={!answerContent.trim() || submitting}
                          className="rounded-lg bg-ig-blue text-white hover:bg-ig-blue/90 font-semibold text-sm"
                        >
                          {submitting ? "등록 중..." : "답변하기"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setAnsweringId(q.id)}
                      className="mt-2 text-sm font-semibold text-ig-blue hover:text-ig-blue/80 transition-colors"
                    >
                      답변하기
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
