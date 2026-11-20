import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HiOutlineCheck, HiOutlineFire, HiOutlineXMark } from "react-icons/hi2";
import { errorMessage, progressApi } from "../../api/api";
import type { DailyQuestion, ProgressSummary } from "../../types/type";
import Markdown from "../Markdown";
import { InlineCode } from "../TaskText";
import { Card, ProgressBar, cx } from "../ui";
import { useToast } from "../ui/toast";

const WEEKDAY = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];
const GOALS = [2, 3, 5, 7];
const LETTERS = ["A", "B", "C", "D"];

const weekday = (day: string) => WEEKDAY[new Date(`${day}T00:00:00Z`).getUTCDay()];

/**
 * Kabinetdagi odat kartalari: seriya (streak) + haftalik maqsad va kunlik savol.
 * Seriya faqat yechim yuborilgan yoki kunlik savolga javob berilgan kunlarda oshadi.
 */
export default function HabitCards() {
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const reload = () =>
    progressApi
      .summary()
      .then(setProgress)
      .catch(() => undefined);

  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      <StreakGoalCard progress={progress} onChange={setProgress} />
      <DailyQuestionCard onAnswered={reload} />
    </div>
  );
}

function StreakGoalCard({ progress, onChange }: { progress: ProgressSummary | null; onChange: (p: ProgressSummary) => void }) {
  const toast = useToast();
  const [saving, setSaving] = useState<number | null>(null);

  if (!progress)
    return (
      <Card className="p-5 min-h-[220px] animate-pulse" aria-busy="true">
        {null}
      </Card>
    );

  const p = progress;
  const done = p.weekDone >= p.weeklyGoal;
  const setGoal = async (g: number) => {
    if (g === p.weeklyGoal) return;
    setSaving(g);
    try {
      onChange(await progressApi.setGoal(g));
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(null);
    }
  };

  return (
    <Card className="p-5 flex flex-col gap-5">
      {/* Seriya */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div
            className={cx(
              "w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center",
              p.streak > 0 ? "bg-orange-50 text-orange-500 dark:bg-orange-500/10" : "bg-mist text-muted",
            )}
            aria-hidden
          >
            <HiOutlineFire size={28} className={p.streak > 0 ? "flicker" : undefined} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-muted">Seriya</p>
            <p className="text-2xl font-extrabold text-ink tabular-nums leading-tight whitespace-nowrap">{p.streak} kun</p>
            <p className="text-[12px] text-muted mt-0.5">Eng uzuni: {p.bestStreak} kun</p>
          </div>
        </div>
        <ol className="flex justify-between sm:justify-start gap-1.5" aria-label="Oxirgi 7 kun">
          {p.last7.map((d, i) => (
            <li key={d.day} className="flex flex-col items-center gap-1">
              <span
                className={cx(
                  "w-6 h-6 rounded-full flex items-center justify-center",
                  d.active ? "bg-orange-500 text-white" : i === 6 ? "border-2 border-dashed border-line" : "bg-mist",
                )}
                title={d.day}
              >
                {d.active && <HiOutlineCheck size={13} strokeWidth={2.5} />}
              </span>
              <span className={cx("text-[10px]", i === 6 ? "font-semibold text-ink" : "text-muted")}>{weekday(d.day)}</span>
            </li>
          ))}
        </ol>
      </div>
      {p.atRisk && (
        <p className="text-[13px] text-amber-800 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-300 rounded-xl px-3.5 py-2.5">
          Bugun hali faol emassiz — seriya uzilmasligi uchun kunlik savolga javob bering yoki bitta yechim yuboring.
        </p>
      )}

      {/* Haftalik maqsad */}
      <div className="pt-4 border-t border-line flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[14px] font-semibold text-ink">Haftalik maqsad</p>
          <p className="text-[13px] tabular-nums">
            <b className={done ? "text-brand" : "text-ink"}>{p.weekDone}</b>
            <span className="text-muted"> / {p.weeklyGoal} task</span>
          </p>
        </div>
        <ProgressBar value={p.weekDone} max={p.weeklyGoal} />
        <p className="text-[12px] text-muted">
          {done
            ? "Bu haftalik maqsad bajarildi! Davom etsangiz, keyingi hafta maqsadni oshiring."
            : `Yana ${p.weeklyGoal - p.weekDone} ta taskka yechim yuboring · haftaning ${p.weekLeftDays} kuni qoldi`}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[12px] text-muted">Haftada:</span>
          {GOALS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGoal(g)}
              disabled={saving !== null}
              aria-pressed={p.weeklyGoal === g}
              className={cx(
                "h-8 min-w-10 px-3 rounded-full text-[13px] font-semibold cursor-pointer disabled:cursor-default",
                p.weeklyGoal === g ? "bg-brand text-white" : "bg-mist text-ink-2 hover:text-ink",
                saving === g && "opacity-60",
              )}
            >
              {g} ta
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

function DailyQuestionCard({ onAnswered }: { onAnswered: () => void }) {
  const toast = useToast();
  const [q, setQ] = useState<DailyQuestion | null>(null);
  const [meta, setMeta] = useState<{
    telegram: boolean;
    enabled: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState<number | null>(null);

  useEffect(() => {
    progressApi
      .daily()
      .then((r) => {
        setQ(r.question);
        setMeta({ telegram: r.telegram, enabled: r.enabled });
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <Card className="p-5 min-h-[220px] animate-pulse" aria-busy="true">
        {null}
      </Card>
    );
  if (!q) return null;

  const answer = async (i: number) => {
    if (q.answered || sending !== null) return;
    setSending(i);
    try {
      const r = await progressApi.answer(i);
      setQ(r.question);
      if (r.question.correct) toast.success(`To'g'ri! +${r.question.xp} XP`);
      onAnswered();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSending(null);
    }
  };

  const toggleTelegram = async () => {
    if (!meta) return;
    try {
      const r = await progressApi.setTelegram(!meta.enabled);
      setMeta({ ...meta, enabled: r.enabled });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <Card className="p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[14px] font-semibold text-ink">Kunlik savol</p>
        <span className="text-[12px] text-muted">
          {q.answered ? (q.correct ? `+${q.xp} XP olindi` : "Ertaga yangi savol") : `To'g'ri javob: +${q.xpForCorrect} XP`}
        </span>
      </div>

      <div className="text-[15px] text-ink leading-relaxed">
        <InlineCode text={q.q} />
      </div>
      {q.code && <Markdown text={`\`\`\`${q.lang || ""}\n${q.code}\n\`\`\``} size="compact" />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Javob variantlari">
        {q.options.map((o, i) => {
          const isRight = q.answered && i === q.correctIndex;
          const isWrongPick = q.answered && i === q.choice && !q.correct;
          return (
            <button
              key={i}
              type="button"
              onClick={() => answer(i)}
              disabled={q.answered || sending !== null}
              className={cx(
                "min-h-11 px-3.5 py-2 rounded-xl border text-left text-[14px] flex items-center gap-2.5 transition-colors",
                !q.answered && "border-line bg-surface hover:border-ink cursor-pointer",
                isRight && "border-brand bg-brand-tint text-ink",
                isWrongPick && "border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-ink",
                q.answered && !isRight && !isWrongPick && "border-line text-muted",
                sending === i && "opacity-60",
              )}
            >
              <span className="w-6 h-6 shrink-0 rounded-full bg-mist text-[12px] font-bold text-ink-2 flex items-center justify-center">
                {isRight ? (
                  <HiOutlineCheck size={14} className="text-brand" />
                ) : isWrongPick ? (
                  <HiOutlineXMark size={14} className="text-rose-500" />
                ) : (
                  LETTERS[i]
                )}
              </span>
              <span className="min-w-0 break-words">
                <InlineCode text={o} />
              </span>
            </button>
          );
        })}
      </div>

      {q.answered && (
        <div className="rounded-xl bg-mist px-4 py-3 text-[13px] text-ink-2 leading-relaxed flex flex-col gap-2">
          <p>
            <b className="text-ink">{q.correct ? "To'g'ri!" : `To'g'ri javob: ${LETTERS[q.correctIndex ?? 0]}.`}</b> {q.explanation}
          </p>
          {q.related && (
            <Link to={`/dashboard/tasks/${q.related.id}`} className="font-semibold text-brand hover:underline self-start">
              Shu mavzuda task: {q.related.title}
            </Link>
          )}
        </div>
      )}

      {meta && (
        <p className="text-[12px] text-muted pt-3 border-t border-line">
          {meta.telegram ? (
            <>
              Telegram'da har kuni 19:00 da: <b className="text-ink-2">{meta.enabled ? "yoqilgan" : "o'chirilgan"}</b> ·{" "}
              <button type="button" onClick={toggleTelegram} className="font-semibold text-brand hover:underline cursor-pointer">
                {meta.enabled ? "O'chirish" : "Yoqish"}
              </button>
            </>
          ) : (
            "Telegram'ni ulasangiz, savol har kuni 19:00 da botga keladi."
          )}
        </p>
      )}
    </Card>
  );
}
