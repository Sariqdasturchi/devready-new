import { useState } from "react";
import { HiOutlineAcademicCap, HiOutlineBeaker, HiOutlineDocumentText, HiOutlineLightBulb } from "react-icons/hi2";
import type { UserTask } from "../../types/type";
import { errorMessage, submissionApi, taskApi } from "../../api/api";
import Markdown from "../Markdown";
import { Button, ConfirmModal, cx } from "../ui";
import { useToast } from "../ui/toast";

export type SideTab = "brief" | "lesson" | "tests";

/** Chap paneldagi tablar: Shartlar · Nazariya (bo'lsa) · Testlar */
export function SideTabs({
  task,
  value,
  onChange,
  testsLabel,
}: {
  task: UserTask;
  value: SideTab;
  onChange: (v: SideTab) => void;
  testsLabel: string;
}) {
  const tabs: { key: SideTab; label: string; icon: typeof HiOutlineBeaker }[] = [
    { key: "brief", label: "Shartlar", icon: HiOutlineDocumentText },
    ...(task.lesson ? [{ key: "lesson" as const, label: "Nazariya", icon: HiOutlineAcademicCap }] : []),
    { key: "tests", label: testsLabel, icon: HiOutlineBeaker },
  ];
  return (
    <div className="flex gap-1 p-2 border-b border-line" role="tablist">
      {tabs.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={cx(
            "h-8 px-3 rounded-full text-[13px] font-medium cursor-pointer inline-flex items-center gap-1.5",
            value === key ? "bg-brand-tint text-brand" : "text-ink-2 hover:bg-mist",
          )}
        >
          <Icon size={15} />
          {label}
        </button>
      ))}
    </div>
  );
}

/** Nazariya: taskni yechish uchun kerakli tushuncha (1–2 ekran) */
export function LessonView({ task }: { task: UserTask }) {
  if (!task.lesson) return null;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">Nazariya · {task.title}</p>
      <Markdown text={task.lesson} size="compact" />
    </div>
  );
}

/**
 * Bosqichma-bosqich maslahatlar. Kirgan talaba uchun har bir ochilgan maslahat XP ni 10% kamaytiradi
 * (server hisoblaydi); ro'yxatdan o'tmagan foydalanuvchi bepul ko'radi.
 */
export function TaskHints({ task, guest = false, editable = true }: { task: UserTask; guest?: boolean; editable?: boolean }) {
  const toast = useToast();
  const total = task.hintsCount || 0;
  const [hints, setHints] = useState<string[]>(task.hints || []);
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (!total) return null;

  const used = hints.length;
  const factor = 1 - 0.1 * Math.min(3, used);
  const maxXp = Math.round(task.xp * factor);
  const canReveal = used < total && (guest || (editable && !!task.submissionId));

  const reveal = async () => {
    setConfirm(false);
    setLoading(true);
    try {
      if (guest) {
        const r = await taskApi.publicHints(task._id, used + 1);
        setHints(r.hints);
      } else {
        const r = await submissionApi.revealHint(task.submissionId!);
        setHints(r.hints);
      }
    } catch (e) {
      toast.error(errorMessage(e, "Maslahatni ochib bo'lmadi"));
    } finally {
      setLoading(false);
    }
  };

  const ask = () => (guest ? reveal() : setConfirm(true));

  return (
    <section className="rounded-xl border border-line bg-mist/60 p-4 flex flex-col gap-3" aria-label="Maslahatlar">
      <div className="flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink">
          <HiOutlineLightBulb size={16} className="text-amber-500" /> Maslahatlar
          <span className="font-medium text-muted">
            {used}/{total}
          </span>
        </p>
        {!guest && used > 0 && <span className="text-[12px] text-muted">Maksimal XP: {maxXp}</span>}
      </div>

      {hints.map((h, i) => (
        <div key={i} className="rounded-lg bg-surface border border-line p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted mb-1.5">{i + 1}-maslahat</p>
          <Markdown text={h} size="compact" />
        </div>
      ))}

      {canReveal ? (
        <div className="flex flex-col gap-1.5">
          <Button variant="secondary" size="sm" onClick={ask} loading={loading} className="self-start">
            {used === 0 ? "Maslahat olish" : "Keyingi maslahat"} ({used + 1}/{total})
          </Button>
          <p className="text-[12px] text-muted">
            {guest
              ? "Qotib qolsangiz — maslahat oling. Birinchisi yo'nalish beradi, oxirgisi deyarli yechim."
              : "Har bir maslahat bu task uchun XP ni 10% kamaytiradi. Avval o'zingiz urinib ko'ring."}
          </p>
        </div>
      ) : (
        used < total &&
        !guest && <p className="text-[12px] text-muted">{editable ? "Maslahat olish uchun taskni boshlang." : "Yechim yuborilgan."}</p>
      )}

      <ConfirmModal
        open={confirm}
        title={`${used + 1}-maslahatni ochasizmi?`}
        text={
          <>
            Bu task uchun olinadigan XP <b>{task.xp}</b> dan <b>{Math.round(task.xp * (1 - 0.1 * Math.min(3, used + 1)))}</b> gacha kamayadi. Maslahat
            ochilgandan keyin qaytarib bo'lmaydi.
          </>
        }
        confirmLabel="Ochish"
        onConfirm={reveal}
        onClose={() => setConfirm(false)}
      />
    </section>
  );
}
