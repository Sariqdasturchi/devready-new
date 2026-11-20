import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { errorCode, errorMessage, submissionApi } from "../../api/api";
import type { CodeLanguage, SandboxCode, UserTask, WritingSignals } from "../../types/type";
import { invalidateCache } from "../../hooks/useCachedQuery";
import { useToast } from "../ui/toast";
import { normalizeCode, sameCode, starterCode } from "./kinds";
import { tryDraftKey } from "../../lib/track";
import { clearSignals } from "./integrity";

/* ───────── Qoralama: shu qurilma (localStorage) + server ───────── */

const storeKey = (id: string) => `devready-sandbox:${id}`;

function readLocal(id: string): { code: SandboxCode; at: number } | null {
  try {
    const raw = localStorage.getItem(storeKey(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Eski format: { files: {html,css,js}, at }
    const code = parsed?.code || parsed?.files || parsed;
    return code && typeof code === "object" ? { code, at: Number(parsed.at) || 0 } : null;
  } catch {
    return null;
  }
}
function writeLocal(id: string, code: SandboxCode) {
  try {
    localStorage.setItem(storeKey(id), JSON.stringify({ code, at: Date.now() }));
    return true;
  } catch {
    return false;
  }
}
export function clearLocal(id: string) {
  try {
    localStorage.removeItem(storeKey(id));
  } catch {
    /* e'tiborsiz */
  }
}

/** Ro'yxatdan o'tmasdan sinab ko'rilgan kod (shu brauzerda) */
function readTry(taskId: string): SandboxCode | null {
  try {
    const raw = localStorage.getItem(tryDraftKey(taskId));
    return raw ? JSON.parse(raw)?.code || null : null;
  } catch {
    return null;
  }
}
function writeTry(taskId: string, code: SandboxCode) {
  try {
    localStorage.setItem(tryDraftKey(taskId), JSON.stringify({ code, at: Date.now() }));
  } catch {
    /* e'tiborsiz */
  }
}
export function hasTryDraft(taskId: string) {
  return !!readTry(taskId);
}
export function clearTry(taskId: string) {
  try {
    localStorage.removeItem(tryDraftKey(taskId));
  } catch {
    /* e'tiborsiz */
  }
}

/**
 * Boshlang'ich yechim: shu qurilmadagi yoki serverdagi qoralamaning yangirog'i;
 * yangi boshlangan task uchun — ro'yxatdan o'tmasdan sinab ko'rilgan kod; bo'lmasa task shabloni
 */
export function initialCode(t: UserTask, guest = false): SandboxCode {
  const sb = t.sandbox;
  const starter = starterCode(sb);
  const tried = normalizeCode(sb, readTry(t._id));
  if (guest) return tried || starter;
  const server = normalizeCode(sb, t.submission?.code);
  if (t.status !== "in_progress") return server || starter;
  const local = t.submissionId ? normalizeCode(sb, readLocal(t.submissionId)?.code) : null;
  const localAt = t.submissionId ? readLocal(t.submissionId)?.at || 0 : 0;
  const serverAt = t.submission?.updatedAt ? new Date(t.submission.updatedAt).getTime() : 0;
  if (local && (!server || localAt >= serverAt)) return local;
  return server || tried || starter;
}

export type SaveState = "idle" | "saving" | "saved" | "local";

export type DraftExtra = () => { signals?: WritingSignals; testResults?: { passed: number; total: number } | null };

/**
 * Kod o'zgarganda: darhol shu qurilmaga, 4 soniya tinch turgandan keyin serverga saqlaydi.
 * `extra` — qoralama bilan birga yuboriladigan signallar va oxirgi test natijasi
 * (vaqt tugaganda brauzer yopiq bo'lsa, server shu qoralamani o'zi yuboradi).
 */
export function useDraft(task: UserTask, code: SandboxCode, guest = false, extra?: DraftExtra) {
  const extraRef = useRef(extra);
  useEffect(() => {
    extraRef.current = extra;
  }, [extra]);
  const editable = guest || (task.status === "in_progress" && !!task.submissionId);
  const subId = task.submissionId || "";
  const [save, setSave] = useState<SaveState>("idle");
  const serverCopy = useRef<SandboxCode | null>(normalizeCode(task.sandbox, task.submission?.code));

  // Mehmon: faqat shu brauzerda saqlanadi (ro'yxatdan o'tgach task boshlansa — shu kod ochiladi)
  const taskId = task._id;
  useEffect(() => {
    if (!guest) return;
    const t = setTimeout(() => writeTry(taskId, code), 400);
    return () => clearTimeout(t);
  }, [guest, taskId, code]);

  useEffect(() => {
    if (guest || !editable || sameCode(code, serverCopy.current)) return;
    const local = setTimeout(() => writeLocal(subId, code), 500);
    const remote = setTimeout(() => {
      setSave("saving");
      submissionApi
        .saveDraft(subId, code, extraRef.current?.())
        .then(() => {
          serverCopy.current = code;
          setSave("saved");
        })
        .catch(() => setSave(writeLocal(subId, code) ? "local" : "idle"));
    }, 4000);
    return () => {
      clearTimeout(local);
      clearTimeout(remote);
    };
  }, [code, editable, subId, guest]);

  const label = guest
    ? "Shu brauzerda saqlanadi — ro'yxatdan o'tmasdan sinab ko'ryapsiz"
    : !editable
    ? "Faqat ko'rish"
    : { idle: "Qoralama avtomatik saqlanadi", saving: "Saqlanmoqda...", saved: "Saqlandi", local: "Faqat shu qurilmada saqlandi" }[save];
  return { editable, subId, save, label };
}

/** Vaqt tugashi va yuborishdan keyingi yo'naltirishlar */
export function useWorkspaceExit(task: UserTask) {
  const navigate = useNavigate();
  const toast = useToast();
  const id = task._id;
  const onExpired = useCallback(() => {
    toast.error("Ajratilgan vaqt tugadi. Task bajarilmaganlar ro'yxatiga o'tkazildi");
    invalidateCache("user:tasks", "user:overview", "user:submissions");
    navigate(`/dashboard/tasks/${id}`, { replace: true });
  }, [id, navigate, toast]);
  const onSubmitted = useCallback(() => {
    if (task.submissionId) {
      clearLocal(task.submissionId);
      clearSignals(task.submissionId);
    }
    clearTry(id);
    invalidateCache("user:tasks", "user:overview", "user:submissions");
    navigate(`/dashboard/tasks/${id}`, { replace: true });
  }, [id, navigate, task.submissionId]);
  return { onExpired, onSubmitted };
}

/**
 * Vaqt tugaganda yechimni avtomatik yuborish (AI tekshiradi). Kod yozilmagan bo'lsa — odatdagidek "vaqt tugadi".
 * `testResults` — yuborishdan oldin testlarni (iloji bo'lsa) ishga tushirib natija qaytaradi.
 */
export function useAutoSubmit({
  task,
  guest,
  code,
  signals,
  testResults,
  onSubmitted,
  onExpired,
}: {
  task: UserTask;
  guest: boolean;
  code: SandboxCode;
  signals: () => WritingSignals;
  testResults: () => Promise<{ passed: number; total: number } | undefined>;
  onSubmitted: () => void;
  onExpired: () => void;
}) {
  const toast = useToast();
  const latest = useRef({ code, signals, testResults });
  useEffect(() => {
    latest.current = { code, signals, testResults };
  }, [code, signals, testResults]);
  const fired = useRef(false);
  const [sending, setSending] = useState(false);

  const onTimeUp = useCallback(async () => {
    if (fired.current) return;
    fired.current = true;
    const sb = task.sandbox;
    const current = latest.current.code;
    const written = normalizeCode(sb, current) && !sameCode(current, starterCode(sb, current.language as CodeLanguage | undefined));
    if (guest || !task.submissionId || !written) return onExpired();
    setSending(true);
    let results: { passed: number; total: number } | undefined;
    try {
      // Testlar uzoq ketsa kutib o'tirmaymiz — grace oynasi 2 daqiqa
      results = await Promise.race([latest.current.testResults(), new Promise<undefined>((r) => setTimeout(() => r(undefined), 10000))]);
    } catch {
      results = undefined;
    }
    try {
      const r = await submissionApi.submit(task.submissionId, {
        code: current,
        testResults: results,
        signals: latest.current.signals(),
        reviewMethod: "ai",
        auto: true,
      });
      toast.success(r.status === "explaining" ? "Vaqt tugadi — yechim yuborildi. Endi kodingizni tushuntirib bering" : "Vaqt tugadi — yechimingiz avtomatik AI tekshiruviga yuborildi");
      onSubmitted();
    } catch (err) {
      if (errorCode(err) === "AUTO_SUBMITTED") {
        toast.success("Vaqt tugadi — oxirgi saqlangan yechimingiz avtomatik yuborildi");
        onSubmitted();
      } else {
        toast.error(errorMessage(err, "Yechimni avtomatik yuborib bo'lmadi"));
        onExpired();
      }
    } finally {
      setSending(false);
    }
  }, [task.sandbox, task.submissionId, guest, onExpired, onSubmitted, toast]);

  return { onTimeUp, autoSending: sending };
}

/** Ctrl/Cmd + Enter — tekshirish */
export function useRunShortcut(run: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [run]);
}

