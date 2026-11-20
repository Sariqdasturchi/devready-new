import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const readSizes = (key: string, fallback: number[]) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    if (Array.isArray(v) && v.length === fallback.length && v.every((n) => typeof n === "number" && n > 0)) {
      const sum = v.reduce((a, b) => a + b, 0);
      return v.map((n) => (n / sum) * 100);
    }
  } catch {
    // saqlanmagan yoki buzilgan — standart o'lcham
  }
  return fallback;
};
const saveSizes = (key: string, v: number[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(v.map((n) => Math.round(n * 10) / 10)));
  } catch {
    // brauzer xotirasi yopiq — o'lcham faqat shu sessiyada qoladi
  }
};

/** Sudrash paytida iframe (natija oynasi) sichqoncha harakatini "yutib" qo'ymasligi uchun butun ekranni yopuvchi qatlam */
function DragShield({ axis }: { axis: "x" | "y" }) {
  return createPortal(<div className={cx("fixed inset-0 z-[100] select-none", axis === "x" ? "cursor-col-resize" : "cursor-row-resize")} />, document.body);
}

/** Ikkita panel orasidagi tutqich: sichqoncha/sensor bilan sudraladi, klaviatura strelkalari bilan siljiydi, ikki marta bosilsa — standart o'lcham */
function Handle({
  axis,
  label,
  onDrag,
  onKey,
  onReset,
  onEnd,
  className,
}: {
  axis: "x" | "y";
  label: string;
  onDrag: (clientPos: number) => void;
  onKey: (deltaPct: number) => void;
  onReset: () => void;
  onEnd: () => void;
  className?: string;
}) {
  const [dragging, setDragging] = useState(false);
  return (
    <div
      role="separator"
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      aria-label={label}
      tabIndex={0}
      title="Sudrang — o'lchamni o'zgartirish · ikki marta bosing — standart"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        setDragging(true);
      }}
      onPointerMove={(e) => dragging && onDrag(axis === "x" ? e.clientX : e.clientY)}
      onPointerUp={() => {
        if (!dragging) return;
        setDragging(false);
        onEnd();
      }}
      onPointerCancel={() => setDragging(false)}
      onDoubleClick={onReset}
      onKeyDown={(e) => {
        const back = axis === "x" ? "ArrowLeft" : "ArrowUp";
        const fwd = axis === "x" ? "ArrowRight" : "ArrowDown";
        if (e.key === back || e.key === fwd) {
          e.preventDefault();
          onKey((e.key === fwd ? 1 : -1) * (e.shiftKey ? 10 : 2));
        }
      }}
      className={cx(
        "group relative z-10 shrink-0 touch-none outline-none",
        axis === "x" ? "w-0 cursor-col-resize" : "h-0 cursor-row-resize",
        className,
      )}
    >
      {/* Ko'rinmas keng ushlash zonasi */}
      <span className={cx("absolute", axis === "x" ? "inset-y-0 -left-1.5 -right-1.5" : "inset-x-0 -top-1.5 -bottom-1.5")} />
      {/* Ko'rinadigan chiziq: hover/sudrash/focus paytida ko'k */}
      <span
        className={cx(
          "pointer-events-none absolute bg-line transition-colors group-hover:bg-brand group-focus-visible:bg-brand",
          axis === "x" ? "inset-y-0 -left-px w-px group-hover:w-[3px] group-hover:-left-[1.5px]" : "inset-x-0 -top-px h-px group-hover:h-[3px] group-hover:-top-[1.5px]",
          dragging && (axis === "x" ? "!bg-brand !w-[3px] !-left-[1.5px]" : "!bg-brand !h-[3px] !-top-[1.5px]"),
        )}
      />
      {dragging && <DragShield axis={axis} />}
    </div>
  );
}

/**
 * Muharrirning 3 ta paneli (Shartlar | Kod | Natija) — katta ekranda tutqichlarni sudrab istalgan o'lchamga keltiriladi.
 * O'lcham brauzerda saqlanadi (`storageKey`). Kichik ekranda (lg dan past) panellar bittadan ko'rinadi — `mobileActive`.
 */
