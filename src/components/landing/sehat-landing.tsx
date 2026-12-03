"use client";

import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ArrowUpRight, QrCode, RefreshCw, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const DRAW_LINES = [
  "M5 20.9999C26.7762 16.2245 49.5532 11.5572 71.7979 14.6666C84.9553 16.5057 97.0392 21.8432 109.987 24.3888C116.413 25.6523 123.012 25.5143 129.042 22.6388C135.981 19.3303 142.586 15.1422 150.092 13.3333C156.799 11.7168 161.702 14.6225 167.887 16.8333C181.562 21.7212 194.975 22.6234 209.252 21.3888C224.678 20.0548 239.912 17.991 255.42 18.3055C272.027 18.6422 288.409 18.867 305 17.9999",
  "M5 24.2592C26.233 20.2879 47.7083 16.9968 69.135 13.8421C98.0469 9.5853 128.407 4.02322 158.059 5.14674C172.583 5.69708 187.686 8.66104 201.598 11.9696C207.232 13.3093 215.437 14.9471 220.137 18.3619C224.401 21.4596 220.737 25.6575 217.184 27.6168C208.309 32.5097 197.199 34.281 186.698 34.8486C183.159 35.0399 147.197 36.2657 155.105 26.5837C158.11 22.9053 162.993 20.6229 167.764 18.7924C178.386 14.7164 190.115 12.1115 201.624 10.3984C218.367 7.90626 235.528 7.06127 252.521 7.49276C258.455 7.64343 264.389 7.92791 270.295 8.41825C280.321 9.25056 296 10.8932 305 13.0242",
  "M4.99805 20.9998C65.6267 17.4649 126.268 13.845 187.208 12.8887C226.483 12.2723 265.751 13.2796 304.998 13.9998",
];

type SimEvent = { id: number; time: string; tag: string; detail: string; tone: "ok" | "warn" | "info" };

