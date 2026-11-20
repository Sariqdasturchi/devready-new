import { Link } from "react-router-dom";
import type { Plan } from "../../../types/type";
import { formatPrice } from "../../../lib/format";
import { isTopPlan, planAudience, planLines, pricePerTask } from "../../../lib/plans";
import { getStoredUser, getToken } from "../../../lib/auth";

function Mark({ ok, inverted }: { ok: boolean; inverted: boolean }) {
  return ok ? (
    <svg viewBox="0 0 16 16" className={`w-4 h-4 shrink-0 mt-1 ${inverted ? "text-brand-on" : "text-brand"}`} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" className={`w-4 h-4 shrink-0 mt-1 ${inverted ? "text-white/30" : "text-line"}`} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 8h8" />
    </svg>
  );
}

/** Tarif kartasi — ommabop tarif ko'k gradient bilan ajralib turadi. */
export default function PricingHomeCard({ plan, all = [plan] }: { plan: Plan; all?: Plan[] }) {
  const dark = !!plan.isPopular;
  const top = isTopPlan(plan, all);
  const loggedInUser = getToken() && getStoredUser()?.role === "user";
  const target = loggedInUser ? "/dashboard/plans" : "/register";
  const perTask = pricePerTask(plan);
  const sub = dark ? "text-white/75" : "text-muted";

  return (
    <div
      className={`w-full rounded-[24px] p-7 sm:p-8 flex flex-col card-hover ${
        dark
          ? "brand-gradient text-white shadow-[0_28px_70px_-24px_rgba(37, 99, 235,0.55)]"
          : "bg-surface border border-line/80 text-ink apple-shadow"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-bold tracking-[-0.02em]">{plan.name}</h3>
        {dark ? (
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[12px] font-semibold text-white">Tavsiya etiladi</span>
        ) : top ? (
          <span className="px-2.5 py-0.5 rounded-full bg-brand-tint text-[12px] font-semibold text-brand">Eng to'liq</span>
        ) : null}
      </div>
      <p className={`mt-2.5 text-[15px] leading-relaxed ${sub}`}>{planAudience(plan, all)}</p>
      <p className="mt-7 flex items-baseline gap-2 flex-wrap">
        <span className="text-4xl font-extrabold tracking-[-0.04em] tabular-nums">
          {plan.price ? formatPrice(plan.price).replace(" so'm", "") : "0"}
        </span>
        <span className={`text-[15px] ${sub}`}>{plan.price ? `so'm / ${plan.duration} kun` : "so'm, doimiy"}</span>
      </p>
      <p className={`mt-1 text-[13px] ${sub}`}>{perTask || (plan.price ? "Task soni cheklanmagan" : "Karta talab qilinmaydi")}</p>
      <ul className="mt-7 flex flex-col gap-3 flex-1">
        {planLines(plan).map((f) => (
          <li key={f.text} className={`flex gap-3 text-[15px] ${f.included ? (dark ? "text-white/90" : "text-ink-2") : dark ? "text-white/45" : "text-muted/70"}`}>
            <Mark ok={f.included} inverted={dark} />
            {f.text}
          </li>
        ))}
      </ul>
      <Link
        to={target}
        className={`mt-10 h-12 inline-flex items-center justify-center rounded-full text-[15px] font-semibold transition-all duration-200 active:scale-[0.98] ${
          dark
            ? "bg-white text-brand-700 hover:bg-white/95 shadow-sm"
            : plan.price
              ? "brand-gradient text-white hover:opacity-95 shadow-[0_8px_20px_-8px_rgba(37, 99, 235,0.5)]"
              : "border border-line bg-paper hover:border-brand/50 text-ink"
        }`}
      >
        {plan.price ? `${plan.name} tarifini tanlash` : "Bepul boshlash"}
      </Link>
    </div>
  );
}
