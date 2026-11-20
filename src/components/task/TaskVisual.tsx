import { useState, type ComponentType } from "react";
import {
  HiOutlineBeaker,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCheckBadge,
  HiOutlineCircleStack,
  HiOutlineClock,
  HiOutlineCodeBracket,
  HiOutlineCommandLine,
  HiOutlineFolder,
  HiOutlineEye,
  HiOutlineNoSymbol,
  HiOutlinePaintBrush,
  HiOutlinePlay,
  HiOutlineSparkles,
  HiOutlineWindow,
  HiOutlineXCircle,
} from "react-icons/hi2";
import type { Difficulty, Task, TaskDemo, UserTask } from "../../types/type";
import { formatCountdown } from "../../lib/format";
import { kindOf } from "../sandbox/kinds";
import { useCountdown } from "../user/Countdown";
import { cx } from "../ui";

type Icon = ComponentType<{ size?: number; className?: string }>;

/** Task turi bo'yicha ikonka va rang (holat emas — stek): brauzer, kod, SQL, DevOps, QA, dizayn, repo */
const STACK: Record<string, { icon: Icon; tile: string; label: string }> = {
  web: { icon: HiOutlineWindow, tile: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300", label: "Brauzer" },
  code: { icon: HiOutlineCodeBracket, tile: "bg-brand-tint text-brand", label: "Kod" },
  sql: { icon: HiOutlineCircleStack, tile: "bg-emerald-50 text-emerald-600", label: "SQL" },
  config: { icon: HiOutlineCommandLine, tile: "bg-slate-100 text-slate-600 dark:text-slate-300", label: "DevOps" },
  qa: { icon: HiOutlineBeaker, tile: "bg-amber-50 text-amber-600", label: "Testlar" },
  design: { icon: HiOutlinePaintBrush, tile: "bg-pink-50 text-pink-600 dark:bg-pink-500/10 dark:text-pink-300", label: "Dizayn" },
  repo: { icon: HiOutlineFolder, tile: "bg-mist text-ink-2", label: "GitHub" },
};

const stackOf = (t: Pick<Task, "sandbox" | "deliverable">) => (t.sandbox?.enabled ? kindOf(t.sandbox) : t.deliverable === "design" ? "design" : "repo");

export function StackIcon({ task, size = 44 }: { task: Pick<Task, "sandbox" | "deliverable">; size?: number }) {
  const s = STACK[stackOf(task)] || STACK.repo;
  return (
    <span
      className={cx("rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3", s.tile)}
      style={{ width: size, height: size }}
      title={s.label}
    >
      <s.icon size={Math.round(size * 0.48)} />
    </span>
  );
}

const LEVELS: Record<Difficulty, { n: number; label: string; bar: string; text: string }> = {
  oson: { n: 1, label: "Oson", bar: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400" },
  orta: { n: 2, label: "O'rta", bar: "bg-amber-500", text: "text-amber-700 dark:text-amber-400" },
  qiyin: { n: 3, label: "Qiyin", bar: "bg-rose-500", text: "text-rose-600 dark:text-rose-400" },
};

/** Qiyinlik — 3 chiziqli o'lchagich (chip o'rniga, kartani kamroq "shovqinli" qiladi) */
export function DifficultyMeter({ difficulty }: { difficulty: Difficulty }) {
  const l = LEVELS[difficulty] || LEVELS.oson;
  return (
    <span className="inline-flex items-center gap-1.5" title={`Qiyinlik: ${l.label}`}>
      <span className="flex items-end gap-[3px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={cx("w-[4px] rounded-full", i < l.n ? l.bar : "bg-line")} style={{ height: 6 + i * 3 }} />
        ))}
      </span>
      <span className={cx("text-[12px] font-semibold", l.text)}>{l.label}</span>
    </span>
  );
}

