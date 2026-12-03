import { ArrowLeft, QrCode, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = { title: "Verify a result report" };

async function go(formData: FormData) {
  "use server";
  const code = String(formData.get("code") ?? "").trim().toUpperCase().slice(0, 24);
  redirect(`/verify/${encodeURIComponent(code || "-")}`);
}

/** Public page — no sign-in. Confirms a printed report's verification code. */
export default function VerifyPage() {
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center bg-background px-5 py-12">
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

        <div className="panel-card shadow-sm sm:p-7">
          <span className="saas-badge badge-sky">
            <QrCode className="size-3.5" aria-hidden="true" /> Report Verification
          </span>
          <h1 className="font-display mt-3 text-2xl font-extrabold uppercase sm:text-3xl">Verify a result report</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the code printed on the PDF report (e.g. <span className="font-mono-code font-semibold text-foreground">CKZ-7KQ2-M9XD-P4TA</span>).
          </p>
          <form action={go} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Verification code</Label>
              <Input
                id="code"
                name="code"
                className="font-mono-code h-11 uppercase tracking-wider"
                placeholder="CKZ-XXXX-XXXX-XXXX"
                autoComplete="off"
                required
                maxLength={24}
              />
            </div>
            <Button type="submit" className="h-11 w-full font-bold uppercase">
              Verify
            </Button>
          </form>
          <p className="mt-5 flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
            Privacy-safe lookup: candidate names and scores are never exposed publicly.
          </p>
        </div>
      </div>
    </main>
  );
}
