import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { HiOutlineCheck, HiOutlineFire, HiOutlineLockClosed, HiOutlinePlay, HiOutlineSparkles } from "react-icons/hi2";
import { FaCrown, FaMedal } from "react-icons/fa6";
import type { ChallengeDay, ChallengeRow } from "../../types/type";
import { challengeApi, errorMessage } from "../../api/api";
import { formatCountdown, formatDate } from "../../lib/format";
import { Avatar, Button, Card, Input, cx } from "../ui";
import { useToast } from "../ui/toast";
import { useCountdown } from "../user/Countdown";

/** Boshlanishigacha / keyingi kungacha teskari sanoq (kun bo'lsa "2 kun 04:10:00") */
export function ChallengeCountdown({ to, offset = 0, className }: { to: string; offset?: number; className?: string }) {
  const left = useCountdown(to, offset);
  const days = Math.floor(left / 86400);
  return (
    <span className={cx("font-mono tabular-nums", className)}>
      {days > 0 ? `${days} kun ` : ""}
      {formatCountdown(left % 86400)}
    </span>
  );
}

const STATUS_DONE = ["explaining", "pending", "ai_checking", "ai_checked", "under_review", "approved", "rejected"];

/** 14 kunlik jadval: qulf / ochiq / bajarilgan (LexieLingua uslubidagi kartalar) */
export function DaysGrid({ days, today, linkable }: { days: ChallengeDay[]; today: number; linkable: boolean }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
      {days.map((d) => {
        const done = !!d.my && STATUS_DONE.includes(d.my.status);
        const active = d.my && ["in_progress", "explaining"].includes(d.my.status);
        const isToday = d.day === today;
        const body = (
          <div
            className={cx(
              "relative h-full rounded-[18px] border p-3.5 flex flex-col gap-2 transition-all duration-300",
              d.locked ? "border-dashed border-line bg-mist/50" : "bg-surface border-line shadow-soft",
              !d.locked && linkable && "lift",
              isToday && !done && "border-brand ring-4 ring-brand/10",
              done && "border-emerald-200 bg-emerald-50/60",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={cx("text-[11px] font-semibold uppercase tracking-[0.1em]", isToday ? "text-brand" : "text-muted")}>{isToday ? "Bugun" : `${d.day}-kun`}</span>
              {d.locked ? (
                <HiOutlineLockClosed size={15} className="text-muted" />
              ) : done ? (
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center pop">
                  <HiOutlineCheck size={12} />
                </span>
              ) : active ? (
                <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
              ) : null}
            </div>
            <p className={cx("text-[13px] font-semibold leading-snug line-clamp-2", d.locked ? "text-muted" : "text-ink")}>
              {d.title ? d.title.replace(/^\d+-kun · /, "") : d.topic || "Yopiq"}
            </p>
            <div className="mt-auto flex items-center justify-between gap-2 text-[11px] text-muted">
              {d.locked ? (
                <span>{d.unlockDate ? formatDate(d.unlockDate) : "—"}</span>
              ) : done && typeof d.my?.understanding === "number" ? (
                <span className="font-semibold text-emerald-700">Tushunish {d.my.understanding}</span>
              ) : (
                <span>{d.topic}</span>
              )}
              {!d.locked && d.minutes ? <span>{d.minutes} daq</span> : null}
            </div>
          </div>
        );
        return linkable && !d.locked && d.id ? (
          <Link key={d.day} to={`/dashboard/tasks/${d.id}`} aria-label={`${d.day}-kun`}>
            {body}
          </Link>
        ) : (
          <div key={d.day}>{body}</div>
        );
      })}
    </div>
  );
}

/** Reyting: tushunish bali + streak (jadval) */
export function ChallengeBoard({ rows, meId, compact }: { rows: ChallengeRow[]; meId?: string; compact?: boolean }) {
  if (!rows.length) return <p className="text-[13px] text-muted px-5 py-6">Hozircha natija yo'q — birinchi bo'lib vazifani bajaring.</p>;
  return (
    <ul className="divide-y divide-line" data-stagger>
      {rows.map((r) => (
        <li key={r.userId} className={cx("flex items-center gap-3 px-5 py-3", r.userId === meId && "bg-brand-tint/60")}>
          <span className="w-7 flex justify-center text-[13px] font-bold tabular-nums text-muted">
            {r.rank === 1 ? (
              <FaCrown className="text-amber-400" size={17} aria-label="G'olib" />
            ) : r.rank <= 3 ? (
              <FaMedal className={r.rank === 2 ? "text-slate-400" : "text-orange-400"} size={15} aria-label={`${r.rank}-o'rin`} />
            ) : (
              r.rank
            )}
          </span>
          <Avatar name={r.fullName} src={r.avatar} size={32} />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-ink truncate">{r.fullName}</p>
            {!compact && <p className="text-[12px] text-muted">{r.completed} kun bajarilgan{r.direction ? ` · ${r.direction}` : ""}</p>}
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-[12px] text-orange-500 font-semibold" title="Streak">
            <HiOutlineFire size={14} /> {r.streak}
          </span>
          <span className="hidden sm:inline text-[12px] text-muted w-24 text-right" title="O'rtacha tushunish bali">
            {r.avgUnderstanding ?? "—"} tushunish
          </span>
          <span className="text-[14px] font-extrabold text-ink tabular-nums w-14 text-right">{r.points}</span>
        </li>
      ))}
    </ul>
  );
}

/** Oldindan ro'yxatga yozilish (waitlist) */
export function WaitlistForm({ onDone, source = "site" }: { onDone?: (count: number) => void; source?: string }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const r = await challengeApi.waitlist({ name, contact, source });
      setDone(true);
      toast.success(r.added ? "Ro'yxatga yozildingiz! Start kuni xabar beramiz" : "Siz allaqachon ro'yxatdasiz");
      onDone?.(r.count);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  };
  if (done)
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-[14px] text-emerald-800 pane-in">
        Ro'yxatdasiz. Start kuni Telegram yoki email orqali xabar keladi. Hoziroq tayyorlanish uchun —{" "}
        <Link to="/register" className="font-semibold underline">
          ro'yxatdan o'ting
        </Link>
        .
      </div>
    );
  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" required minLength={2} className="sm:w-44" />
      <Input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="@telegram yoki +998..." required className="flex-1" />
      <Button type="submit" loading={sending}>
        Ro'yxatga yozilish
      </Button>
    </form>
  );
}

