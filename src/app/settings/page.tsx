"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated" && session?.user?.name) {
      fetch(`/api/users/${session.user.name}`)
        .then((r) => r.json())
        .then((data) => {
          setNickname(data.nickname || "");
          setBio(data.bio || "");
          setProfileImage(data.profileImage || "");
        });
    }
  }, [status, session, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname, bio, profileImage }),
    });
    if (res.ok) {
      toast.success("프로필이 업데이트되었습니다!");
    } else {
      const data = await res.json();
      toast.error(data.error);
    }
    setLoading(false);
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[470px]">
      <div className="border-b px-4 py-4">
        <h1 className="text-xl font-semibold text-center">프로필 편집</h1>
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-6 space-y-6">
        {/* Avatar section */}
        <div className="flex items-center gap-4 rounded-2xl bg-muted/50 p-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted">
            <span className="text-xl font-semibold">
              {(nickname || session?.user?.name || "U")[0].toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm">{session?.user?.name}</p>
            <p className="text-sm text-muted-foreground truncate">
              {nickname || "닉네임을 설정하세요"}
            </p>
          </div>
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold block mb-2">닉네임</label>
            <Input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={25}
              placeholder="닉네임"
              className="rounded-lg bg-muted/50 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-2">소개</label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              rows={4}
              placeholder="소개를 작성해주세요"
              className="resize-none rounded-lg bg-muted/50 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-2">
              프로필 이미지 URL
            </label>
            <Input
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="rounded-lg bg-muted/50 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-ig-blue py-2.5 text-sm font-semibold text-white transition hover:bg-ig-blue/90 disabled:opacity-50"
        >
          {loading ? "저장 중..." : "제출"}
        </button>
      </form>
    </div>
  );
}
