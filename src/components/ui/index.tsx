import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { HiOutlineXMark } from "react-icons/hi2";
import { STATUS, TONE_CLASS, type Tone } from "../../lib/constants";
import type { TaskStatus } from "../../types/type";
import { initials, mediaUrl } from "../../lib/format";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// ─── Button ──────────────────────────────────────────────────────────────
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
const BUTTON: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-deep hover:-translate-y-px shadow-[0_8px_20px_-10px_rgba(37, 99, 235,0.65)] hover:shadow-[0_12px_26px_-10px_rgba(37, 99, 235,0.7)]",
  secondary: "bg-brand-tint text-brand hover:bg-brand-100",
  outline: "border border-line text-ink hover:border-ink-2 hover:-translate-y-px bg-surface shadow-soft",
  ghost: "text-ink-2 hover:bg-mist hover:text-ink",
  danger: "bg-surface text-rose-600 border border-rose-200 hover:bg-rose-50",
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  className,
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md" | "lg"; loading?: boolean }) {
  const sizes = { sm: "h-8 px-3 text-[13px]", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-[15px]" };
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        sizes[size],
        BUTTON[variant],
        className,
      )}
    >
      {loading && <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />}
      {children}
    </button>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────
export function Card({
  className,
  children,
  interactive,
  ...rest
}: { className?: string; children: ReactNode; /** hover'da ko'tariladi (bosiladigan karta) */ interactive?: boolean } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={cx(
        "rounded-[20px] border border-line bg-surface shadow-soft transition-[border-color,box-shadow,transform] duration-300",
        interactive && "lift cursor-pointer",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 px-5 pt-5 pb-3">
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
        {subtitle && <p className="text-[13px] text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ─── Badges ──────────────────────────────────────────────────────────────
export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[12px] font-medium whitespace-nowrap", TONE_CLASS[tone], className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status, reviewMethod }: { status: TaskStatus; reviewMethod?: string | null }) {
  const cfg = STATUS[status] || STATUS.not_started;
  const label = status === "under_review" && reviewMethod === "teacher" ? "O'qituvchi tekshirmoqda" : cfg.label;
  return <Badge tone={cfg.tone}>{label}</Badge>;
}

// ─── States ──────────────────────────────────────────────────────────────
export function Spinner({ className }: { className?: string }) {
  return <span className={cx("inline-block w-8 h-8 border-[3px] border-brand-tint border-t-brand rounded-full animate-spin", className)} />;
}

export function PageLoader({ label = "Yuklanmoqda..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[320px] gap-4 fade-in" role="status">
      <span className="flex items-center gap-1.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="loader-dot w-2.5 h-2.5 rounded-full bg-brand" style={{ animationDelay: `${i * 0.14}s` }} />
        ))}
      </span>
      <p className="text-[13px] text-muted">{label}</p>
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 gap-2">
      {icon && <div className="pop w-16 h-16 rounded-full bg-brand-tint text-brand flex items-center justify-center text-[28px] mb-2">{icon}</div>}
      <p className="text-[15px] font-semibold text-ink">{title}</p>
      {text && <p className="text-sm text-muted max-w-sm">{text}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card className="p-8 text-center max-w-md mx-auto mt-10">
      <p className="text-[15px] text-ink mb-4">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Qayta urinish
        </Button>
      )}
    </Card>
  );
}

