import { HiOutlineAcademicCap, HiOutlineCodeBracket, HiOutlineExclamationTriangle, HiOutlineLightBulb } from "react-icons/hi2";
import type { Submission } from "../../types/type";
import { codeScore } from "../../lib/score";
import { Card, ProgressBar, cx } from "../ui";

const tone = (v: number) => (v >= 75 ? "text-emerald-600" : v >= 50 ? "text-amber-600" : "text-rose-600");

/**
 * Natija: ikkala ball (kod va tushunish) yonma-yon va "qayerda zaif" izohi.
 * "Kodingni tushuntir" bosqichi o'tkazilmagan yechimlarda ko'rsatilmaydi.
 */
export default function ExplainResult({ submission, showAnswers = true }: { submission: Submission; showAnswers?: boolean }) {
  const e = submission.explain;
  if (!e || e.state === "skipped" || e.state === "generating" || e.state === "ready") return null;
  const code = codeScore(submission);
  const graded = e.state === "graded" && typeof e.understanding === "number";
  return (
    <Card className="p-5 sm:p-6 flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Natija</p>
        <h3 className="text-lg font-extrabold tracking-[-0.02em] text-ink mt-1">Kod va tushunish</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ScoreTile icon={<HiOutlineCodeBracket />} label="Kod bali" value={code} pending="Tekshirilmoqda..." />
        <ScoreTile icon={<HiOutlineAcademicCap />} label="Tushunish bali" value={graded ? e.understanding! : null} pending={e.state === "failed" ? "Baholab bo'lmadi" : "Hisoblanmoqda..."} />
      </div>

      {graded && e.summary && <p className="text-[14px] text-ink-2 leading-relaxed">{e.summary}</p>}

      {graded && !!e.weakPoints?.length && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
          <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-amber-800">
            <HiOutlineExclamationTriangle size={16} /> Qayerda zaif
          </p>
          <ul className="mt-2 flex flex-col gap-1.5 text-[13.5px] text-amber-900" data-stagger>
            {e.weakPoints.map((w) => (
              <li key={w} className="pane-in flex gap-2">
                <span aria-hidden>•</span> {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {showAnswers && !!e.questions?.length && (
        <details className="group">
          <summary className="cursor-pointer text-[13px] font-semibold text-brand inline-flex items-center gap-1.5">
            <HiOutlineLightBulb size={16} /> Savollar, javoblarim va izohlar
          </summary>
          <ol className="mt-3 flex flex-col gap-3">
            {e.questions.map((q, i) => {
              const pq = e.perQuestion?.[i];
              return (
                <li key={i} className="rounded-2xl bg-mist p-4 text-[13.5px]">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-ink">
                      {i + 1}. {q.text}
                    </p>
                    {pq && <span className={cx("font-bold tabular-nums shrink-0", tone(pq.score * 10))}>{pq.score}/10</span>}
                  </div>
                  <p className="mt-2 text-ink-2 whitespace-pre-line">{e.answers?.[i]?.trim() || <span className="italic text-muted">Javob yozilmagan</span>}</p>
                  {pq?.note && <p className="mt-2 text-[12.5px] text-muted">{pq.note}</p>}
                </li>
              );
            })}
          </ol>
        </details>
      )}
    </Card>
  );
}

function ScoreTile({ icon, label, value, pending }: { icon: React.ReactNode; label: string; value: number | null; pending: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-4">
      <p className="inline-flex items-center gap-1.5 text-[12px] text-muted">
        {icon} {label}
      </p>
      {value === null ? (
        <p className="mt-2 text-[13px] text-muted">{pending}</p>
      ) : (
        <>
          <p className={cx("mt-1.5 text-[30px] font-extrabold tracking-[-0.04em] tabular-nums pop", tone(value))}>
            {value}
            <span className="text-[15px] text-muted font-semibold">/100</span>
          </p>
          <div className="mt-2">
            <ProgressBar value={value} tone={value >= 75 ? "success" : value >= 50 ? "warning" : "danger"} />
          </div>
        </>
      )}
    </div>
  );
}
