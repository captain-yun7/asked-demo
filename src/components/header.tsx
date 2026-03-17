"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme-provider";
import {
  Heart,
  Inbox,
  Settings,
  LogOut,
  Sun,
  Moon,
  User,
  Menu,
} from "lucide-react";

export function Header() {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[60px] max-w-[935px] items-center justify-between px-5">
        {/* Logo */}
        <Link href="/" className="text-xl font-semibold tracking-tight italic">
          Asked
        </Link>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-full"
          >
            <Sun className="h-[22px] w-[22px] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[22px] w-[22px] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {session?.user ? (
            <>
              <Link href="/">
                <Button variant="ghost" size="icon" className="hidden rounded-full md:inline-flex">
                  <svg className="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
                  </svg>
                </Button>
              </Link>
              <Link href="/inbox">
                <Button variant="ghost" size="icon" className="hidden rounded-full md:inline-flex">
                  <Inbox className="h-[22px] w-[22px]" strokeWidth={1.5} />
                </Button>
              </Link>
              <Link href="/activity">
                <Button variant="ghost" size="icon" className="hidden rounded-full md:inline-flex">
                  <Heart className="h-[22px] w-[22px]" strokeWidth={1.5} />
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <div className="ml-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-foreground/20 bg-muted transition-colors hover:border-foreground/40">
                    <span className="text-xs font-semibold">
                      {session.user.name?.[0]?.toUpperCase() || "U"}
                    </span>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-lg">
                  <DropdownMenuItem>
                    <Link href={`/u/${session.user.name}`} className="flex items-center gap-3 w-full">
                      <User className="h-4 w-4" />
                      프로필
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link href="/settings" className="flex items-center gap-3 w-full">
                      <Settings className="h-4 w-4" />
                      설정
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="flex items-center gap-3 text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    로그아웃
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button className="rounded-lg bg-ig-blue text-white hover:bg-ig-blue/90 font-semibold text-sm px-4">
                  로그인
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="ghost" className="font-semibold text-ig-blue text-sm">
                  가입하기
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