/** Bajarilayotgan task: qolgan vaqt va vaqt chizig'i */
function TimeLeft({ task }: { task: UserTask }) {
  const left = useCountdown(task.dueAt);
  const total = task.startedAt && task.dueAt ? Math.max(1, (new Date(task.dueAt).getTime() - new Date(task.startedAt).getTime()) / 1000) : 0;
  const pct = total ? Math.max(0, Math.min(100, (left / total) * 100)) : 0;
  const urgent = pct < 20;
  return (
    <div className="flex flex-col gap-1.5 min-w-0 flex-1">
      <span className={cx("inline-flex items-center gap-1.5 text-[13px] font-semibold", urgent ? "text-rose-600" : "text-brand")}>
        <HiOutlineClock size={15} />
        <span className="font-mono tabular-nums">{formatCountdown(left)}</span>
        <span className="font-sans font-medium text-muted">qoldi</span>
      </span>
      <span className="h-1 w-full max-w-[180px] rounded-full bg-mist overflow-hidden">
        <span className={cx("block h-full rounded-full transition-[width] duration-1000 ease-linear", urgent ? "bg-rose-500" : "bg-brand")} style={{ width: `${pct}%` }} />
      </span>
    </div>
  );
}

const STATUS_LINE: Partial<Record<UserTask["status"], { icon: Icon; text: string; cls: string }>> = {
  not_started: { icon: HiOutlineSparkles, text: "Yangi", cls: "text-muted" },
  explaining: { icon: HiOutlineChatBubbleLeftRight, text: "Kodingizni tushuntiring", cls: "text-brand" },
  pending: { icon: HiOutlineEye, text: "AI navbatda", cls: "text-amber-600" },
  ai_checking: { icon: HiOutlineEye, text: "AI tekshirmoqda", cls: "text-amber-600" },
  ai_checked: { icon: HiOutlineEye, text: "Tekshirilmoqda", cls: "text-amber-600" },
  under_review: { icon: HiOutlineEye, text: "Mentor tekshirmoqda", cls: "text-amber-600" },
  approved: { icon: HiOutlineCheckBadge, text: "Qabul qilindi", cls: "text-emerald-600" },
  rejected: { icon: HiOutlineXCircle, text: "Rad etildi", cls: "text-rose-600" },
  expired: { icon: HiOutlineNoSymbol, text: "Vaqt tugagan", cls: "text-rose-500" },
};

/** Holat — rangli chiziq o'rniga ikonka + matn (bajarilayotganda qolgan vaqt chizig'i) */
export function TaskStatusLine({ task }: { task: UserTask }) {
  if (task.status === "in_progress" && task.dueAt) return <TimeLeft task={task} />;
  const s = STATUS_LINE[task.status] || STATUS_LINE.not_started!;
  return (
    <span className={cx("inline-flex items-center gap-1.5 text-[13px] font-semibold", s.cls)}>
      <s.icon size={16} className={task.status === "approved" ? "pop" : undefined} />
      {s.text}
      {task.status === "approved" && task.reviewScore ? <span className="text-muted font-medium">· {task.reviewScore} ball</span> : null}
    </span>
  );
}

/** Havoladan media turi: .mp4/.webm — video, .gif — gif, qolgani rasm */
function demoKind(demo: TaskDemo): "video" | "gif" | "image" {
  if (demo.kind) return demo.kind;
  const u = demo.url.toLowerCase().split("?")[0];
  if (/\.(mp4|webm|mov)$/.test(u)) return "video";
  if (u.endsWith(".gif")) return "gif";
  return "image";
}

/**
 * Natija namunasi (GIF / video / rasm): "shu narsani qurasiz". Video avtomatik, ovozsiz, takrorlanadi —
 * GIF'dan 5–10 marta yengil. Kartada kichik ko'rinish (compact), task sahifasida to'liq.
 */
export function TaskDemoMedia({ demo, compact, className }: { demo?: TaskDemo | null; compact?: boolean; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (!demo?.url || broken) return null;
  const kind = demoKind(demo);
  const media =
    kind === "video" ? (
      <video
        src={demo.url}
        poster={demo.poster || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload={compact ? "metadata" : "auto"}
        onError={() => setBroken(true)}
        className="w-full h-full object-cover"
      />
    ) : (
      <img src={demo.url} alt={demo.caption || "Natija namunasi"} loading="lazy" onError={() => setBroken(true)} className="w-full h-full object-cover object-top" />
    );
  return (
    <figure className={cx("relative overflow-hidden rounded-2xl border border-line bg-mist", compact ? "aspect-[16/9]" : "", className)}>
      {media}
      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-night/70 backdrop-blur text-white text-[11px] font-semibold">
        <HiOutlinePlay size={11} /> Natija namunasi
      </span>
      {!compact && demo.caption && <figcaption className="px-4 py-2.5 text-[13px] text-ink-2 bg-surface border-t border-line">{demo.caption}</figcaption>}
    </figure>
  );
}
