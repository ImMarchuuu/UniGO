"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Database,
  FolderKanban,
  GraduationCap,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { API_HEALTH_PATH, apiGet, isApiError } from "@/lib/api-client";

interface BackendHealthResponse {
  status: "ok" | "error";
  service?: string;
  database?: string;
}

interface ModuleCardItem {
  href: string;
  title: string;
  thaiTitle: string;
  description: string;
  phase: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: boolean;
}

const UPCOMING_MODULES: ModuleCardItem[] = [
  {
    href: "/",
    title: "Community Feed",
    thaiTitle: "ฟีดชุมชน & รีวิวการเรียน",
    description:
      "แชร์ประสบการณ์เตรียมสอบ ถาม-ตอบ TCAS และติดตามแฮชแท็กยอดนิยม",
    phase: "Phase 1",
    icon: Users,
  },
  {
    href: "/universities",
    title: "Universities & TCAS",
    thaiTitle: "สำรวจมหาวิทยาลัยและคณะ",
    description:
      "เปรียบเทียบหลักสูตร รอบรับสมัคร และข้อมูลคณะทั่วประเทศ",
    phase: "Phase 2",
    icon: GraduationCap,
  },
  {
    href: "/portfolios",
    title: "Portfolio Showcase",
    thaiTitle: "คลังพอร์ตโฟลิโอ",
    description:
      "ดูตัวอย่างพอร์ตโฟลิโอรุ่นพี่ พร้อมอัปโหลดและจัดการผลงานของตัวเอง",
    phase: "Phase 2",
    icon: FolderKanban,
  },
  {
    href: "/exams",
    title: "Exam Archive",
    thaiTitle: "คลังข้อสอบ & ฝึกทำโจทย์",
    description:
      "รวมแนวข้อสอบ TGAT / TPAT / A-Level พร้อมบันทึกความก้าวหน้า",
    phase: "Phase 3",
    icon: BookOpenCheck,
  },
  {
    href: "/chat",
    title: "Realtime Chat",
    thaiTitle: "ห้องแชตและกลุ่มติว",
    description:
      "พูดคุยแลกเปลี่ยนกับเพื่อนร่วมสนามสอบแบบเรียลไทม์ผ่าน Socket.IO",
    phase: "Phase 3",
    icon: MessageSquare,
  },
  {
    href: "/universities",
    title: "AI TCAS Advisor",
    thaiTitle: "ผู้ช่วยวางแผน TCAS อัจฉริยะ",
    description:
      "วิเคราะห์คะแนน ตรวจโครงสร้างพอร์ต และแนะนำคณะที่เหมาะกับโปรไฟล์ของคุณ",
    phase: "Coming Soon",
    icon: Sparkles,
    highlight: true,
  },
];

