import { HiOutlineCheckCircle, HiOutlineClipboardDocumentList, HiOutlineUserGroup, HiOutlineUserPlus } from "react-icons/hi2";
import { challengeApi } from "../../api/api";
import type { ChallengeAdminStats, DecisionLevel } from "../../types/type";
import { useCachedQuery } from "../../hooks/useCachedQuery";
import { formatDate, formatPrice } from "../../lib/format";
import { Badge, Card, CardHeader, ErrorState, PageHeader, PageLoader, StatCard, Table, cx } from "../../components/ui";

const LEVEL: Record<DecisionLevel, { label: string; cls: string; dot: string }> = {
  good: { label: "Yaxshi", cls: "bg-emerald-50 border-emerald-200 text-emerald-800", dot: "bg-emerald-500" },
  medium: { label: "O'rtacha", cls: "bg-amber-50 border-amber-200 text-amber-800", dot: "bg-amber-500" },
  bad: { label: "Yomon", cls: "bg-rose-50 border-rose-200 text-rose-700", dot: "bg-rose-500" },
};
const HELPFUL: Record<string, string> = { yes: "Ha", partly: "Qisman", no: "Yo'q" };
const PAY: Record<string, string> = { yes: "Ha", maybe: "Balki", no: "Yo'q" };

/** Superadmin: challenge davomida kunlik kuzatuv va 28–30-dekabr qaror paneli (3 ko'rsatkich) */
export default function SuperadminChallenge() {
  const q = useCachedQuery<ChallengeAdminStats>("admin:challenge", challengeApi.adminStats, { staleTime: 20_000 });
  if (q.loading) return <PageLoader label="Challenge statistikasi..." />;
  if (q.error || !q.data) return <ErrorState message={q.error || "Ma'lumot yo'q"} onRetry={q.refetch} />;
  const s = q.data;
  const v = LEVEL[s.decision.verdict];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={s.startAt ? `Start: ${formatDate(s.startAt)} · ${s.today === 0 ? "boshlanmagan" : s.today > s.totalDays ? "yakunlangan" : `${s.today}-kun`}` : "Challenge"}
        title="AI'siz challenge"
        subtitle="Har kuni: nechta odam boshladi va nechtasi tugatdi. Oxirida — uchta raqam bo'yicha qaror."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Ro'yxatda (waitlist)" value={s.waitlistCount} icon={<HiOutlineUserPlus />} hint="Maqsad: 50+ kishi" tone="info" />
        <StatCard label="Qo'shilganlar" value={s.joined} icon={<HiOutlineUserGroup />} tone="info" />
        <StatCard label="Boshlaganlar" value={s.startedUsers} icon={<HiOutlineClipboardDocumentList />} hint="kamida 1 kun ochgan" tone="warning" />
        <StatCard label={`${s.totalDays} kunni tugatganlar`} value={s.completedAll} icon={<HiOutlineCheckCircle />} tone="success" />
      </div>

      {/* QAROR */}
      <Card className="p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Tahlil va qaror</p>
            <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink mt-1">Uchta raqam</h2>
          </div>
          <span className={cx("inline-flex items-center gap-2 h-9 px-4 rounded-full border text-[13px] font-bold", v.cls)}>
            <span className={cx("w-2 h-2 rounded-full", v.dot)} /> Hozirgi holat: {v.label}
          </span>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          {s.decision.metrics.map((m) => {
            const l = LEVEL[m.level];
            return (
              <div key={m.key} className={cx("rounded-2xl border p-4 flex flex-col gap-1.5", l.cls)}>
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-bold">{m.label}</p>
                  <span className={cx("w-2.5 h-2.5 rounded-full", l.dot)} />
                </div>
                <p className="text-[22px] font-extrabold tracking-[-0.03em] tabular-nums">{m.value}</p>
                <p className="text-[12px] opacity-80">{m.measures}</p>
                <p className="text-[12px] opacity-80">Yaxshi natija: {m.target}</p>
              </div>
            );
          })}
        </div>
        <p className="text-[14px] text-ink-2 rounded-2xl bg-mist px-4 py-3">{s.decision.text}</p>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="overflow-hidden">
          <CardHeader title="Kunlar bo'yicha" subtitle="Har bir challenge vazifasini nechta odam ochdi va yubordi" />
          <Table head={["Kun", "Vazifa", "Boshladi", "Tugatdi", "Tushunish"]}>
            {s.perDay.map((d) => (
              <tr key={d.day}>
                <td className="px-4 py-2.5 font-semibold tabular-nums">{d.day}</td>
                <td className="px-4 py-2.5 text-ink-2 max-w-[220px] truncate">{d.title.replace(/^\d+-kun · /, "")}</td>
                <td className="px-4 py-2.5 tabular-nums">{d.started}</td>
                <td className="px-4 py-2.5 tabular-nums">
                  {d.finished}
                  {d.started ? <span className="text-muted"> ({Math.round((d.finished / d.started) * 100)}%)</span> : null}
                </td>
                <td className="px-4 py-2.5 tabular-nums">{d.avgUnderstanding ?? "—"}</td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Har kuni" subtitle="Sana bo'yicha: bugun nechta odam boshladi va nechtasi tugatdi" />
          {s.calendar.length ? (
            <Table head={["Sana", "Boshladi", "Tugatdi"]}>
              {s.calendar.map((d) => (
                <tr key={d.date}>
                  <td className="px-4 py-2.5">{formatDate(d.date)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{d.started}</td>
                  <td className="px-4 py-2.5 tabular-nums">{d.finished}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className="px-5 pb-5 text-[13px] text-muted">Hali hech kim boshlamagan.</p>
          )}
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader
          title="So'rovnoma"
          subtitle={`${s.survey.total} ta javob · foyda: ha ${s.survey.helpful.yes}, qisman ${s.survey.helpful.partly}, yo'q ${s.survey.helpful.no} · to'lash: ha ${s.survey.wouldPay.yes}, balki ${s.survey.wouldPay.maybe}, yo'q ${s.survey.wouldPay.no}${s.survey.avgPrice ? ` · o'rtacha narx ${formatPrice(s.survey.avgPrice)}` : ""}`}
        />
        {s.survey.answers.length ? (
          <Table head={["Ishtirokchi", "Foyda", "To'lash", "Narx", "Eng qiyini / izoh"]}>
            {s.survey.answers.map((a, i) => (
              <tr key={i}>
                <td className="px-4 py-2.5 font-medium">{a.name}</td>
                <td className="px-4 py-2.5">
                  <Badge tone={a.helpful === "yes" ? "success" : a.helpful === "no" ? "danger" : "warning"}>{HELPFUL[a.helpful]}</Badge>
                </td>
                <td className="px-4 py-2.5">
                  <Badge tone={a.wouldPay === "yes" ? "success" : a.wouldPay === "no" ? "danger" : "warning"}>{PAY[a.wouldPay]}</Badge>
                </td>
                <td className="px-4 py-2.5 tabular-nums">{a.price ? formatPrice(a.price) : "—"}</td>
                <td className="px-4 py-2.5 text-ink-2 max-w-md">{[a.hardest, a.comment].filter(Boolean).join(" · ") || "—"}</td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="px-5 pb-5 text-[13px] text-muted">So'rovnoma challenge tugagach yoki 14 kunni bajargan talabaga ko'rsatiladi.</p>
        )}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Waitlist" subtitle={`${s.waitlistCount} kishi · oxirgi 300 tasi`} />
        {s.waitlist.length ? (
          <Table head={["Ism", "Aloqa", "Manba", "Qo'shildimi", "Sana"]}>
            {s.waitlist.map((w) => (
              <tr key={w.contact}>
                <td className="px-4 py-2.5 font-medium">{w.name}</td>
                <td className="px-4 py-2.5 font-mono text-[13px]">{w.contact}</td>
                <td className="px-4 py-2.5 text-muted">{w.source || "—"}</td>
                <td className="px-4 py-2.5">{w.joined ? <Badge tone="success">Ha</Badge> : <span className="text-muted">—</span>}</td>
                <td className="px-4 py-2.5 text-muted">{formatDate(w.at, true)}</td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="px-5 pb-5 text-[13px] text-muted">Hali hech kim yozilmagan. Havola: /challenge</p>
        )}
      </Card>
    </div>
  );
}
