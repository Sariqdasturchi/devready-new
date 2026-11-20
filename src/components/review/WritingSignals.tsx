import { HiOutlineFingerPrint } from "react-icons/hi2";
import type { WritingSignals as Signals } from "../../types/type";
import { formatMs } from "../../lib/format";
import { cx } from "../ui";

/**
 * "AI'siz" yozish signallari — tekshiruvchi uchun kontekst. Bular dalil emas:
 * tab almashtirish hujjatga qarash ham bo'lishi mumkin. Shubha bo'lsa — talabadan kodni tushuntirishni so'rang.
 */
export default function WritingSignals({ signals, autoSubmitted }: { signals?: Signals | null; autoSubmitted?: boolean }) {
  if (!signals && !autoSubmitted) return null;
  const s = signals;
  const items = s
    ? [
        { label: "Faol yozish", value: formatMs(s.typingMs), warn: false },
        { label: "Tugma bosishlar", value: s.keystrokes.toLocaleString("ru-RU").replace(/,/g, " "), warn: false },
        { label: "Tab almashtirish", value: String(s.tabSwitches), warn: s.tabSwitches >= 5 },
        { label: "Sahifadan tashqarida", value: formatMs(s.awayMs), warn: s.awayMs >= 3 * 60 * 1000 },
        { label: "Bloklangan paste", value: String(s.pasteBlocked), warn: s.pasteBlocked >= 3 },
        ...(s.largeInserts ? [{ label: "Katta bo'lak qo'yilgan", value: String(s.largeInserts), warn: true }] : []),
      ]
    : [];
  return (
    <div className="rounded-xl border border-line p-3.5 flex flex-col gap-2.5">
      <p className="text-[13px] font-semibold text-ink inline-flex items-center gap-1.5">
        <HiOutlineFingerPrint size={16} className="text-brand" /> Yozish jarayoni
        {autoSubmitted && <span className="ml-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-semibold">Vaqt tugab, avtomatik yuborilgan</span>}
      </p>
      {!!items.length && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {items.map((it) => (
            <div key={it.label} className={cx("rounded-lg px-2.5 py-2", it.warn ? "bg-amber-50" : "bg-mist")}>
              <p className="text-[11px] text-muted">{it.label}</p>
              <p className={cx("text-[13px] font-semibold", it.warn ? "text-amber-800" : "text-ink")}>{it.value}</p>
            </div>
          ))}
        </div>
      )}
      <p className="text-[11px] text-muted leading-relaxed">Bu ko'rsatkichlar faqat kontekst, dalil emas. Shubha bo'lsa — talabadan kodini tushuntirib berishni so'rang.</p>
    </div>
  );
}
