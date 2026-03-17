"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      toast.error("이메일 또는 비밀번호가 올바르지 않습니다.");
      setLoading(false);
    } else {
      toast.success("로그인 성공!");
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-60px)] items-center justify-center px-4">
      <div className="w-full max-w-[350px] space-y-3">
        {/* Card */}
        <div className="rounded-sm border bg-card px-10 py-10">
          <h1 className="mb-8 text-center text-4xl font-semibold italic tracking-tight">
            Asked
          </h1>
          <form onSubmit={handleSubmit} className="space-y-2">
            <Input
              name="email"
              type="email"
              placeholder="이메일"
              required
              className="h-9 rounded-sm bg-muted/50 text-xs placeholder:text-muted-foreground/60"
            />
            <Input
              name="password"
              type="password"
              placeholder="비밀번호"
              required
              className="h-9 rounded-sm bg-muted/50 text-xs placeholder:text-muted-foreground/60"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-lg bg-ig-blue py-2 text-sm font-semibold text-white transition hover:bg-ig-blue/90 disabled:opacity-50"
            >
              {loading ? "로그인 중..." : "로그인"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold text-muted-foreground">
              또는
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <p className="text-center text-xs text-muted-foreground">
            비밀번호를 잊으셨나요?
          </p>
        </div>

        {/* Sign up card */}
        <div className="rounded-sm border bg-card px-10 py-5 text-center text-sm">
          계정이 없으신가요?{" "}
          <Link href="/register" className="font-semibold text-ig-blue">
            가입하기
          </Link>
        </div>
      </div>
    </div>
  );
}
