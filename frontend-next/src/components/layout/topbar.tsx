"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, LogOut, Menu, Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useAuth } from "@/hooks/use-auth";

export interface TopbarProps {
  onOpenMobileNav: () => void;
}

function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return "UG";
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

export function Topbar({ onOpenMobileNav }: TopbarProps) {
  const router = useRouter();
  const { user, profile, isLoading, isAuthenticated, isAdmin, logout } =
    useAuth();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push("/search");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success("ออกจากระบบแล้ว");
    } catch {
      toast.error("ไม่สามารถออกจากระบบได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const displayName =
    profile?.displayName ||
    user?.profile?.displayName ||
    user?.username ||
    "UniGO Member";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/85 px-4 backdrop-blur-md lg:px-6">
      {/* Mobile Menu Trigger */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className="lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Global Search */}
      <form
        onSubmit={handleSearchSubmit}
        role="search"
        className="relative flex-1 max-w-md"
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="ค้นหามหาวิทยาลัย, พอร์ต, ข้อสอบ, โพสต์..."
          aria-label="Global search"
          className="h-9 bg-secondary/60 pl-9 pr-3 border-transparent focus-visible:border-input focus-visible:bg-background"
        />
      </form>

      {/* Right Controls */}
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />

        {isLoading ? (
          <div
            aria-label="Loading session"
            className="h-9 w-28 animate-pulse rounded-full bg-secondary"
          />
        ) : isAuthenticated && user ? (
          <div className="flex items-center gap-1.5">
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-3 text-sm transition-colors hover:bg-secondary"
            >
              <Avatar className="h-7 w-7">
                <AvatarImage
                  src={profile?.avatarUrl ?? undefined}
                  alt={displayName}
                />
                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-[120px] truncate font-medium sm:inline">
                {displayName}
              </span>
              {isAdmin && (
                <Badge
                  variant="secondary"
                  className="hidden gap-0.5 px-1.5 py-0 text-[10px] md:inline-flex"
                >
                  <ShieldCheck className="h-3 w-3 text-primary" />
                  Admin
                </Badge>
              )}
            </Link>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              disabled={isLoggingOut}
              aria-label="Sign out"
              title="ออกจากระบบ (Sign out)"
            >
              <LogOut className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        ) : (
          <Link
            href="/login"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
          >
            <LogIn className="h-4 w-4" />
            <span className="hidden sm:inline">เข้าสู่ระบบ</span>
            <span className="sm:hidden">Login</span>
          </Link>
        )}
      </div>
    </header>
  );
}