export function ResizablePanes({
  storageKey,
  defaults,
  minPx = 240,
  panes,
  mobileActive,
}: {
  storageKey: string;
  /** Foizlarda, yig'indisi 100 */
  defaults: number[];
  minPx?: number;
  panes: { key: string; label: string; node: ReactNode }[];
  mobileActive: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState(() => readSizes(storageKey, defaults));
  const sizesRef = useRef(sizes);
  useEffect(() => {
    sizesRef.current = sizes;
  }, [sizes]);

  const minPct = useCallback(() => {
    const w = ref.current?.clientWidth || 1200;
    return Math.min((minPx / w) * 100, 100 / panes.length - 1);
  }, [minPx, panes.length]);

  /** i va i+1 panellar orasidagi chegarani `boundaryPct` ga ko'chiradi (boshqa panellar o'zgarmaydi) */
  const moveBoundary = useCallback(
    (i: number, boundaryPct: number) => {
      setSizes((prev) => {
        const before = prev.slice(0, i).reduce((a, b) => a + b, 0);
        const pair = prev[i] + prev[i + 1];
        const min = minPct();
        const left = Math.min(Math.max(boundaryPct - before, min), pair - min);
        const next = [...prev];
        next[i] = left;
        next[i + 1] = pair - left;
        return next;
      });
    },
    [minPct],
  );

  const persist = () => saveSizes(storageKey, sizesRef.current);

  return (
    <div ref={ref} className="flex-1 min-h-0 lg:flex">
      {panes.map((p, i) => (
        <div key={p.key} className="contents">
          <section
            style={{ "--w": `${sizes[i]}%`, animationDelay: `${60 * (i + 1)}ms` } as CSSProperties}
            className={cx("pane-in h-full min-h-0 min-w-0 bg-surface lg:flex-none lg:w-(--w)", mobileActive === p.key ? "block" : "hidden lg:block")}
          >
            {p.node}
          </section>
          {i < panes.length - 1 && (
            <Handle
              axis="x"
              label={`${p.label} va ${panes[i + 1].label} panellari o'lchami`}
              className="hidden lg:block"
              onDrag={(x) => {
                const r = ref.current?.getBoundingClientRect();
                if (r) moveBoundary(i, ((x - r.left) / r.width) * 100);
              }}
              onKey={(d) => {
                const before = sizesRef.current.slice(0, i + 1).reduce((a, b) => a + b, 0);
                moveBoundary(i, before + d);
                setTimeout(persist);
              }}
              onReset={() => {
                setSizes(defaults);
                saveSizes(storageKey, defaults);
              }}
              onEnd={persist}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Pastki panel (Konsol / Testlar): tepasidagi tutqichni sudrab balandligi o'zgartiriladi.
 * Balandlik ota-blokka nisbatan foizda saqlanadi.
 */
export function BottomResizable({ storageKey, defaultPct, className, children }: { storageKey: string; defaultPct: number; className?: string; children: ReactNode }) {
  const [pct, setPct] = useState(() => readSizes(storageKey, [defaultPct, 100 - defaultPct])[0]);
  const pctRef = useRef(pct);
  useEffect(() => {
    pctRef.current = pct;
  }, [pct]);
  const ref = useRef<HTMLDivElement>(null);

  const clamp = useCallback((v: number) => {
    const h = ref.current?.parentElement?.clientHeight || 600;
    const min = (110 / h) * 100;
    return Math.min(Math.max(v, min), 100 - min);
  }, []);
  const save = () => saveSizes(storageKey, [pctRef.current, 100 - pctRef.current]);

  // Oyna kichrayganda chegaradan chiqib ketmasin
  useEffect(() => {
    const onResize = () => setPct((p) => clamp(p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clamp]);

  return (
    <>
      <Handle
        axis="y"
        label="Pastki panel balandligi"
        onDrag={(y) => {
          const parent = ref.current?.parentElement?.getBoundingClientRect();
          if (parent) setPct(clamp(((parent.bottom - y) / parent.height) * 100));
        }}
        onKey={(d) => {
          setPct((p) => clamp(p - d));
          setTimeout(save);
        }}
        onReset={() => {
          setPct(defaultPct);
          saveSizes(storageKey, [defaultPct, 100 - defaultPct]);
        }}
        onEnd={save}
      />
      <div ref={ref} style={{ height: `${pct}%` }} className={cx("min-h-0 shrink-0", className)}>
        {children}
      </div>
    </>
  );
}
