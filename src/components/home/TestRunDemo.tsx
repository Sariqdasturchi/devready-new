import { useEffect, useRef, useState } from "react";
import { HiOutlineCheck, HiOutlineCpuChip, HiOutlinePlay, HiOutlineXMark } from "react-icons/hi2";
import { cx } from "../ui";

type Row = { t: string; ms: number; ok: boolean; expect?: string; received?: string; at?: string };

/** Haqiqiy "Todo ro'yxat" taskining test natijasi (platformadagi kabi): 5 tasi o'tadi, 2 tasi yiqiladi */
const ROWS: Row[] = [
  { t: "Boshlang'ich 2 ta vazifa va hisob", ms: 38, ok: true },
  { t: "Qo'shish: trim va input tozalanadi", ms: 52, ok: true },
  { t: "Bo'sh matn qo'shilmaydi", ms: 21, ok: true },
  { t: "Checkbox → done va hisob", ms: 44, ok: true },
  { t: "O'chirish faqat shu vazifani", ms: 31, ok: true },
  {
    t: "Bajarilganlarni o'chirish",
    ms: 27,
    ok: false,
    expect: "#clear-done.disabled → true",
    received: "false",
    at: "script.js:48 — renderFooter()",
  },
  {
    t: "Matn HTML sifatida talqin qilinmaydi",
    ms: 19,
    ok: false,
    expect: 'li.textContent → "<b>salom</b>"',
    received: '"salom"  (innerHTML ishlatilgan — XSS)',
    at: "script.js:22 — addTodo()",
  },
];

const STEP_MS = 420;

/**
 * Bosh sahifadagi "real natija" namunasi: IDE terminali ko'rinishida testlar birin-ketin ishga tushadi,
 * yiqilganlari kutilgan/olingan qiymat va qator raqami bilan chiqadi, oxirida AI tekshiruv izohi.
 * Blok ekranga kirganda boshlanadi; reduced-motion'da darhol yakuniy holat.
 */
export default function TestRunDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(-1); // nechta test tugadi (-1 — boshlanmagan)
  const [round, setRound] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDone(ROWS.length);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setDone((d) => (d < 0 ? 0 : d));
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [round]);

  useEffect(() => {
    if (done < 0 || done >= ROWS.length) return;
    const t = setTimeout(() => setDone((d) => d + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [done]);

  const finished = done >= ROWS.length;
  const passed = ROWS.slice(0, Math.max(0, done)).filter((r) => r.ok).length;
  const failed = Math.max(0, done) - passed;
  const totalMs = ROWS.slice(0, Math.max(0, done)).reduce((a, r) => a + r.ms, 0);

  return (
    <div ref={ref} className="rounded-[24px] border border-white/10 bg-night text-white shadow-[0_30px_80px_-30px_rgba(10,15,30,0.55)] overflow-hidden" aria-label="Test natijalari namunasi">
      {/* Oyna sarlavhasi */}
      <div className="flex items-center gap-3 px-4 h-11 border-b border-white/10 bg-white/[0.03]">
        <span className="flex gap-1.5" aria-hidden>
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="h-7 px-3 inline-flex items-center rounded-full bg-white/[0.07] font-mono text-[12px] text-white/80">todo.test.js</span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[12px] text-white/55">
          {finished ? (
            <button type="button" onClick={() => { setDone(-1); setRound((r) => r + 1); }} className="inline-flex items-center gap-1 hover:text-white cursor-pointer">
              <HiOutlinePlay size={13} /> Qayta ishga tushirish
            </button>
          ) : done >= 0 ? (
            <>
              <span className="w-3 h-3 border-2 border-white/25 border-t-white rounded-full animate-spin" /> Ishga tushmoqda...
            </>
          ) : (
            "Kutilmoqda"
          )}
        </span>
      </div>

      {/* Natijalar */}
      <ul className="px-4 py-3 font-mono text-[12.5px] leading-relaxed min-h-[318px]">
        {ROWS.map((r, i) => {
          const state = i < done ? (r.ok ? "ok" : "fail") : i === done ? "run" : "wait";
          return (
            <li key={`${round}-${i}`} className={cx("py-1", state === "wait" && "opacity-30")}>
              <div className="flex items-center gap-2.5">
                <span className="w-4 h-4 shrink-0 flex items-center justify-center">
                  {state === "ok" ? (
                    <HiOutlineCheck className="text-emerald-400 pop" size={15} />
                  ) : state === "fail" ? (
                    <HiOutlineXMark className="text-rose-400 pop" size={15} />
                  ) : state === "run" ? (
                    <span className="w-3 h-3 border-2 border-white/20 border-t-sky-300 rounded-full animate-spin" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                  )}
                </span>
                <span className={cx("flex-1 min-w-0 truncate font-sans text-[13px]", state === "fail" ? "text-rose-200" : "text-white/85")}>{r.t}</span>
                {(state === "ok" || state === "fail") && <span className="text-white/35 tabular-nums text-[11px]">{r.ms}ms</span>}
              </div>
              {state === "fail" && (
                <div className="ml-[26px] mt-1 mb-1.5 rounded-lg bg-rose-500/10 border border-rose-400/20 px-3 py-2 text-[11.5px] pane-in">
                  <p>
                    <span className="text-white/45">kutilgan </span>
                    <span className="text-emerald-300">{r.expect}</span>
                  </p>
                  <p>
                    <span className="text-white/45">olindi   </span>
                    <span className="text-rose-300">{r.received}</span>
                  </p>
                  <p className="text-white/40 mt-0.5">↳ {r.at}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Yakun qatori */}
      <div className="px-4 py-3 border-t border-white/10 flex items-center gap-3 text-[12px]">
        <span className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden flex">
          <span className="h-full bg-emerald-400 transition-[width] duration-300" style={{ width: `${(passed / ROWS.length) * 100}%` }} />
          <span className="h-full bg-rose-400 transition-[width] duration-300" style={{ width: `${(failed / ROWS.length) * 100}%` }} />
        </span>
        <span className="font-mono tabular-nums text-white/70">
          <span className="text-emerald-300">{passed} o'tdi</span> · <span className="text-rose-300">{failed} yiqildi</span> · {(totalMs / 1000).toFixed(2)}s
        </span>
      </div>

      {/* AI tekshiruv izohi */}
      <div className={cx("px-4 pb-4 transition-all duration-500", finished ? "opacity-100" : "opacity-0 translate-y-2")}>
        <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-white">
              <span className="w-7 h-7 rounded-full bg-brand flex items-center justify-center">
                <HiOutlineCpuChip size={15} />
              </span>
              AI tekshiruvi
            </p>
            <span className="h-7 px-2.5 inline-flex items-center rounded-full bg-amber-400/15 text-amber-300 text-[12px] font-bold tabular-nums">68 / 100</span>
          </div>
          <p className="mt-2.5 text-[13px] leading-relaxed text-white/75 font-sans">
            Foydalanuvchi matnini <code className="font-mono text-sky-300">textContent</code> orqali chiqaring — <code className="font-mono text-sky-300">innerHTML</code> XSS'ga
            yo'l ochadi. Suhbatda aynan shu so'raladi.
          </p>
        </div>
      </div>
    </div>
  );
}
