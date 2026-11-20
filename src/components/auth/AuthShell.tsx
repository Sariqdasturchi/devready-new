import type { ReactNode } from "react";
import Logo from "../Logo";

/** Kirish/ro'yxatdan o'tish sahifalari: chapda toza forma, o'ngda qorong'i animatsiyali vitrina */
export default function AuthShell({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <main className="min-h-dvh grid lg:grid-cols-[1fr_minmax(440px,0.88fr)] bg-paper">
      <div className="flex flex-col px-5 sm:px-10 py-6">
        <Logo />
        <div className="flex-1 flex items-center justify-center py-10">
          <div className={`w-full page-enter motion-page ${wide ? "max-w-[30rem]" : "max-w-[24.5rem]"}`}>{children}</div>
        </div>
      </div>
      {/* Qorong'i vitrina (Codecraft + LexieLingua): nuqtali fon, brend nuri, jonli test kartasi */}
      <aside className="hidden lg:flex flex-col justify-between bg-night text-white p-12 xl:p-16 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:20px_20px]" />
        <span className="brand-glow glow-pulse pointer-events-none absolute -top-32 -right-24 w-[28rem] h-[28rem]" aria-hidden />
        <span className="brand-glow glow-pulse pointer-events-none absolute -bottom-40 -left-24 w-96 h-96 [animation-delay:-2.5s]" aria-hidden />

        <div className="relative z-10 flex items-center justify-between pane-in">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] border border-white/10 text-xs font-medium tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> DevReady Platform
          </span>
        </div>

        <div className="relative z-10">
          <p className="text-4xl xl:text-[46px] font-extrabold tracking-[-0.04em] leading-[1.06] text-balance pane-in [animation-delay:80ms]">
            Har bir task — <span className="text-white/45">keyingi suhbatga bitta qadam.</span>
          </p>

          {/* Jonli namuna: testlar ketma-ket o'tadi */}
          <div className="mt-10 float">
            <div className="rounded-[22px] bg-white/[0.06] border border-white/10 backdrop-blur-md p-5 max-w-md pane-in [animation-delay:160ms]">
              <div className="flex items-center justify-between gap-3 mb-4">
                <p className="text-[13px] font-semibold text-white/85 font-mono">debounce.js — testlar</p>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/15 text-emerald-300 text-[12px] font-semibold">3 / 3</span>
              </div>
              <ul className="flex flex-col gap-2.5 text-[14px]">
                {["Birinchi chaqiruv kechiktiriladi", "Ketma-ket chaqiruvlar birlashadi", "this va argumentlar saqlanadi"].map((t, i) => (
                  <li key={t} className="flex items-center gap-2.5 pane-in" style={{ animationDelay: `${420 + i * 260}ms` }}>
                    <span className="w-5 h-5 rounded-full bg-emerald-400 text-night flex items-center justify-center text-[11px] font-bold shrink-0 pop" style={{ animationDelay: `${520 + i * 260}ms` }}>
                      ✓
                    </span>
                    <span className="text-white/85">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ul className="mt-8 flex flex-wrap gap-2 text-[13px] text-white/75">
            {["Suhbat tasklari", "AI'siz muharrir", "Kodni tushuntirish"].map((item, i) => (
              <li key={item} className="px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/10 pane-in" style={{ animationDelay: `${300 + i * 70}ms` }}>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-sm text-white/55">Google yoki Telegram orqali — parol eslab qolish shart emas.</p>
      </aside>
    </main>
  );
}

export function AuthMessage({ text, tone }: { text: string; tone: "error" | "success" }) {
  if (!text) return null;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`mb-5 px-4 py-3 rounded-2xl border text-[14px] leading-relaxed pane-in ${
        tone === "success"
          ? "bg-brand-tint border-brand/20 text-brand-deep"
          : "bg-rose-50 border-rose-200 text-rose-700"
      }`}
    >
      {text}
    </div>
  );
}
