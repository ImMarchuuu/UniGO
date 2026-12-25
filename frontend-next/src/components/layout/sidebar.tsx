"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenCheck,
  FolderKanban,
  GraduationCap,
  Home,
  MessageSquare,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  thaiLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Community", thaiLabel: "ฟีดชุมชน", icon: Home },
  {
    href: "/universities",
    label: "Universities",
    thaiLabel: "มหาวิทยาลัย",
    icon: GraduationCap,
  },
  {
    href: "/portfolios",
    label: "Portfolios",
    thaiLabel: "พอร์ตโฟลิโอ",
    icon: FolderKanban,
  },
  {
    href: "/exams",
    label: "Exams",
    thaiLabel: "คลังข้อสอบ",
    icon: BookOpenCheck,
  },
  { href: "/chat", label: "Chat", thaiLabel: "แชต", icon: MessageSquare },
];

const ACCOUNT_NAV_ITEMS: NavItem[] = [
  { href: "/profile", label: "Profile", thaiLabel: "โปรไฟล์", icon: User },
  { href: "/settings", label: "Settings", thaiLabel: "ตั้งค่า", icon: Settings },
  {
    href: "/admin",
    label: "Admin",
    thaiLabel: "ผู้ดูแลระบบ",
    icon: ShieldCheck,
    adminOnly: true,
  },
];

export interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
  showCloseButton?: boolean;
}

export function Sidebar({
  className,
  onNavigate,
  showCloseButton = false,
}: SidebarProps) {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderLink = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        className={cn(
          "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
          active
            ? "bg-accent text-accent-foreground shadow-2xs"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
        )}
      >
        <Icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            active
              ? "text-primary"
              : "text-muted-foreground group-hover:text-foreground"
          )}
        />
        <span className="truncate">{item.label}</span>
        <span className="ml-auto text-[11px] font-normal text-muted-foreground/80">
          {item.thaiLabel}
        </span>
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 focus-visible:outline-none"
        >
          <div className="unigo-ai-gradient flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm">
            UG
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-none tracking-tight text-foreground">
              UniGO<span className="text-primary">!</span>
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
              TCAS &amp; Campus Hub
            </span>
          </div>
        </Link>

        {showCloseButton && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <Separator />

      {/* Navigation */}
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
        {/* Highlighted AI TCAS Advisor Entry */}
        <div className="relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/10 via-violet-500/10 to-cyan-500/10 p-3.5 dark:border-indigo-400/25 dark:from-indigo-500/15 dark:via-violet-500/15 dark:to-cyan-500/15">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI TCAS Advisor
            </span>
            <Badge
              variant="secondary"
              className="border-indigo-500/25 bg-indigo-500/15 px-2 py-0 text-[10px] font-semibold text-indigo-700 dark:text-indigo-200"
            >
              Coming Soon
            </Badge>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            ผู้ช่วยวางแผนยื่นพอร์ตและคำนวณโอกาสติด TCAS ด้วย AI
          </p>
        </div>

        <nav aria-label="Primary navigation" className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            Explore
          </p>
          {PRIMARY_NAV_ITEMS.map(renderLink)}
        </nav>

        <nav aria-label="Account navigation" className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            Account
          </p>
          {ACCOUNT_NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin).map(
            renderLink
          )}
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-sidebar-border px-4 py-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>UniGO! Next v2</span>
          <Badge variant="outline" className="text-[10px]">
            Phase 0
          </Badge>
        </div>
      </div>
    </aside>
  );
}