export function SehatLanding() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [darkFloor, setDarkFloor] = useState(false);

  // Interactive Track 5.3 Outbox Simulator state
  const [offline, setOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [answers, setAnswers] = useState<Record<string, { val: string; rev: number; synced: boolean }>>({
    Q1: { val: "B", rev: 1, synced: true },
    Q2: { val: "A", rev: 1, synced: true },
    Q3: { val: "", rev: 0, synced: true },
  });
  const [simLogs, setSimLogs] = useState<SimEvent[]>([
    { id: 1, time: "15:28:02", tag: "SNAPSHOT_FROZEN", detail: "question_snapshot locked · expiresAt synced", tone: "info" },
    { id: 2, time: "15:28:08", tag: "SAVED_SERVER", detail: "Q1=B (rev 1) · Q2=A (rev 1) persisted", tone: "ok" },
  ]);

  const pushLog = (tag: string, detail: string, tone: SimEvent["tone"]) => {
    const now = new Date().toTimeString().slice(0, 8);
    setSimLogs((prev) => [{ id: Date.now() + Math.random(), time: now, tag, detail, tone }, ...prev].slice(0, 5));
  };

  const selectSimAnswer = (q: string, val: string) => {
    setAnswers((prev) => {
      const nextRev = (prev[q]?.rev ?? 0) + 1;
      return { ...prev, [q]: { val, rev: nextRev, synced: !offline } };
    });
    if (offline) {
      pushLog("LOCAL_OUTBOX", `${q}=${val} queued locally (offline · will sync)`, "warn");
    } else {
      pushLog("IDEMPOTENT_SYNC", `${q}=${val} committed · revision > stored`, "ok");
    }
  };

  const toggleNetwork = () => {
    if (!offline) {
      setOffline(true);
      pushLog("NETWORK_LOSS", "Connection dropped · outbox armed · server clock active", "warn");
    } else {
      setOffline(false);
      const pending = Object.entries(answers).filter(([, v]) => !v.synced);
      if (pending.length > 0) {
        setSyncing(true);
        pushLog("RECONNECTING", `Flushing ${pending.length} queued revision(s) via backoff…`, "info");
        setTimeout(() => {
          setAnswers((prev) => {
            const next = { ...prev };
            for (const k of Object.keys(next)) {
              next[k] = { ...next[k]!, synced: true };
            }
            return next;
          });
          setSyncing(false);
          pushLog("RECONNECTED", `0 answers lost · ${pending.length} outbox item(s) synced`, "ok");
        }, 550);
      } else {
        pushLog("RECONNECTED", "Link restored · server clock verified", "ok");
      }
    }
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasFineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let lenisInstance: Lenis | null = null;
    const ctx = gsap.context(() => {
      try {
        gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
      } catch {
        // Fallback if plugin fails
      }

      // Draw squiggle lines on nav links and primary hero CTA
      let variantIdx = 0;
      document.querySelectorAll<HTMLElement>("[data-draw-line]").forEach((el) => {
        const box = el.querySelector<HTMLElement>(".draw-line-box");
        if (!box) return;
        const isAlways = el.getAttribute("data-draw-line") === "always";
        const createSvg = () => {
          const d = DRAW_LINES[variantIdx % DRAW_LINES.length];
          variantIdx++;
          box.innerHTML = `<svg viewBox="0 0 310 40" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/></svg>`;
          return box.querySelector("path");
        };
        if (isAlways) {
          const path = createSvg();
          if (path && !prefersReduced) {
            gsap.set(path, { drawSVG: "0%" });
            gsap.to(path, { drawSVG: "100%", duration: 0.65, delay: 0.6, ease: "power2.inOut" });
          }
        } else if (!prefersReduced) {
          el.addEventListener("mouseenter", () => {
            const path = createSvg();
            if (path) {
              gsap.set(path, { drawSVG: "0%" });
              gsap.to(path, { drawSVG: "100%", duration: 0.42, ease: "power2.inOut" });
            }
          });
          el.addEventListener("mouseleave", () => {
            const path = box.querySelector("path");
            if (!path) return;
            gsap.to(path, {
              drawSVG: "100% 100%",
              duration: 0.35,
              ease: "power2.inOut",
              onComplete: () => {
                box.innerHTML = "";
              },
            });
          });
        }
      });

      // Lenis smooth scroll
      if (!prefersReduced) {
        lenisInstance = new Lenis({ lerp: 0.165, wheelMultiplier: 1.15 });
        lenisRef.current = lenisInstance;
        lenisInstance.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenisInstance?.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      }

      // Hero interactive floating cursor card (desktop fine pointers)
      if (hasFineHover && window.innerWidth >= 992 && !prefersReduced) {
        const hero = document.getElementById("hero");
        const card = document.getElementById("heroCursorCard");
        const media = document.getElementById("heroCursorMedia");
        if (hero && card && media) {
          const slots = Array.from(media.querySelectorAll(".photo-slot"));
          let activeIdx = 0;
          let travel = 0;
          let lastX: number | null = null;
          let lastY: number | null = null;
          const qX = gsap.quickTo(card, "x", { duration: 1, ease: "power4" });
          const qY = gsap.quickTo(card, "y", { duration: 1, ease: "power4" });
          const qRot = gsap.quickTo(card, "rotation", { duration: 1, ease: "power4" });

          hero.addEventListener("mousemove", (e) => {
            if ((e.target as HTMLElement)?.closest("a, button")) {
              gsap.to(card, { autoAlpha: 0, duration: 0.25 });
              return;
            }
            const rect = hero.getBoundingClientRect();
            const x = e.clientX - window.innerWidth / 2;
            const y = e.clientY - window.innerHeight / 2 - rect.top;
            if (lastX === null || lastY === null) {
              gsap.set(card, { x, y });
              gsap.to(card, { autoAlpha: 1, duration: 0.3 });
              lastX = x;
              lastY = y;
              return;
            }
            gsap.to(card, { autoAlpha: 1, duration: 0.25, overwrite: "auto" });
            qX(x);
            qY(y);
            qRot((x - lastX) / 4);
            travel += Math.abs((x - lastX) / 2) + Math.abs((y - lastY) / 2);
            if (travel >= 240) {
              travel = 0;
              slots[activeIdx]?.classList.remove("opacity-100");
              slots[activeIdx]?.classList.add("opacity-0");
              activeIdx = (activeIdx + 1) % slots.length;
              slots[activeIdx]?.classList.remove("opacity-0");
              slots[activeIdx]?.classList.add("opacity-100");
            }
            lastX = x;
            lastY = y;
          });
          hero.addEventListener("mouseleave", () => {
            lastX = null;
            lastY = null;
            gsap.to(card, { autoAlpha: 0, duration: 0.3 });
          });
        }
      }

      // Pinned 3D Module Stack (desktop >= 992px)
      if (window.innerWidth >= 992 && !prefersReduced) {
        const section = document.getElementById("modules");
        const pin = document.getElementById("modulesPin");
        const stack = document.getElementById("modulesStack");
        const badge = document.getElementById("modulesBadge");
        if (section && pin && stack) {
          const slides = Array.from(stack.querySelectorAll(".module-slide"));
          const count = slides.length;
          slides.forEach((slide, b) => {
            gsap.set(slide, { z: -b * 110, y: -b * 34, zIndex: count - b, autoAlpha: 1 });
          });
          const tl = gsap.timeline({ paused: true });
          for (let b = 0; b < count - 1; b++) {
            tl.to(slides[b]!, { y: "+=" + window.innerHeight * 0.82, duration: 1, ease: "power2.in" }, b);
            tl.to(slides[b]!, { autoAlpha: 0, duration: 0.25, ease: "none" }, b + 0.7);
            for (let j = b + 1; j < count; j++) {
              const nextIdx = j - b - 1;
              tl.to(slides[j]!, { z: -nextIdx * 110, y: -nextIdx * 34, duration: 1, ease: "none" }, b);
            }
          }
          if (badge) tl.to(badge, { rotation: 180, duration: count - 1, ease: "none" }, 0);
          ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: () => "+=" + window.innerHeight * 0.95 * (count - 1),
            pin,
            pinSpacing: true,
            scrub: 0.3,
            onUpdate: (self) => tl.progress(self.progress),
          });
        }
      }

      // Dark Floor Theme Transition & Parallax Cards
      const floorSection = document.getElementById("floor");
      if (floorSection) {
        ScrollTrigger.create({
          trigger: floorSection,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setDarkFloor(true),
          onEnterBack: () => setDarkFloor(true),
          onLeave: () => setDarkFloor(false),
          onLeaveBack: () => setDarkFloor(false),
        });

        if (!prefersReduced) {
          floorSection.querySelectorAll<HTMLElement>(".floor-card").forEach((card) => {
            const speed = parseFloat(card.getAttribute("data-speed") || "1");
            gsap.fromTo(
              card,
              { y: 140 * speed },
              {
                y: -140 * speed,
                ease: "none",
                scrollTrigger: {
                  trigger: floorSection,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        }
      }

      // Load Wipe Animation
      const wipePath = document.getElementById("wipePath");
      const wipeOverlay = document.getElementById("loadWipe");
      if (wipePath && wipeOverlay && !prefersReduced) {
        gsap.set(wipePath, { drawSVG: "0% 100%", strokeWidth: "30%" });
        gsap.to(wipePath, {
          drawSVG: "100% 100%",
          strokeWidth: "5%",
          duration: 0.95,
          delay: 0.15,
          ease: "power1.inOut",
          onComplete: () => {
            wipeOverlay.style.display = "none";
          },
        });
      } else if (wipeOverlay) {
        wipeOverlay.style.display = "none";
      }
    }, rootRef);

    return () => {
      ctx.revert();
      lenisInstance?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el);
    else el.scrollIntoView({ behavior: "smooth" });
  };

  const pendingCount = Object.values(answers).filter((a) => !a.synced).length;

  return (
    <div
      ref={rootRef}
      className={cn(
        "min-h-screen overflow-x-clip transition-colors duration-700",
        darkFloor ? "bg-[#141110] text-[#faf3e4]" : "bg-[#faf3e4] text-[#141110]",
      )}
    >
      {/* LOAD WIPE OVERLAY */}
      <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" id="loadWipe" aria-hidden="true">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="h-full w-full">
          <path
            id="wipePath"
            fill="none"
            stroke="#ef4a23"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M43 259C296 11.5688 994 -3 922.994 498.259C851.988 999.517 281.229 1004.28 123 767C-35.2287 529.721 179 259 472 259C765 259 792 498.259 659 654C526 809.741 319 755 285 669.001C251 583.001 299 452 496 452C693 452 876.073 639.171 935 937.001"
          />
        </svg>
      </div>

      {/* FIXED EDITORIAL NAVIGATION */}
      <header className="fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link href="/" className="font-yellowtail -rotate-6 text-3xl leading-none text-[#ef4a23] select-none sm:text-4xl">
            CodeKaizen
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-6 rounded-lg border border-[#141110]/12 bg-white px-5 py-2.5 text-[#141110] shadow-sm md:flex"
          >
            {[
              { label: "Modules", id: "modules" },
              { label: "Outbox Lab", id: "simulator" },
              { label: "Roles", id: "floor" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                data-draw-line
                onClick={() => scrollToSection(item.id)}
                className="font-display relative inline-flex flex-col items-center text-sm font-bold tracking-tight uppercase"
              >
                <span>{item.label}</span>
                <span className="draw-line-box" aria-hidden="true" />
              </button>
            ))}
            <Link
              href="/verify"
              data-draw-line
              className="font-display relative inline-flex flex-col items-center text-sm font-bold tracking-tight uppercase"
            >
              <span>Verify PDF</span>
              <span className="draw-line-box" aria-hidden="true" />
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/verify" className="nav-launch-btn hidden bg-[#ffd46e]! sm:inline-flex">
              <QrCode className="size-3.5" aria-hidden="true" />
              <span>Verify Report</span>
            </Link>
            <Link href="/login" className="nav-launch-btn">
              <span className="size-2 rounded-full bg-[#ef4a23]" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* SECTION 1: HERO (100vh) */}
        <section id="hero" className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden pt-20 pb-24">
          <div className="hero-ambient" aria-hidden="true">
            <svg className="hero-sun-leaves" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient id="sunWash" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ef4a23" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#ffd46e" stopOpacity="0.06" />
                </linearGradient>
              </defs>
              <path d="M-60,120 C140,80 280,210 380,320 C240,340 120,280 -60,210 Z" fill="url(#sunWash)" />
              <path d="M-40,320 C110,280 250,370 330,490 C190,480 80,430 -40,380 Z" fill="#ef4a23" fillOpacity="0.09" />
              <path d="M1080,-40 C1220,120 1320,260 1500,320 L1500,-40 Z" fill="#ffd46e" fillOpacity="0.28" />
              <circle cx="1220" cy="180" r="240" fill="#ef4a23" fillOpacity="0.06" />
            </svg>
          </div>

          {/* Interactive Desktop Hero Cursor Card */}
          <div
            id="heroCursorCard"
            aria-hidden="true"
            className="pointer-events-none invisible absolute top-1/2 left-1/2 z-[1] hidden size-56 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border-2 border-[#141110]/15 bg-[#e9dcc6] opacity-0 shadow-2xl lg:block"
          >
            <div id="heroCursorMedia" className="relative h-full w-full scale-110">
              <div className="photo-slot absolute inset-0 opacity-100 transition-opacity duration-200">
                <svg viewBox="0 0 300 300" className="h-full w-full">
                  <rect width="300" height="300" fill="#ef4a23" />
                  <rect x="34" y="42" width="232" height="156" rx="14" fill="#faf3e4" />
                  <rect x="52" y="64" width="96" height="16" rx="4" fill="#141110" />
                  <rect x="52" y="94" width="196" height="12" rx="4" fill="#ffd46e" />
                  <rect x="52" y="118" width="145" height="12" rx="4" fill="#8fc6e8" />
                  <text x="52" y="246" fontFamily="Archivo" fontWeight="800" fontSize="26" fill="#faf3e4">
                    OUTBOX SYNC
                  </text>
                </svg>
              </div>
              <div className="photo-slot absolute inset-0 opacity-0 transition-opacity duration-200">
                <svg viewBox="0 0 300 300" className="h-full w-full">
                  <rect width="300" height="300" fill="#8fc6e8" />
                  <circle cx="150" cy="135" r="78" fill="#faf3e4" />
                  <path d="M150 85 V135 L188 156" stroke="#ef4a23" strokeWidth="14" strokeLinecap="round" fill="none" />
                  <text x="48" y="252" fontFamily="Archivo" fontWeight="800" fontSize="24" fill="#141110">
                    SERVER CLOCK
                  </text>
                </svg>
              </div>
              <div className="photo-slot absolute inset-0 opacity-0 transition-opacity duration-200">
                <svg viewBox="0 0 300 300" className="h-full w-full">
                  <rect width="300" height="300" fill="#b9c48a" />
                  <rect x="65" y="42" width="170" height="170" rx="20" fill="#faf3e4" />
                  <rect x="92" y="70" width="44" height="44" rx="8" fill="#141110" />
                  <rect x="164" y="70" width="44" height="44" rx="8" fill="#ef4a23" />
                  <rect x="92" y="140" width="116" height="40" rx="8" fill="#ffd46e" />
                  <text x="64" y="252" fontFamily="Archivo" fontWeight="800" fontSize="24" fill="#141110">
                    QR VERIFIED
                  </text>
                </svg>
              </div>
            </div>
          </div>

          <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-center">
            <span className="saas-badge badge-butter border border-[#141110]/15">
              Track 5.3 · Failure-Resilient Examinations
            </span>

            <h1 className="h-hero text-[#141110]">
              Exams that
              <br />
              never <span className="alt-serif">stop</span>
            </h1>

            <p className="editorial-p max-w-xl text-[#141110]/80">
              Survive Wi-Fi blackouts, browser refreshes, and retries without losing an answer or granting extra time.
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-6">
              <Link href="/login" className="hero-cta text-[#141110]">
                <span className="relative inline-block" data-draw-line="always">
                  Open exam portal
                  <span className="draw-line-box" aria-hidden="true" />
                </span>
                <span className="hero-cta-arrow" aria-hidden="true">
                  <span className="hero-cta-arrow-inner main">
                    <ArrowUpRight className="size-4 text-white" />
                  </span>
                  <span className="hero-cta-arrow-inner copy">
                    <ArrowUpRight className="size-4 text-white" />
                  </span>
                </span>
              </Link>

              <button
                type="button"
                onClick={() => scrollToSection("simulator")}
                className="hero-cta text-[#c8320e]"
              >
                <span>Test Outbox Live →</span>
              </button>
            </div>
          </div>

          {/* Bottom Editorial SVG Marquee */}
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 overflow-hidden">
            <div className="animate-marquee items-center">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div key={i} className="mx-8 flex items-center gap-12 text-[#ef4a23]">
                  <span className="font-display text-sm font-extrabold tracking-wider uppercase">Offline Outbox</span>
                  <svg viewBox="0 0 32 32" className="size-6 fill-current" aria-hidden="true">
                    <rect x="12" y="2" width="8" height="28" rx="3" />
                    <rect x="2" y="12" width="28" height="8" rx="3" />
                  </svg>
                  <span className="font-display text-sm font-extrabold tracking-wider uppercase">Server Clock</span>
                  <svg viewBox="0 0 32 32" className="size-6 fill-none stroke-current" strokeWidth="3" aria-hidden="true">
                    <circle cx="16" cy="16" r="11" />
                    <path d="M16 9v7l5 3" strokeLinecap="round" />
                  </svg>
                  <span className="font-display text-sm font-extrabold tracking-wider uppercase">QR Verified PDF</span>
                  <svg viewBox="0 0 32 32" className="size-6 fill-none stroke-current" strokeWidth="3" aria-hidden="true">
                    <path d="M16 3L27 8v8c0 7-5 11-11 13C10 27 5 23 5 16V8z" />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: PINNED 3D MODULE STACK */}
        <section id="modules" className="relative w-full">
          <div
            id="modulesPin"
            className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 lg:h-screen lg:grid-cols-[38fr_62fr] lg:py-0"
          >
            <div className="z-10 space-y-5">
              <p className="eyebrow-s max-w-sm">
                Built for resilient sittings, live monitoring &amp; verifiable transcripts.
              </p>
              <h2 className="h-section">
                Core
                <br />
                <span className="alt-serif">modules</span>
              </h2>
              <p className="editorial-p max-w-md opacity-80">
                Scroll to peel through the 5 pillars protecting every exam attempt from draft to QR-verified transcript.
              </p>
            </div>

            <div className="relative lg:h-[520px] lg:[perspective:1400px]">
              <div id="modulesStack" className="relative flex flex-col gap-5 lg:h-full lg:w-full lg:[transform-style:preserve-3d]">
                {[
                  {
                    bg: "bg-[#ef4a23]",
                    title: "Offline Outbox",
                    tag: "LOCAL STORAGE + EXPONENTIAL BACKOFF",
                    art: (
                      <svg viewBox="0 0 700 380" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                        <rect width="700" height="380" fill="#231c19" />
                        <rect x="44" y="38" width="380" height="280" rx="14" fill="#faf3e4" />
                        <rect x="448" y="38" width="208" height="280" rx="14" fill="#ffd46e" />
                        <rect x="70" y="68" width="180" height="24" rx="6" fill="#ef4a23" />
                        <rect x="70" y="112" width="300" height="16" rx="6" fill="#141110" fillOpacity="0.2" />
                        <rect x="70" y="142" width="240" height="16" rx="6" fill="#141110" fillOpacity="0.2" />
                      </svg>
                    ),
                  },
                  {
                    bg: "bg-[#8fc6e8]",
                    title: "Server Clock",
                    tag: "EXPIRES AT IN POSTGRES + 3S GRACE",
                    art: (
                      <svg viewBox="0 0 700 380" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                        <rect width="700" height="380" fill="#182229" />
                        <rect x="44" y="42" width="612" height="64" rx="12" fill="#faf3e4" />
                        <rect x="44" y="126" width="612" height="54" rx="10" fill="#b9c48a" />
                        <rect x="44" y="196" width="612" height="54" rx="10" fill="#ffd46e" />
                      </svg>
                    ),
                  },
                  {
                    bg: "bg-[#ffd46e]",
                    title: "Live Monitoring",
                    tag: "NETWORK EVENTS VS INTEGRITY TRAIL",
                    art: (
                      <svg viewBox="0 0 700 380" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                        <rect width="700" height="380" fill="#241e16" />
                        <rect x="44" y="42" width="290" height="135" rx="14" fill="#faf3e4" />
                        <rect x="366" y="42" width="290" height="135" rx="14" fill="#8fc6e8" />
                        <rect x="44" y="198" width="612" height="135" rx="14" fill="#b9c48a" />
                      </svg>
                    ),
                  },
                  {
                    bg: "bg-[#b9c48a]",
                    title: "Hybrid Grading",
                    tag: "AUTO-SCORE + MANUAL ESSAY QUEUE",
                    art: (
                      <svg viewBox="0 0 700 380" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                        <rect width="700" height="380" fill="#1c2219" />
                        <rect x="80" y="160" width="84" height="160" rx="8" fill="#ffd46e" />
                        <rect x="200" y="100" width="84" height="220" rx="8" fill="#ef4a23" />
                        <rect x="320" y="130" width="84" height="190" rx="8" fill="#8fc6e8" />
                        <rect x="440" y="65" width="84" height="255" rx="8" fill="#b9c48a" />
                      </svg>
                    ),
                  },
                  {
                    bg: "bg-[#f6a9c2]",
                    title: "QR Verified PDF",
                    tag: "ZERO-PII PUBLIC /VERIFY CHECK",
                    art: (
                      <svg viewBox="0 0 700 380" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                        <rect width="700" height="380" fill="#26181e" />
                        <rect x="80" y="46" width="540" height="288" rx="16" fill="#faf3e4" />
                        <text x="120" y="148" fontFamily="Archivo" fontWeight="800" fontSize="60" fill="#ef4a23">
                          CKZ // QR SEAL
                        </text>
                      </svg>
                    ),
                  },
                ].map((mod) => (
                  <Link
                    key={mod.title}
                    href="/login"
                    className={cn(
                      "module-slide block rounded-xl p-3 shadow-2xl lg:absolute lg:top-1/2 lg:left-1/2 lg:w-[min(520px,46vw)] lg:-translate-x-1/2 lg:-translate-y-1/2",
                      mod.bg,
                    )}
                  >
                    <div className="relative aspect-[1.75] w-full overflow-hidden rounded-lg bg-[#1f1b18]">
                      {mod.art}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60" />
                      <div className="absolute inset-x-4 bottom-4 text-center">
                        <span className="saas-badge badge-butter mb-2">{mod.tag}</span>
                        <h3 className="font-display text-3xl font-extrabold text-[#faf3e4] uppercase sm:text-4xl">
                          {mod.title}
                        </h3>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div
                id="modulesBadge"
                aria-hidden="true"
                className="pointer-events-none absolute right-0 -bottom-4 z-20 hidden size-32 lg:block"
              >
                <svg viewBox="0 0 200 200" className="h-full w-full">
                  <defs>
                    <path id="ckzBadgePath" d="M 100, 100 m -70, 0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0" />
                  </defs>
                  <circle cx="100" cy="100" r="98" fill="#ef4a23" />
                  <text fill="#faf3e4" fontFamily="Archivo" fontSize="22" fontWeight="800">
                    <textPath href="#ckzBadgePath" textLength="436" lengthAdjust="spacing">
                      SAVE · SYNC · GRADE · VERIFY ·{" "}
                    </textPath>
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE OUTBOX SIMULATOR SECTION */}
        <section id="simulator" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="panel-card bg-white text-[#141110] shadow-lg">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="saas-badge badge-tomato">Interactive Track 5.3 Demo</span>
                    <span
                      className={cn(
                        "saas-badge",
                        offline ? "badge-butter" : syncing ? "badge-sky" : "badge-sage",
                      )}
                    >
                      {offline ? <WifiOff className="size-3" /> : <Wifi className="size-3" />}
                      {offline ? "OFFLINE" : syncing ? "RECONNECTING" : "ONLINE"}
                    </span>
                  </div>
                  <h2 className="font-display mt-4 text-3xl font-extrabold uppercase">Outbox &amp; Revision Simulator</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#141110]/75">
                    Drop the simulated connection, answer questions inside the local outbox, and restore connectivity to watch monotonic
                    revisions flush cleanly.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={toggleNetwork}
                    className={cn("saas-btn", offline ? "saas-btn-sage" : "saas-btn-butter")}
                  >
                    {offline ? <RefreshCw className="size-3.5" /> : <WifiOff className="size-3.5" />}
                    {offline ? "Restore Connection" : "Simulate Wi-Fi Drop"}
                  </button>
                  <Link href="/login" className="saas-btn saas-btn-ink">
                    Open Real Workspace <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-xl border border-[#141110]/12 bg-[#faf3e4] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141110]/12 pb-3">
                    <span className="font-mono-code text-xs font-semibold">
                      ATTEMPT #WSEC-PRACTICE · OUTBOX: <strong>{pendingCount}</strong>
                    </span>
                    <span className="saas-badge badge-sky">Server Clock Authoritative</span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {(["Q1", "Q2", "Q3"] as const).map((q) => {
                      const state = answers[q]!;
                      return (
                        <div key={q} className="rounded-lg border border-[#141110]/12 bg-white p-3">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono-code text-xs font-bold">{q}</span>
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5 font-mono-code text-[10px] font-bold",
                                state.synced ? "bg-[#b9c48a] text-[#141110]" : "bg-[#ffd46e] text-[#141110]",
                              )}
                            >
                              {state.synced ? `rev ${state.rev} · synced` : `rev ${state.rev} · queued`}
                            </span>
                          </div>
                          <div className="mt-2.5 flex gap-1.5">
                            {["A", "B", "C"].map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => selectSimAnswer(q, opt)}
                                className={cn(
                                  "flex-1 rounded border py-1 font-mono-code text-xs font-bold transition-colors",
                                  state.val === opt
                                    ? "border-[#141110] bg-[#141110] text-[#faf3e4]"
                                    : "border-[#141110]/15 bg-[#faf3e4] text-[#141110] hover:bg-[#ffd46e]",
                                )}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-[#141110]/12 pt-3">
                    {simLogs.map((log) => (
                      <div key={log.id} className="font-mono-code text-[11px] leading-snug">
                        <span className="text-[#141110]/55">{log.time}</span>{" "}
                        <span
                          className={cn(
                            "font-bold",
                            log.tone === "ok"
                              ? "text-[#065f46]"
                              : log.tone === "warn"
                                ? "text-[#b45309]"
                                : "text-[#c8320e]",
                          )}
                        >
                          [{log.tag}]
                        </span>{" "}
                        <span className="text-[#141110]/85">{log.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: DARK FLOOR PARALLAX SHOWCASE */}
        <section id="floor" className="relative overflow-hidden py-28 sm:py-36">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-12">
            <div className="relative z-10 text-center lg:col-span-6 lg:text-left">
              <div className="mb-6 inline-block -rotate-6">
                <svg viewBox="0 0 220 120" className="h-20 w-auto">
                  <ellipse cx="110" cy="60" rx="100" ry="52" fill="#faf3e4" stroke="#ef4a23" strokeWidth="9" />
                  <text
                    x="110"
                    y="72"
                    textAnchor="middle"
                    fontFamily="Yellowtail"
                    fontSize="38"
                    fill="#ef4a23"
                    transform="rotate(-6 110 60)"
                  >
                    CodeKaizen
                  </text>
                </svg>
              </div>

              <p className="eyebrow-m">From authoring desk to verified transcript</p>
              <h2 className="h-team mt-3 lg:text-left!">
                <span className="alt-serif">Defend</span> every <span className="alt-serif">exam</span>
              </h2>
              <p className="editorial-p mt-4 max-w-lg opacity-85">
                Server-enforced roles for Administrators, Examiners, and Candidates — backed by frozen snapshots, audit trails, and QR PDF
                verification.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
                <Link href="/login" className="saas-btn saas-btn-tomato h-11! px-6! text-sm!">
                  Sign In to Demo
                </Link>
                <Link href="/verify" className="saas-btn saas-btn-butter h-11! px-6! text-sm!">
                  Verify a Certificate
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 lg:col-span-6">
              {[
                { sticker: "CANDIDATE", bg: "bg-[#ffd46e]", rot: "-rotate-3", speed: "0.7", sub: "Offline Outbox + Shortcuts" },
                { sticker: "EXAMINER", bg: "bg-[#8fc6e8]", rot: "rotate-2", speed: "1.1", sub: "Live Telemetry + Grading" },
                { sticker: "ADMIN", bg: "bg-[#b9c48a]", rot: "rotate-3", speed: "0.85", sub: "Instant Role & Session Control" },
                { sticker: "VERIFIER", bg: "bg-[#f6a9c2]", rot: "-rotate-2", speed: "1.2", sub: "Zero-PII QR PDF Check" },
              ].map((card) => (
                <div key={card.sticker} data-speed={card.speed} className={cn("floor-card relative", card.rot)}>
                  <div className={cn("relative aspect-[4/4.5] overflow-hidden rounded-xl border-2 border-[#faf3e4]/30 p-5 shadow-2xl", card.bg)}>
                    <p className="font-mono-code text-[11px] font-bold tracking-wider text-[#141110]/75 uppercase">ROLE PORTAL</p>
                    <p className="font-display mt-2 text-lg font-extrabold text-[#141110]">{card.sub}</p>
                    <span className="floor-sticker absolute bottom-3 left-1/2 -translate-x-1/2 text-2xl sm:text-3xl">
                      {card.sticker}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* SEHAT STOCK EDITORIAL FOOTER */}
      <footer className="border-t border-[#faf3e4]/12 bg-[#141110] py-12 text-[#faf3e4]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 text-sm sm:px-8 md:grid-cols-4">
          <div>
            <div className="font-yellowtail mb-2 text-3xl text-[#ef4a23]">CodeKaizen</div>
            <p className="text-xs leading-relaxed text-[#faf3e4]/75">
              Failure-resilient examination monolith with server-kept timers, local outbox sync, live monitoring, and QR PDF verification.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold tracking-wider text-[#ffd46e] uppercase">Platform</h4>
            <ul className="space-y-1.5 text-xs text-[#faf3e4]/80">
              <li>
                <button type="button" onClick={() => scrollToSection("modules")} className="hover:text-white">
                  Core Modules
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection("simulator")} className="hover:text-white">
                  Outbox Simulator
                </button>
              </li>
              <li>
                <Link href="/verify" className="hover:text-white">
                  Verify PDF Report
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold tracking-wider text-[#8fc6e8] uppercase">Portals</h4>
            <ul className="space-y-1.5 text-xs text-[#faf3e4]/80">
              <li>
                <Link href="/login" className="hover:text-white">
                  Candidate Sign In
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Examiner Console
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Platform Admin
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold tracking-wider text-[#b9c48a] uppercase">Track &amp; Integrity</h4>
            <ul className="space-y-1.5 text-xs text-[#faf3e4]/80">
              <li>TechnoVerse 5.0 · Track 5.3</li>
              <li>Neon Postgres + Drizzle ORM</li>
              <li className="text-[#faf3e4]/55">WCAG 2.1 AA Verified</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
