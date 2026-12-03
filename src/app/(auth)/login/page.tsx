import { ArrowLeft, LockKeyhole, ShieldCheck, Timer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Brand } from "@/components/layout/brand";
import { LoginForm, type DemoAccount } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

function demoAccounts(): DemoAccount[] {
  const password = process.env.DEMO_LOGIN_PASSWORD || "12345678";
  return [
    { group: "Admin", label: "Amara Okafor", badge: "Admin", email: "admin@codekaizen.test", password },
    { group: "Teachers", label: "Daniel Reyes", badge: "Examiner", email: "d.reyes@codekaizen.test", password },
    { group: "Teachers", label: "Priya Nair", badge: "Examiner · Empty", email: "p.nair@codekaizen.test", password },
    { group: "Candidates", label: "Lena Fischer", badge: "Candidate", email: "lena.fischer@codekaizen.test", password },
    { group: "Candidates", label: "Omar Haddad", badge: "Candidate", email: "omar.haddad@codekaizen.test", password },
    { group: "Candidates", label: "Sofia Marin", badge: "Candidate", email: "sofia.marin@codekaizen.test", password },
  ];
}

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#141110] p-12 text-[#faf3e4] lg:flex">
        {/* Warm golden-hour terracotta glow accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[#ef4a23]/20 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-[#ffd46e]/12 blur-[110px]"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Brand inverted />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#faf3e4]/20 bg-[#faf3e4]/10 px-3.5 py-2 text-xs font-bold tracking-wide text-[#faf3e4] uppercase transition-colors hover:bg-[#ffd46e] hover:text-[#141110]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Home
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <span className="saas-badge badge-butter">Track 5.3 · Failure-Resilient Platform</span>
          <h1 className="font-display mt-5 text-5xl leading-[0.9] font-extrabold tracking-tight text-[#faf3e4] uppercase">
            Examinations
            <span className="font-playfair block font-light tracking-[-0.03em] text-[#ffd46e] lowercase">
              you can defend.
            </span>
          </h1>
          <p className="font-playfair mt-4 text-lg leading-relaxed text-[#faf3e4]/80">
            Author, schedule, deliver and grade assessments with role-based access, frozen marking schemes and a full
            incident trail.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {[
              {
                icon: ShieldCheck,
                badge: "bg-[#b9c48a] text-[#141110]",
                text: "Server-enforced roles for administrators, examiners and candidates",
              },
              {
                icon: LockKeyhole,
                badge: "bg-[#8fc6e8] text-[#141110]",
                text: "Answer keys never leave the server during an attempt",
              },
              {
                icon: Timer,
                badge: "bg-[#ffd46e] text-[#141110]",
                text: "Failure-resilient exams: answers survive outages and refreshes, and the server-kept timer never grants extra time",
              },
            ].map(({ icon: Icon, badge, text }) => (
              <li
                key={text}
                className="flex items-start gap-3 rounded-xl border border-[#faf3e4]/15 bg-[#faf3e4]/[0.06] p-3.5"
              >
                <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md ${badge}`}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-[#faf3e4]/90">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-[#faf3e4]/12 pt-5 text-xs text-[#faf3e4]/75">
          <span className="font-mono-code">TechnoVerse 5.0 · Web-e-Thon</span>
          <span className="saas-badge badge-sage">All Systems Operational</span>
        </div>
      </section>

      <main id="main" className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="ckz-reveal panel-card w-full max-w-lg shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Brand />
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-bold uppercase hover:bg-[#ffd46e] hover:text-[#141110]"
            >
              <ArrowLeft className="size-3" aria-hidden="true" /> Home
            </Link>
          </div>
          <span className="saas-badge badge-tomato">Exam Portal Auth</span>
          <h2 className="font-display mt-3 text-3xl font-extrabold uppercase">Sign in</h2>
          <p className="mt-1 text-sm text-muted-foreground">Use your institutional account or choose a 1-click preset below.</p>
          <Suspense>
            <LoginForm demo={demoAccounts()} />
          </Suspense>
          <p className="mt-6 border-t pt-4 text-sm text-muted-foreground">
            Checking a result report?{" "}
            <Link href="/verify" className="font-bold text-primary hover:underline">
              Verify a report
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