export function Alert({ tone = "info", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <div className={cx("rounded-2xl border px-4 py-3 text-[13px] leading-relaxed", TONE_CLASS[tone], className)}>{children}</div>;
}

// ─── Page header ─────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions, eyebrow }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
      <div className="min-w-0">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand mb-2">{eyebrow}</p>}
        <h1 className="text-[26px] sm:text-[32px] font-extrabold text-ink tracking-[-0.035em] leading-tight">{title}</h1>
        {subtitle && <p className="text-[15px] text-muted mt-1.5 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

// ─── Stat card ───────────────────────────────────────────────────────────
/** Sonni 0 dan qiymatigacha silliq sanaydi (reduced-motion'da darhol) */
function useCountUp(target: number, ms = 700) {
  const [v, setV] = useState(target);
  const from = useRef(0);
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      from.current = target;
      setV(target);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      setV(a + (target - a) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

function CountUp({ value }: { value: number }) {
  const v = useCountUp(value);
  const decimals = Number.isInteger(value) ? 0 : 1;
  return <>{v.toLocaleString("ru-RU", { maximumFractionDigits: decimals, minimumFractionDigits: decimals }).replace(/,/g, " ").replace(/\u00a0/g, " ")}</>;
}

const STAT_TINT: Record<Tone, string> = {
  success: "bg-brand-tint text-brand",
  info: "bg-brand-tint text-brand",
  violet: "bg-brand-tint text-brand",
  warning: "bg-amber-50 text-amber-600",
  danger: "bg-rose-50 text-rose-600",
  neutral: "bg-mist text-ink-2",
};

export function StatCard({ label, value, hint, icon, tone = "success" }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; tone?: Tone }) {
  return (
    <Card className="p-4 sm:p-5 lift">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] text-muted">{label}</p>
          <p className="text-[28px] font-extrabold text-ink mt-2 leading-none tracking-[-0.035em] tabular-nums">
            {typeof value === "number" && Number.isFinite(value) ? <CountUp value={value} /> : value}
          </p>
          {hint && <p className="text-[13px] text-muted mt-2">{hint}</p>}
        </div>
        {icon && <div className={cx("w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0 pop", STAT_TINT[tone] || STAT_TINT.neutral)}>{icon}</div>}
      </div>
    </Card>
  );
}

// ─── Tabs (segment) ──────────────────────────────────────────────────────
export function Tabs<T extends string>({
  value,
  onChange,
  items,
}: {
  value: T;
  onChange: (v: T) => void;
  items: { value: T; label: ReactNode; count?: number }[];
}) {
  // Faol tab ostidagi "pill" sirpanib o'tadi (o'lchab joylashtiriladi)
  const list = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const root = list.current;
    if (!root) return;
    const measure = () => {
      const el = root.querySelector<HTMLElement>('[aria-selected="true"]');
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [value, items.length]);
  return (
    <div ref={list} role="tablist" className="relative flex gap-1 p-1 rounded-full bg-mist border border-line w-fit max-w-full overflow-x-auto [scrollbar-width:none]">
      {pill && (
        <span
          aria-hidden
          className="absolute top-1 bottom-1 rounded-full bg-surface shadow-[0_1px_2px_rgba(7,10,19,0.08),0_0_0_1px_var(--color-line)] transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ left: pill.left, width: pill.width }}
        />
      )}
      {items.map((it) => (
        <button
          key={it.value}
          type="button"
          role="tab"
          aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={cx(
            "relative z-[1] h-8 px-3.5 rounded-full text-[13px] font-medium transition-colors duration-200 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap",
            value === it.value ? cx("text-ink", !pill && "bg-surface shadow-[0_1px_2px_rgba(7,10,19,0.08),0_0_0_1px_var(--color-line)]") : "text-muted hover:text-ink",
          )}
        >
          {it.label}
          {it.count !== undefined && (
            <span className={cx("text-[11px] tabular-nums", value === it.value ? "text-brand" : "text-muted")}>{it.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─── Form controls ───────────────────────────────────────────────────────
const inputBase =
  "rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[15px] text-ink placeholder:text-muted/70 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition disabled:bg-mist disabled:text-muted";

export function Field({ label, hint, error, children, className }: { label?: ReactNode; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx("flex flex-col gap-1.5", className)}>
      {label && <span className="text-[13px] font-medium text-ink">{label}</span>}
      {children}
      {error ? <span className="text-[13px] text-rose-600">{error}</span> : hint ? <span className="text-[12px] text-muted">{hint}</span> : null}
    </label>
  );
}

const widthOf = (className?: string) => (/(^|\s)w-/.test(className || "") ? "" : "w-full");

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputBase, widthOf(props.className), props.className)} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(inputBase, "w-full resize-y min-h-[90px]", props.className)} />;
}

export function Select({ children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={cx(inputBase, widthOf(props.className), "appearance-none cursor-pointer pr-9 bg-[url(\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27%3E%3Cpath d=%27M3 4.5l3 3 3-3%27 fill=%27none%27 stroke=%27%23697386%27 stroke-width=%271.5%27/%3E%3C/svg%3E\")] bg-[length:12px] bg-[right_0.85rem_center] bg-no-repeat", props.className)}>
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="inline-flex items-center gap-2.5 cursor-pointer select-none">
      <span className={cx("relative w-10 h-6 rounded-full transition-colors duration-200", checked ? "bg-brand" : "bg-line")}>
        <span className={cx("absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200", checked ? "left-5" : "left-1")} />
      </span>
      {label && <span className="text-sm text-ink">{label}</span>}
    </button>
  );
}

// ─── Modal ───────────────────────────────────────────────────────────────
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  // Yopilish animatsiyasi: open=false bo'lgach 180ms davomida oxirgi holat ko'rsatib turiladi
  const [shown, setShown] = useState(open);
  const [prevOpen, setPrevOpen] = useState(open);
  const [snapshot, setSnapshot] = useState<{ title: ReactNode; children: ReactNode; footer?: ReactNode } | null>(null);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setShown(true);
      setSnapshot(null);
    } else setSnapshot({ title, children, footer });
  }
  useEffect(() => {
    if (open || !shown) return;
    const t = setTimeout(() => setShown(false), 180);
    return () => clearTimeout(t);
  }, [open, shown]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open && !shown) return null;
  const closing = !open;
  const view = closing && snapshot ? snapshot : { title, children, footer };
  const widths = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };
  return createPortal(
    <div className={cx("fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4", closing && "pointer-events-none")}>
      <div className={cx("absolute inset-0 bg-night/50 backdrop-blur-[3px] modal-backdrop", closing && "is-closing")} onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cx(
          "relative w-full bg-surface rounded-t-[26px] sm:rounded-[26px] border border-line/60 shadow-[0_30px_80px_-20px_rgba(7,10,19,0.35)] flex flex-col max-h-[92dvh] modal-panel",
          closing && "is-closing",
          widths[size],
        )}
      >
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-line">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">{view.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-muted hover:text-ink hover:bg-mist hover:rotate-90 transition-all duration-300 cursor-pointer"
            aria-label="Yopish"
          >
            <HiOutlineXMark size={20} />
          </button>
        </div>
        <div className="px-5 sm:px-6 py-5 overflow-y-auto">{view.children}</div>
        {view.footer && <div className="px-5 sm:px-6 py-4 border-t border-line flex flex-wrap justify-end gap-2">{view.footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmModal({
  open,
  title,
  text,
  confirmLabel = "Tasdiqlash",
  danger,
  loading,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  text: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Bekor qilish
          </Button>
          <Button variant={danger ? "danger" : "primary"} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-[15px] leading-relaxed text-ink-2">{text}</div>
    </Modal>
  );
}

// ─── Avatar ──────────────────────────────────────────────────────────────
export function Avatar({ name, src, size = 36 }: { name?: string; src?: string | null; size?: number }) {
  const style = { width: size, height: size, fontSize: Math.max(10, size / 2.8) };
  const [broken, setBroken] = useState(false);
  if (src && !broken)
    return <img src={mediaUrl(src)} alt={name || ""} onError={() => setBroken(true)} style={style} className="rounded-full object-cover ring-1 ring-line shrink-0" />;
  return (
    <span style={style} className="rounded-full bg-brand-tint text-brand font-semibold flex items-center justify-center shrink-0">
      {initials(name)}
    </span>
  );
}

// ─── Table helpers ───────────────────────────────────────────────────────
export function Table({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[12px] uppercase tracking-[0.06em] text-muted border-b border-line">
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function ProgressBar({ value, max = 100, tone = "success" }: { value: number; max?: number; tone?: Tone }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const colors: Record<Tone, string> = {
    success: "bg-brand",
    warning: "bg-amber-500",
    danger: "bg-rose-500",
    info: "bg-brand-700",
    violet: "bg-brand-400",
    neutral: "bg-muted",
  };
  return (
    <div className="w-full h-1.5 rounded-full bg-mist overflow-hidden">
      <div className={cx("h-full rounded-full fill-in transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", colors[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export { cx };

// ─── Pagination ──────────────────────────────────────────────────────────
/** Sahifa raqamlari: 1 … 4 5 6 … 12 (joriy sahifa atrofida) */
function pageItems(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  if (page <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (page >= pages - 2) [pages - 3, pages - 2, pages - 1].forEach((n) => set.add(n));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

export function Pagination({ page, pages, onChange, className }: { page: number; pages: number; onChange: (p: number) => void; className?: string }) {
  if (pages <= 1) return null;
  const btn = "h-10 min-w-10 px-3 rounded-full text-[14px] font-semibold tabular-nums cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-default";
  return (
    <nav aria-label="Sahifalar" className={cx("flex flex-wrap items-center justify-center gap-1.5", className)}>
      <button type="button" className={cx(btn, "text-ink-2 hover:bg-mist")} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ← Oldingi
      </button>
      {pageItems(page, pages).map((n, i) =>
        n === "gap" ? (
          <span key={`g${i}`} className="px-1 text-muted" aria-hidden>…</span>
        ) : (
          <button
            key={n}
            type="button"
            aria-current={n === page ? "page" : undefined}
            onClick={() => onChange(n)}
            className={cx(btn, n === page ? "bg-ink text-paper" : "text-ink hover:bg-mist")}
          >
            {n}
          </button>
        ),
      )}
      <button type="button" className={cx(btn, "text-ink-2 hover:bg-mist")} disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Keyingi →
      </button>
    </nav>
  );
}