export default function HomePage() {
  const {
    user,
    profile,
    isLoading: authLoading,
    isAuthenticated,
    isAdmin,
    needsOnboarding,
    refreshAuth,
  } = useAuth();

  const healthQuery = useQuery({
    queryKey: ["system", "health"],
    queryFn: () => apiGet<BackendHealthResponse>(API_HEALTH_PATH),
    retry: false,
    staleTime: 15_000,
  });

  const isBackendHealthy =
    healthQuery.isSuccess && healthQuery.data?.status === "ok";

  const healthErrorMessage = healthQuery.isError
    ? isApiError(healthQuery.error)
      ? `${healthQuery.error.message} (HTTP ${healthQuery.error.status})`
      : "ไม่สามารถเชื่อมต่อ Backend API ได้ (ตรวจสอบว่า Express server ทำงานอยู่ที่พอร์ต 3000)"
    : null;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl dark:bg-cyan-500/15" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default" className="unigo-ai-gradient border-0">
                <Sparkles className="h-3 w-3" />
                UniGO! AI v2 — Phase 0 Foundation
              </Badge>
              <Badge variant="outline">Next.js App Router + Express Bridge</Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              ยินดีต้อนรับสู่ UniGO<span className="text-primary">!</span>
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              โครงสร้างแอปพลิเคชันยุคใหม่สำหรับชุมชนเตรียมตัวเข้ามหาวิทยาลัยของนักเรียนไทย
              พร้อมเชื่อมต่อ Backend API, Session Auth และเตรียมพื้นที่สำหรับ{" "}
              <span className="font-medium text-foreground">
                AI TCAS Advisor
              </span>
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void healthQuery.refetch();
                void refreshAuth();
              }}
              disabled={healthQuery.isFetching || authLoading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  healthQuery.isFetching || authLoading ? "animate-spin" : ""
                }`}
              />
              รีเฟรชสถานะ
            </Button>
          </div>
        </div>
      </section>

      {/* Live System & Auth Status Grid */}
      <section aria-label="Live system status" className="grid gap-4 md:grid-cols-2">
        {/* Backend Health Card */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="h-4 w-4 text-primary" />
                Backend Health
              </CardTitle>
              <CardDescription>
                ตรวจสอบการเชื่อมต่อผ่าน proxy <code className="text-xs">/api/health</code>
              </CardDescription>
            </div>
            {healthQuery.isPending ? (
              <Badge variant="secondary">Checking...</Badge>
            ) : isBackendHealthy ? (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" />
                Connected
              </Badge>
            ) : (
              <Badge variant="destructive">
                <XCircle className="h-3 w-3" />
                Offline
              </Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {healthQuery.isPending ? (
              <div className="space-y-2">
                <div className="h-4 w-48 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-36 animate-pulse rounded bg-secondary" />
              </div>
            ) : isBackendHealthy ? (
              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-secondary/50 p-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">Service</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {healthQuery.data.service ?? "unigo-backend"}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-muted-foreground">
                    <Database className="h-3 w-3" />
                    Database
                  </dt>
                  <dd className="mt-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    {healthQuery.data.database ?? "connected"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive">
                {healthErrorMessage}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Auth Session Card */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCheck className="h-4 w-4 text-primary" />
                Auth Session
              </CardTitle>
              <CardDescription>
                สถานะผู้ใช้จาก <code className="text-xs">/api/v1/auth/me</code> &amp;{" "}
                <code className="text-xs">/api/v1/profiles/me</code>
              </CardDescription>
            </div>
            {authLoading ? (
              <Badge variant="secondary">Checking...</Badge>
            ) : isAuthenticated ? (
              <Badge variant="success">Authenticated</Badge>
            ) : (
              <Badge variant="warning">Guest</Badge>
            )}
          </CardHeader>
          <CardContent>
            {authLoading ? (
              <div className="space-y-2">
                <div className="h-4 w-52 animate-pulse rounded bg-secondary" />
                <div className="h-4 w-40 animate-pulse rounded bg-secondary" />
              </div>
            ) : isAuthenticated && user ? (
              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-secondary/50 p-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">Account</dt>
                  <dd className="mt-0.5 truncate font-semibold text-foreground">
                    {profile?.displayName || user.username} (@{user.username})
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Role &amp; Onboarding</dt>
                  <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 font-semibold text-foreground">
                    <span className="inline-flex items-center gap-1">
                      {isAdmin && <ShieldCheck className="h-3 w-3 text-primary" />}
                      {user.role}
                    </span>
                    <span className="text-muted-foreground">·</span>
                    <span>{needsOnboarding ? "Needs onboarding" : "Ready"}</span>
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="flex flex-col justify-between gap-3 rounded-xl bg-secondary/50 p-3 sm:flex-row sm:items-center">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  ยังไม่ได้เข้าสู่ระบบ (Guest Mode) — Cookie session{" "}
                  <code className="font-mono">unigo.sid</code> พร้อมใช้งานเมื่อล็อกอิน
                </p>
                <Link
                  href="/login"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  ไปหน้าเข้าสู่ระบบ
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Quick-Nav Modules */}
      <section aria-label="UniGO modules" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              UniGO! &amp; AI Roadmap Modules
            </h2>
            <p className="text-sm text-muted-foreground">
              ทางลัดเข้าสู่แต่ละโมดูลที่จะทยอยเปิดใช้งานใน Phase 1–5
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {UPCOMING_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.title}
                href={mod.href}
                className="group block focus-visible:outline-none"
              >
                <Card
                  className={
                    mod.highlight
                      ? "h-full border-indigo-500/30 bg-gradient-to-br from-indigo-500/5 via-card to-cyan-500/5 transition-all hover:border-indigo-500/60 hover:shadow-md"
                      : "h-full transition-all hover:border-primary/40 hover:shadow-md"
                  }
                >
                  <CardHeader className="space-y-3 pb-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={
                          mod.highlight
                            ? "unigo-ai-gradient flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-xs"
                            : "flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                        }
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge
                        variant={mod.highlight ? "default" : "secondary"}
                        className={
                          mod.highlight ? "unigo-ai-gradient border-0" : ""
                        }
                      >
                        {mod.phase}
                      </Badge>
                    </div>
                    <div>
                      <CardTitle className="flex items-center justify-between text-base">
                        <span>{mod.title}</span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </CardTitle>
                      <p className="mt-0.5 text-xs font-medium text-primary/90">
                        {mod.thaiTitle}
                      </p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {mod.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
