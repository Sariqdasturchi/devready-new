import { useCallback, useEffect, useMemo, useRef } from "react";
import type { UserTask, WritingSignals } from "../../types/type";
import { useToast } from "../ui/toast";

/**
 * "AI'siz" rejim: muharrirga tashqaridan nusxa qo'yishni bloklash va yozish signallarini yig'ish.
 * Signallar mentor/admin uchun ma'lumot — avtomatik jazo emas. Hisoblagichlar shu qurilmada saqlanadi
 * (sahifa yangilansa yo'qolmaydi) va serverga qoralama bilan birga yuboriladi.
 */

/** Klaviatura pauzasi shundan uzun bo'lsa — "yozish" hisoblanmaydi */
const TYPING_GAP_MS = 5000;

export const EMPTY_SIGNALS: WritingSignals = { tabSwitches: 0, awayMs: 0, typingMs: 0, keystrokes: 0, pasteBlocked: 0, largeInserts: 0 };

const storeKey = (id: string) => `devready-signals:${id}`;

function readStored(id: string): Partial<WritingSignals> | null {
  try {
    const raw = localStorage.getItem(storeKey(id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSignals(id: string) {
  try {
    localStorage.removeItem(storeKey(id));
  } catch {
    /* e'tiborsiz */
  }
}

const KEYS = Object.keys(EMPTY_SIGNALS) as (keyof WritingSignals)[];
function maxMerge(...list: (Partial<WritingSignals> | null | undefined)[]): WritingSignals {
  const out = { ...EMPTY_SIGNALS };
  for (const s of list) {
    if (!s) continue;
    for (const k of KEYS) {
      const v = Number(s[k]);
      if (Number.isFinite(v) && v > (out[k] as number)) (out[k] as number) = v;
    }
  }
  return out;
}

/** Muharrir uchun "qo'riqchi": paste bloklash va yozish hodisalari */
export type EditorGuard = {
  blockPaste: boolean;
  onBlocked: (kind: "paste" | "drop") => void;
  onType: () => void;
  onLargeInsert: () => void;
};

export function useIntegrity(task: UserTask, guest = false) {
  const toast = useToast();
  const id = guest ? `try:${task._id}` : task.submissionId || "";
  const active = guest || (task.status === "in_progress" && !!task.submissionId);
  const signals = useRef<WritingSignals>(maxMerge(readStored(id), guest ? null : task.submission?.signals));
  const lastKey = useRef(0);
  const hiddenAt = useRef<number | null>(null);
  const lastToast = useRef(0);
  const dirty = useRef(false);

  const persist = useCallback(() => {
    if (!id || !dirty.current) return;
    dirty.current = false;
    try {
      localStorage.setItem(storeKey(id), JSON.stringify(signals.current));
    } catch {
      /* e'tiborsiz */
    }
  }, [id]);

  const bump = useCallback((k: keyof WritingSignals, by = 1) => {
    (signals.current[k] as number) += by;
    dirty.current = true;
  }, []);

  // Tab almashtirish va sahifadan tashqarida o'tgan vaqt
  useEffect(() => {
    if (!active) return;
    const onVis = () => {
      const now = Date.now();
      if (document.visibilityState === "hidden") {
        if (hiddenAt.current === null) {
          hiddenAt.current = now;
          bump("tabSwitches");
        }
      } else if (hiddenAt.current !== null) {
        bump("awayMs", now - hiddenAt.current);
        hiddenAt.current = null;
      }
      persist();
    };
    document.addEventListener("visibilitychange", onVis);
    const t = setInterval(persist, 5000);
    window.addEventListener("pagehide", persist);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", persist);
      clearInterval(t);
      persist();
    };
  }, [active, bump, persist]);

  const guard: EditorGuard = useMemo(
    () => ({
      blockPaste: !task.allowPaste,
      onBlocked: (kind) => {
        if (active) bump("pasteBlocked");
        const now = Date.now();
        if (now - lastToast.current > 4000) {
          lastToast.current = now;
          toast.info(
            kind === "drop"
              ? "Bu taskda matnni sudrab tashlash o'chirilgan — kodni o'zingiz yozing"
              : "Bu taskda tashqaridan nusxa qo'yish o'chirilgan — kodni o'zingiz yozing. Muharrir ichida nusxa olish mumkin.",
          );
        }
      },
      onType: () => {
        if (!active) return;
        const now = Date.now();
        const gap = now - lastKey.current;
        if (lastKey.current && gap < TYPING_GAP_MS) bump("typingMs", gap);
        lastKey.current = now;
        bump("keystrokes");
      },
      onLargeInsert: () => {
        if (active) bump("largeInserts");
      },
    }),
    [task.allowPaste, active, bump, toast],
  );

  /** Joriy qiymatlar (sahifa hozir yashirin bo'lsa, shu paytgacha o'tgan vaqt ham qo'shiladi) */
  const snapshot = useCallback((): WritingSignals => {
    const s = { ...signals.current };
    if (hiddenAt.current !== null) s.awayMs += Date.now() - hiddenAt.current;
    return s;
  }, []);

  const clear = useCallback(() => {
    dirty.current = false;
    if (id) clearSignals(id);
  }, [id]);

  return { guard, snapshot, clear, strict: !!task.timeLimit, blockPaste: !task.allowPaste };
}
