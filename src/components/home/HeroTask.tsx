import { useEffect, useState } from "react";

const REQUIREMENTS = ["Qidiruv debounce bilan: bitta so'rov", "Saralash va aria-sort", "Server tomonda sahifalash"];
const START = 3 * 3600 + 42 * 60 + 17;

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (s: number) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

/**
 * Bosh sahifadagi asosiy interaktiv vitrina: ishlayotgan task — taymer sanaydi,
 * talablar birin-ketin bajariladi va mentor bahosi yumshoq paydo bo'ladi.
 */
export default function HeroTask() {
  const [left, setLeft] = useState(START);
  const [done, setDone] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    const steps = REQUIREMENTS.map((_, i) => setTimeout(() => setDone(i + 1), 900 + i * 750));
    return () => {
      clearInterval(t);
      steps.forEach(clearTimeout);
    };
  }, []);

  const reviewed = done === REQUIREMENTS.length;

  return (
    <div className="relative w-full max-w-[465px] mx-auto lg:mx-0" aria-label="Task namunasi">
      {/* Apple/Stripe yumshoq violet halo */}
      <div className="pointer-events-none absolute -inset-4 rounded-[32px] bg-gradient-to-tr from-brand/12 via-sky-400/8 to-transparent blur-2xl" />

      <div className="relative rounded-[24px] border border-line/90 bg-surface shadow-[0_2px_4px_rgba(15,23,42,0.03),0_28px_70px_-24px_rgba(15,23,42,0.16)] dark:shadow-[0_30px_80px_-24px_rgba(0,0,0,0.75)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-line/80 bg-paper/70">
          <div className="flex items-center gap-2 text-[12.5px]">
            <span className="px-2.5 py-0.5 rounded-full bg-surface border border-line font-medium text-ink-2">Frontend</span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface border border-line font-medium text-ink-2">O'rta</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-brand-tint text-[12.5px] font-semibold text-brand">220 XP</span>
        </div>

        <div className="px-6 pt-5 pb-6">
          <p className="text-[19px] font-bold tracking-[-0.02em] leading-snug text-ink">
            Xodimlar jadvali: qidiruv, saralash va sahifalash
          </p>

          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-[12.5px] text-muted font-medium">Qolgan vaqt</p>
              <p className="font-mono text-[34px] leading-none font-semibold tracking-tight text-ink mt-1.5 tabular-nums">
                {clock(left)}
              </p>
            </div>
            <span className="text-[13px] text-muted pb-1">4 soatdan</span>
          </div>
          <div className="mt-3.5 h-1.5 rounded-full bg-mist overflow-hidden">
            <div
              className="h-full brand-gradient rounded-full transition-[width] duration-1000 ease-linear"
              style={{ width: `${(left / (4 * 3600)) * 100}%` }}
            />
          </div>

          <ul className="mt-6 flex flex-col gap-2.5">
            {REQUIREMENTS.map((r, i) => {
              const ok = i < done;
              return (
                <li key={r} className="flex items-center gap-3 text-[14.5px]">
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-300 ${
                      ok ? "bg-brand border-brand text-white scale-100" : "border-line bg-paper"
                    }`}
                  >
                    {ok && (
                      <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M2.5 6.5l2.2 2.2L9.5 3.8" />
                      </svg>
                    )}
                  </span>
                  <span className={`transition-colors duration-300 ${ok ? "text-ink font-medium" : "text-muted"}`}>{r}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Mentor bahosi */}
      <div
        className={`mt-4 lg:mt-0 lg:absolute lg:top-full lg:-mt-7 lg:-left-12 lg:w-[348px] rounded-[20px] bg-surface/95 backdrop-blur-xl border border-line/90 text-ink p-4.5 shadow-[0_2px_4px_rgba(15,23,42,0.04),0_24px_60px_-20px_rgba(37, 99, 235,0.22)] dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.8)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          reviewed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        }`}
        aria-hidden={!reviewed}
      >
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full brand-gradient text-white flex items-center justify-center text-[13px] font-bold shadow-sm" aria-hidden>
            M
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">Mentor izohi</p>
            <p className="text-[12px] text-muted">Namuna — tekshiruv shunday ko'rinadi</p>
          </div>
          <p className="text-[22px] font-bold tracking-tight tabular-nums">
            86<span className="text-muted text-sm font-medium">/100</span>
          </p>
        </div>
        <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">
          Komponentlar toza ajratilgan. Mobil versiyada jadval siqilib qolgan — konteynerga gorizontal skroll qo'shing.
        </p>
        <p className="mt-3 text-[13px] font-semibold text-brand">+172 XP qo'shildi</p>
      </div>
    </div>
  );
}
