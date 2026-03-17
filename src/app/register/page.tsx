"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const username = formData.get("username") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.error);
      setLoading(false);
      return;
    }

    toast.success("회원가입 완료! 로그인해주세요.");
    router.push("/login");
  };

  return (
    <div className="flex min-h-[calc(100vh-60px)] items-center justify-center px-4">
      <div className="w-full max-w-[350px] space-y-3">
        {/* Card */}
        <div className="rounded-sm border bg-card px-10 py-10">
          <h1 className="mb-2 text-center text-4xl font-semibold italic tracking-tight">
            Asked
          </h1>
          <p className="mb-6 text-center text-sm font-semibold text-muted-foreground leading-snug">
            친구들의 익명 질문을 받고 답변을 공유하세요.
          </p>

          <form onSubmit={handleSubmit} className="space-y-2">
            <Input
              name="email"
              type="email"
              placeholder="이메일"
              required
              className="h-9 rounded-sm bg-muted/50 text-xs placeholder:text-muted-foreground/60"
            />
            <Input
              name="username"
              placeholder="사용자 이름"
              pattern="[a-zA-Z0-9_]{3,30}"
              required
              className="h-9 rounded-sm bg-muted/50 text-xs placeholder:text-muted-foreground/60"
            />
            <Input
              name="password"
              type="password"
              placeholder="비밀번호"
              minLength={6}
              required
              className="h-9 rounded-sm bg-muted/50 text-xs placeholder:text-muted-foreground/60"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-lg bg-ig-blue py-2 text-sm font-semibold text-white transition hover:bg-ig-blue/90 disabled:opacity-50"
            >
              {loading ? "가입 중..." : "가입하기"}
            </button>
          </form>

          <p className="mt-4 text-center text-[11px] text-muted-foreground leading-relaxed">
            가입하면 Asked의 약관에 동의하게 됩니다.
          </p>
        </div>

        {/* Login card */}
        <div className="rounded-sm border bg-card px-10 py-5 text-center text-sm">
          계정이 있으신가요?{" "}
          <Link href="/login" className="font-semibold text-ig-blue">
            로그인
          </Link>
        </div>
      </div>
    </div>
  );
}
