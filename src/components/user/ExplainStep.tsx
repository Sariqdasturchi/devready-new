import { useCallback, useEffect, useMemo, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent } from "react";
import { HiOutlineChatBubbleLeftRight, HiOutlineCodeBracket, HiOutlineNoSymbol, HiOutlinePaperAirplane } from "react-icons/hi2";
import { errorCode, errorMessage, submissionApi } from "../../api/api";
import type { ExplainState, UserTask } from "../../types/type";
import { formatCountdown } from "../../lib/format";
import { Button, Card, cx } from "../ui";
import { useToast } from "../ui/toast";
import { useCountdown } from "./Countdown";
import CodeView from "../CodeView";

const MIN_CHARS = 40;
const draftKey = (id: string) => `devready-explain:${id}`;

/**
 * "Kodingni tushuntir" (texnik suhbat bosqichi): AI yozilgan kod asosida 3 ta savol beradi,
 * talaba muharrirsiz oynada javob yozadi. Nusxa qo'yish va sudrab tashlash bloklangan, tab almashtirish sanaladi.
 * Vaqt tugasa yozilgan javoblar o'zi yuboriladi.
 */
export default function ExplainStep({ task, onDone }: { task: UserTask; onDone: () => void }) {
  const toast = useToast();
  const sid = task.submissionId || "";
  const [explain, setExplain] = useState<ExplainState | null>(task.submission?.explain || null);
  const [offset, setOffset] = useState(0);
  const [answers, setAnswers] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(draftKey(sid)) || "[]");
    } catch {
      return [];
    }
  });
  const [sending, setSending] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const signals = useRef({ tabSwitches: 0, pasteBlocked: 0, typingMs: 0 });
  const lastKey = useRef(0);
  const lastToast = useRef(0);

  // Savollar tuzilayotgan paytda holatni so'rab turamiz
  const poll = useCallback(async () => {
    try {
      const r = await submissionApi.explain(sid);
      setOffset(new Date(r.serverTime).getTime() - Date.now());
      if (r.status !== "explaining") return onDone();
      setExplain(r.explain);
    } catch {
      /* keyingi urinishda */
    }
  }, [sid, onDone]);
  useEffect(() => {
    if (explain?.state === "ready") return;
    poll();
    const t = setInterval(poll, 3000);
    return () => clearInterval(t);
  }, [explain?.state, poll]);

  // Qoralama shu qurilmada saqlanadi (sahifa yangilansa yo'qolmaydi)
  useEffect(() => {
    try {
      localStorage.setItem(draftKey(sid), JSON.stringify(answers));
    } catch {
      /* e'tiborsiz */
    }
  }, [answers, sid]);

  // Tab almashtirish — signal
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden") signals.current.tabSwitches += 1;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const questions = useMemo(() => explain?.questions || [], [explain?.questions]);
  const send = useCallback(
    async (auto = false) => {
      if (sending) return;
      if (!auto && answers.slice(0, questions.length).every((a) => !a?.trim())) return toast.error("Kamida bitta savolga javob yozing");
      setSending(true);
      try {
        await submissionApi.answerExplain(sid, questions.map((_, i) => answers[i] || ""), signals.current);
        try {
          localStorage.removeItem(draftKey(sid));
        } catch {
          /* e'tiborsiz */
        }
        toast.success(auto ? "Vaqt tugadi — javoblaringiz yuborildi" : "Javoblar qabul qilindi — tekshiruv boshlandi");
        onDone();
      } catch (err) {
        if (["NOT_EXPLAINING", "ALREADY_ANSWERED"].includes(errorCode(err) || "")) return onDone();
        toast.error(errorMessage(err));
      } finally {
        setSending(false);
      }
    },
    [sending, answers, questions, sid, toast, onDone],
  );

  const blocked = (e: ClipboardEvent | DragEvent) => {
    e.preventDefault();
    signals.current.pasteBlocked += 1;
    const now = Date.now();
    if (now - lastToast.current > 4000) {
      lastToast.current = now;
      toast.info("Bu yerda nusxa qo'yib bo'lmaydi — o'z so'zlaringiz bilan yozing");
    }
  };
  const onBeforeInput = (e: FormEvent<HTMLTextAreaElement>) => {
    const ne = e.nativeEvent as InputEvent;
    if (ne.inputType === "insertFromPaste" || ne.inputType === "insertFromDrop" || (ne.data && ne.data.length > 40)) {
      e.preventDefault();
      blocked(e as unknown as ClipboardEvent);
    }
  };
  const onKey = () => {
    const now = Date.now();
    if (lastKey.current && now - lastKey.current < 5000) signals.current.typingMs += now - lastKey.current;
    lastKey.current = now;
  };

  if (!explain || explain.state === "generating") {
    return (
      <Card className="p-6 sm:p-7 flex flex-col items-center text-center gap-4 border-brand/30">
        <span className="w-14 h-14 rounded-full bg-brand-tint text-brand flex items-center justify-center pop">
          <HiOutlineChatBubbleLeftRight size={26} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-ink">Kodingiz o'qilmoqda...</h2>
          <p className="text-[13px] text-muted mt-1 max-w-md">
            AI yozgan kodingiz asosida 3 ta savol tayyorlayapti — xuddi texnik suhbatdagidek. Odatda 10–30 soniya.
          </p>
        </div>
        <span className="flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="loader-dot w-2.5 h-2.5 rounded-full bg-brand" style={{ animationDelay: `${i * 0.14}s` }} />
          ))}
        </span>
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-7 flex flex-col gap-5 border-brand/30">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">2-bosqich · Tushuntir</p>
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink mt-1">Kodingizni tushuntirib bering</h2>
          <p className="text-[13px] text-muted mt-1 max-w-xl">
            Har savolga 2–4 gap bilan, o'z so'zlaringiz bilan yozing. Bu yerda muharrir yo'q, nusxa qo'yish o'chirilgan — intervyudagidek.
          </p>
        </div>
        {explain.dueAt && <ExplainTimer dueAt={explain.dueAt} offset={offset} onEnd={() => send(true)} />}
      </div>

      {task.submission?.code?.main && (
        <div>
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand hover:underline cursor-pointer"
          >
            <HiOutlineCodeBracket size={16} /> {showCode ? "Kodni yashirish" : "Yuborgan kodimni ko'rish"}
          </button>
          {showCode && <CodeView code={task.submission.code.main} lang={task.submission.code.language === "sql" ? "sql" : task.submission.code.language === "typescript" ? "ts" : task.submission.code.language === "python" ? "python" : "js"} className="mt-3 max-h-80 overflow-auto pane-in" />}
        </div>
      )}

      <ol className="flex flex-col gap-4" data-stagger>
        {questions.map((q, i) => {
          const v = answers[i] || "";
          const short = v.trim().length < MIN_CHARS;
          return (
            <li key={i} className="pane-in flex flex-col gap-2" style={{ animationDelay: `${i * 90}ms` }}>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-night text-white text-[13px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-ink leading-snug">{q.text}</p>
                  {q.focus && <p className="text-[12px] text-muted mt-0.5">Mavzu: {q.focus}</p>}
                </div>
              </div>
              <textarea
                value={v}
                onChange={(e) => setAnswers((a) => Object.assign([...a], { [i]: e.target.value }))}
                onPaste={blocked}
                onDrop={blocked}
                onBeforeInput={onBeforeInput}
                onKeyDown={onKey}
                spellCheck={false}
                autoComplete="off"
                rows={4}
                maxLength={3000}
                placeholder="Javobingiz..."
                className="w-full rounded-2xl border border-line bg-surface px-4 py-3 text-[15px] text-ink placeholder:text-muted/70 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition resize-y min-h-[110px]"
              />
              <p className={cx("text-[12px] text-right tabular-nums", short ? "text-muted" : "text-emerald-700")}>
                {v.trim().length} belgi{short ? ` · kamida ${MIN_CHARS} tavsiya etiladi` : ""}
              </p>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-line">
        <p className="inline-flex items-center gap-1.5 text-[12px] text-muted">
          <HiOutlineNoSymbol size={14} /> Nusxa qo'yish o'chirilgan · javoblar tekshiruvchiga ham ko'rinadi
        </p>
        <Button onClick={() => send(false)} loading={sending}>
          <HiOutlinePaperAirplane size={16} /> Javoblarni yuborish
        </Button>
      </div>
    </Card>
  );
}

function ExplainTimer({ dueAt, offset, onEnd }: { dueAt: string; offset: number; onEnd: () => void }) {
  const left = useCountdown(dueAt, offset, onEnd);
  return (
    <span
      className={cx(
        "self-start inline-flex h-9 px-3.5 items-center rounded-full font-mono text-[14px] font-semibold shrink-0",
        left < 120 ? "bg-rose-50 text-rose-600" : "bg-brand-tint text-brand",
      )}
      title="Javob uchun qolgan vaqt"
    >
      {formatCountdown(left)}
    </span>
  );
}
