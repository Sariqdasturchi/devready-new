import { useCallback, useEffect, useState } from "react";
import { HiOutlineAcademicCap, HiOutlineCheckCircle, HiOutlineFire, HiOutlineTrophy } from "react-icons/hi2";
import { challengeApi, errorMessage } from "../../api/api";
import type { ChallengeInfo, ChallengeRow } from "../../types/type";
import { getStoredUser } from "../../lib/auth";
import { formatDate } from "../../lib/format";
import { Button, Card, ErrorState, PageHeader, PageLoader } from "../../components/ui";
import { useToast } from "../../components/ui/toast";
import { ChallengeBoard, ChallengeCountdown, DaysGrid, MiniStat, SurveyCard, TodayCta } from "../../components/challenge/ChallengeParts";

/** Talaba kabineti: 14 kunlik AI'siz challenge — kunlar, natijalarim, reyting va yakuniy so'rovnoma */
export default function UserChallenge() {
  const toast = useToast();
  const me = getStoredUser();
  const [info, setInfo] = useState<ChallengeInfo | null>(null);
  const [board, setBoard] = useState<ChallengeRow[]>([]);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  const load = useCallback(async () => {
    try {
      const [i, b] = await Promise.all([challengeApi.info(), challengeApi.leaderboard(50)]);
      setInfo(i);
      setBoard(b);
      setOffset(new Date(i.serverTime).getTime() - Date.now());
      setError("");
    } catch (err) {
      setError(errorMessage(err, "Challenge ma'lumotlarini yuklab bo'lmadi"));
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const join = async () => {
    setJoining(true);
    try {
      setInfo(await challengeApi.join());
      toast.success("Qo'shildingiz! Har kuni 08:00 da bugungi vazifa haqida eslatma keladi");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setJoining(false);
    }
  };

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!info) return <PageLoader label="Challenge yuklanmoqda..." />;
  if (!info.totalDays)
    return (
      <div className="flex flex-col gap-6">
        <PageHeader eyebrow="AI'siz challenge" title="Tez orada" subtitle="14 kunlik challenge vazifalari hali e'lon qilinmagan." />
      </div>
    );

  const todayDay = info.days.find((d) => d.day === info.today && !d.locked && d.id);
  const nextLocked = info.days.find((d) => d.locked && d.unlockDate);
  const showSurvey = !!info.me?.joined && !info.me.surveyDone && (info.status === "finished" || info.me.completed >= info.totalDays);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={info.startAt ? `${formatDate(info.startAt)} — ${formatDate(info.endAt)}` : "AI'siz challenge"}
        title={
          <>
            14 kun AI'siz. <span className="tone-2">{info.status === "upcoming" ? "Tez orada." : info.status === "running" ? `${info.today}-kun.` : "Yakunlandi."}</span>
          </>
        }
        subtitle="Har kuni bitta vazifa: taymer, nusxa qo'yish o'chirilgan, yuborgach kodingizni tushuntirasiz. Reyting — tushunish bali va streak."
        actions={info.me?.joined && todayDay && !todayDay.my ? <TodayCta day={todayDay} /> : undefined}
      />

      {!info.me?.joined && info.status !== "finished" && (
        <Card className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-brand/30 relative overflow-hidden">
          <span className="brand-glow pointer-events-none absolute -right-20 -top-20 w-72 h-72" aria-hidden />
          <div className="relative">
            <h2 className="text-lg font-extrabold text-ink">Challenge'ga qo'shiling</h2>
            <p className="text-[14px] text-ink-2 mt-1 max-w-xl">
              {info.participants} kishi qatnashmoqda. Qo'shilsangiz, har kuni ertalab Telegram'da bugungi vazifa keladi va reytingda ko'rinasiz. Challenge kunlari tarif
              limitiga kirmaydi.
            </p>
          </div>
          <Button size="lg" onClick={join} loading={joining} className="relative shrink-0">
            Qatnashish
          </Button>
        </Card>
      )}

      {info.me?.joined && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <MiniStat label="Streak" value={`${info.me.streak} kun`} icon={<HiOutlineFire className={info.me.streak ? "flicker" : undefined} />} tone="orange" />
          <MiniStat label="Bajarilgan" value={`${info.me.completed}/${info.totalDays}`} icon={<HiOutlineCheckCircle />} tone="emerald" />
          <MiniStat label="O'rtacha tushunish" value={info.me.avgUnderstanding ?? "—"} icon={<HiOutlineAcademicCap />} />
          <MiniStat label="Reytingdagi o'rnim" value={info.me.rank ? `#${info.me.rank}` : "—"} icon={<HiOutlineTrophy />} />
        </div>
      )}

      {showSurvey && <SurveyCard onDone={load} />}

      {info.status === "upcoming" && info.startAt && (
        <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[14px] text-ink-2">1-kun ochilishigacha</p>
          <ChallengeCountdown to={info.startAt} offset={offset} className="text-2xl font-extrabold text-ink" />
        </Card>
      )}
      {info.status === "running" && todayDay?.my && nextLocked?.unlockDate && (
        <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[14px] text-ink-2">Bugungi vazifa bajarildi. {nextLocked.day}-kun ochilishigacha:</p>
          <ChallengeCountdown to={nextLocked.unlockDate} offset={offset} className="text-xl font-extrabold text-ink" />
        </Card>
      )}

      <Card className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-[16px] font-bold text-ink">Kunlar</h2>
          <span className="text-[12px] text-muted">yangi kun har kuni 08:00 da ochiladi</span>
        </div>
        <DaysGrid days={info.days} today={info.today} linkable={!!info.me?.joined || info.status !== "upcoming"} />
      </Card>

      <Card className="overflow-hidden">
        <div className="px-5 pt-5 pb-3 flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-ink inline-flex items-center gap-2">
            <HiOutlineTrophy className="text-amber-500" /> Reyting
          </h2>
          <span className="text-[12px] text-muted">ball = tushunish bali yig'indisi + har ketma-ket kun uchun 20</span>
        </div>
        <ChallengeBoard rows={board} meId={me?._id} />
      </Card>
    </div>
  );
}