const HELPFUL = [
  { v: "yes", l: "Ha, foyda berdi" },
  { v: "partly", l: "Qisman" },
  { v: "no", l: "Yo'q" },
];
const PAY = [
  { v: "yes", l: "Ha, to'layman" },
  { v: "maybe", l: "Balki" },
  { v: "no", l: "Yo'q" },
];

function Choice({ items, value, onChange }: { items: { v: string; l: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => (
        <button
          key={it.v}
          type="button"
          onClick={() => onChange(it.v)}
          className={cx(
            "h-10 px-4 rounded-full border text-[14px] font-medium cursor-pointer transition-all duration-200",
            value === it.v ? "bg-brand text-white border-brand" : "border-line bg-surface text-ink hover:border-ink-2",
          )}
        >
          {it.l}
        </button>
      ))}
    </div>
  );
}

/** Yakuniy so'rovnoma: "foyda berdimi?", "davomi uchun to'laysizmi?" */
export function SurveyCard({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const [helpful, setHelpful] = useState("");
  const [wouldPay, setWouldPay] = useState("");
  const [price, setPrice] = useState("");
  const [hardest, setHardest] = useState("");
  const [sending, setSending] = useState(false);
  const submit = async () => {
    if (!helpful || !wouldPay) return toast.error("Ikkala savolga javob bering");
    setSending(true);
    try {
      await challengeApi.survey({ helpful, wouldPay, price: Number(price.replace(/\D/g, "")) || undefined, hardest: hardest.trim() || undefined });
      toast.success("Rahmat! Javobingiz davomini qurishga yordam beradi");
      onDone();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  };
  return (
    <Card className="p-5 sm:p-6 flex flex-col gap-5 border-brand/30">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Yakuniy so'rovnoma · 1 daqiqa</p>
        <h3 className="text-lg font-extrabold tracking-[-0.02em] text-ink mt-1">Challenge sizga foyda berdimi?</h3>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-[14px] font-semibold text-ink">1. Bu challenge intervyuga tayyorlanishga yordam berdimi?</p>
        <Choice items={HELPFUL} value={helpful} onChange={setHelpful} />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-[14px] font-semibold text-ink">2. Davomi (mock intervyu, har kuni yangi vazifa) uchun oyiga to'lardingizmi?</p>
        <Choice items={PAY} value={wouldPay} onChange={setWouldPay} />
        {wouldPay && wouldPay !== "no" && (
          <Input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" placeholder="Oyiga qancha so'm? (ixtiyoriy)" className="sm:w-72 pane-in" />
        )}
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-[14px] font-semibold text-ink">3. Eng qiyin bo'lgan narsa nima edi? (ixtiyoriy)</p>
        <textarea
          value={hardest}
          onChange={(e) => setHardest(e.target.value)}
          rows={2}
          className="w-full rounded-2xl border border-line bg-surface px-4 py-3 text-[14px] text-ink focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
          placeholder="Masalan: kodni so'z bilan tushuntirish, async..."
        />
      </div>
      <Button onClick={submit} loading={sending} className="self-start">
        <HiOutlineSparkles size={16} /> Javobni yuborish
      </Button>
    </Card>
  );
}

/** Kichik statistika plitasi */
export function MiniStat({ label, value, icon, tone = "brand" }: { label: string; value: React.ReactNode; icon?: React.ReactNode; tone?: "brand" | "orange" | "emerald" }) {
  const tint = { brand: "bg-brand-tint text-brand", orange: "bg-orange-50 text-orange-500 dark:bg-orange-500/10", emerald: "bg-emerald-50 text-emerald-600" }[tone];
  return (
    <Card className="p-4 flex items-center gap-3 lift">
      {icon && <span className={cx("w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0", tint)}>{icon}</span>}
      <div className="min-w-0">
        <p className="text-[12px] text-muted">{label}</p>
        <p className="text-[22px] font-extrabold tracking-[-0.03em] text-ink tabular-nums leading-tight">{value}</p>
      </div>
    </Card>
  );
}

export function TodayCta({ day }: { day: ChallengeDay }) {
  return (
    <Link
      to={`/dashboard/tasks/${day.id}`}
      className="inline-flex h-11 px-5 items-center gap-2 rounded-full bg-brand text-white text-[14px] font-semibold hover:bg-brand-deep hover:-translate-y-px shadow-[0_8px_20px_-10px_rgba(37,99,235,0.65)] active:scale-[0.97] transition-all duration-200"
    >
      <HiOutlinePlay size={16} /> {day.day}-kun vazifasini boshlash
    </Link>
  );
}
