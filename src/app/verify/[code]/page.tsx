import { ArrowLeft, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Brand } from "@/components/layout/brand";
import { Card, CardContent } from "@/components/ui/card";
import { ResultsService } from "@/services/results/results.service";

export const metadata: Metadata = { title: "Verification result", robots: { index: false } };

export default function VerifyCodePage({ params }: { params: Promise<{ code: string }> }) {
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center bg-background px-5 py-10">
      <div className="ckz-reveal w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Brand />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-bold uppercase hover:bg-[#ffd46e] hover:text-[#141110]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Home
          </Link>
        </div>
        <Suspense fallback={<p className="font-mono-code text-sm text-muted-foreground">Checking…</p>}>
          <Outcome params={params} />
        </Suspense>
        <Link href="/verify" className="mt-6 inline-block text-sm font-bold text-primary hover:underline">
          Verify another code
        </Link>
      </div>
    </main>
  );
}

async function Outcome({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const code = decodeURIComponent((await params).code).slice(0, 40);
  const r = await ResultsService.verify(code);
  const date = r ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(r.issuedAt) : "";

  const view =
    !r
      ? {
          icon: ShieldX,
          tone: "border-destructive/50",
          badge: "badge-pink",
          iconCls: "text-destructive",
          title: "Invalid",
          text: `No report was issued with the code ${code}. Check it for typos.`,
        }
      : r.status === "revoked"
        ? {
            icon: ShieldAlert,
            tone: "border-warning/60",
            badge: "badge-butter",
            iconCls: "text-warning-text",
            title: "Revoked",
            text: "This report was issued but has since been withdrawn by the examiner. It is no longer valid.",
          }
        : {
            icon: ShieldCheck,
            tone: "border-success/50",
            badge: "badge-sage",
            iconCls: "text-success",
            title: "Valid",
            text: "This code matches a result report issued by CodeKaizen Exams.",
          };

  return (
    <Card className={`border-[1.5px] shadow-sm ${view.tone}`}>
      <CardContent className="p-6">
        <div className="flex items-start gap-3.5">
          <view.icon className={`mt-0.5 size-7 shrink-0 ${view.iconCls}`} aria-hidden />
          <div>
            <span className={`saas-badge ${view.badge}`}>Verification Status</span>
            <h1 className="font-display mt-2 text-xl font-extrabold uppercase">{view.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{view.text}</p>
          </div>
        </div>
        {r && (
          <dl className="mt-5 grid grid-cols-[7rem_1fr] gap-y-2.5 rounded-lg border bg-muted/50 p-3.5 text-sm">
            <dt className="text-muted-foreground">Code</dt>
            <dd className="font-mono-code font-semibold">{r.code}</dd>
            <dt className="text-muted-foreground">Examination</dt>
            <dd className="font-medium">{r.examTitle}</dd>
            <dt className="text-muted-foreground">Issued</dt>
            <dd>{date}</dd>
          </dl>
        )}
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          For privacy, verification never shows the candidate&apos;s name, score, contact details or answers. Compare the code and issue
          date with the printed report.
        </p>
      </CardContent>
    </Card>
  );
}
