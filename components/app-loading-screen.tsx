import { ShieldCheck, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

type AppLoadingScreenProps = {
  message?: string;
  variant?: "fullscreen" | "page";
};

const statusItems = [
  { label: "Rank", value: "S" },
  { label: "Gate", value: "Opening" },
  { label: "XP", value: "Syncing" },
];

const signalLines = [
  "left-4 top-12 w-24",
  "right-6 top-24 w-16",
  "bottom-20 left-7 w-20",
  "bottom-12 right-5 w-28",
];

export default function AppLoadingScreen({
  message = "Preparing next gate",
  variant = "page",
}: AppLoadingScreenProps) {
  const isFullscreen = variant === "fullscreen";

  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className={cn(
        "relative isolate flex overflow-hidden bg-[#020713] text-white",
        isFullscreen
          ? "min-h-svh items-center justify-center px-4 py-8"
          : "mx-auto min-h-[calc(100svh-8rem)] w-full max-w-md items-center justify-center px-3 py-4",
      )}
    >
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#020713_0%,#06101f_48%,#020713_100%)]" />
      <div className="absolute inset-0 -z-10 opacity-45 [background-image:linear-gradient(rgba(47,140,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(47,140,255,0.1)_1px,transparent_1px)] [background-size:42px_42px]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#2f8cff] to-transparent shadow-[0_0_18px_rgba(47,140,255,0.9)]" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-400/75 to-transparent shadow-[0_0_18px_rgba(139,92,246,0.65)]" />

      {signalLines.map((line) => (
        <span
          className={cn(
            "absolute h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent shadow-[0_0_14px_rgba(103,232,249,0.55)]",
            line,
          )}
          key={line}
        />
      ))}

      <section className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#2f8cff]/45 bg-[#07111f]/88 p-5 shadow-[0_0_0_1px_rgba(92,160,255,0.08),0_22px_60px_rgba(0,0,0,0.52),inset_0_1px_24px_rgba(99,148,216,0.1)] backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200 to-transparent" />
        <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_0%,rgba(47,140,255,0.08)_32%,transparent_46%,rgba(139,92,246,0.08)_68%,transparent_100%)]" />

        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold uppercase tracking-[0.22em] text-[#5aa0ff]">
              System
            </p>
            <h1 className="mt-1 truncate text-2xl font-semibold leading-none text-white drop-shadow-[0_0_12px_rgba(92,160,255,0.7)]">
              Solo Leveling
            </h1>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-950/25 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-200">
            <span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.9)]" />
            Online
          </span>
        </div>

        <div className="relative mx-auto mt-8 flex size-44 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[#2f8cff]/25 shadow-[0_0_28px_rgba(47,140,255,0.2)]" />
          <div className="absolute inset-3 rounded-full border border-dashed border-cyan-300/35 animate-[spin_8s_linear_infinite]" />
          <div className="absolute inset-7 rotate-45 border border-[#5aa0ff]/65 shadow-[0_0_22px_rgba(47,140,255,0.42)] solo-loading-float" />
          <div className="absolute inset-12 -rotate-45 border border-violet-400/45 shadow-[0_0_20px_rgba(139,92,246,0.32)]" />
          <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#5aa0ff]/75 to-transparent" />
          <div className="absolute top-1/2 h-px w-full -translate-y-1/2 bg-gradient-to-r from-transparent via-[#5aa0ff]/75 to-transparent" />

          <div className="relative flex size-21 rotate-45 items-center justify-center border border-[#2f8cff]/80 bg-[#0d4fe0]/20 shadow-[0_0_28px_rgba(47,140,255,0.45),inset_0_0_22px_rgba(47,140,255,0.16)]">
            <div className="-rotate-45 text-center">
              <ShieldCheck className="mx-auto size-8 text-[#9ad1ff] drop-shadow-[0_0_12px_rgba(154,209,255,0.9)]" />
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100">
                Awake
              </p>
            </div>
          </div>

          <Sparkles className="absolute right-8 top-6 size-5 text-amber-300 drop-shadow-[0_0_10px_rgba(252,211,77,0.7)] solo-loading-pulse" />
          <Zap className="absolute bottom-8 left-6 size-5 fill-violet-300/20 text-violet-300 drop-shadow-[0_0_10px_rgba(196,181,253,0.7)] solo-loading-pulse" />
        </div>

        <div className="relative mt-7 space-y-3">
          <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.14em]">
            <span className="truncate text-slate-300">{message}</span>
            <span className="shrink-0 text-[#5aa0ff]">Fetching</span>
          </div>

          <div className="h-2 overflow-hidden rounded border border-slate-700/70 bg-[#020713]/85 shadow-[inset_0_1px_7px_rgba(0,0,0,0.65)]">
            <div className="solo-loading-scan h-full w-1/2 rounded bg-gradient-to-r from-[#2f8cff] via-cyan-300 to-violet-300 shadow-[0_0_16px_rgba(47,140,255,0.8)]" />
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2">
          {statusItems.map((item) => (
            <div
              className="min-w-0 rounded-xl border border-slate-700/55 bg-[#020713]/55 px-2 py-2 text-center shadow-[inset_0_1px_12px_rgba(99,148,216,0.05)]"
              key={item.label}
            >
              <p className="truncate text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                {item.label}
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-100">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
