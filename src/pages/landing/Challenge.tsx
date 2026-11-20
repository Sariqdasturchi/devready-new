import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineArrowRight, HiOutlineChatBubbleLeftRight, HiOutlineClock, HiOutlineCodeBracket, HiOutlineNoSymbol, HiOutlineTrophy } from "react-icons/hi2";
import { challengeApi, errorMessage } from "../../api/api";
import type { ChallengeInfo, ChallengeRow } from "../../types/type";
import { getStoredUser, getToken } from "../../lib/auth";
import { formatDate } from "../../lib/format";
import { Button, Card, PageLoader } from "../../components/ui";
import { useToast } from "../../components/ui/toast";
import Reveal from "../../components/Reveal";
import Seo from "../../components/Seo";
import { ChallengeBoard, ChallengeCountdown, DaysGrid, WaitlistForm } from "../../components/challenge/ChallengeParts";

const RULES = [
  { icon: HiOutlineClock, title: "Har kuni 1 vazifa, 15–30 daqiqa", text: "Ertalab 08:00 da yangi kun ochiladi. Closure'dan LRU cache'gacha — intervyuda so'raladigan mavzular." },
  { icon: HiOutlineNoSymbol, title: "AI'siz rejim", text: "Muharrirga nusxa qo'yib bo'lmaydi, taymer ketadi. Faqat siz va kodingiz — xuddi suhbatdagidek." },
  { icon: HiOutlineChatBubbleLeftRight, title: "Kodingni tushuntir", text: "Yuborgach AI kodingiz bo'yicha 3 ta savol beradi. Javoblaringizdan tushunish bali chiqadi." },
  { icon: HiOutlineTrophy, title: "Reyting va sovrin", text: "Ball = tushunish bali + ketma-ket kunlar (streak). Top-3 ga sovrin, 5–10 kishi bilan mini mock intervyu." },
];

const FLOW = ["Task", "Muharrir", "Tushuntir", "Natija"];

export default function ChallengePage() {
  const toast = useToast();
  const navigate = useNavigate();
  const user = getToken() ? getStoredUser() : null;
  const [info, setInfo] = useState<ChallengeInfo | null>(null);
  const [board, setBoard] = useState<ChallengeRow[]>([]);
  const [offset, setOffset] = useState(0);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    challengeApi
      .info()
      .then((r) => {
        setInfo(r);
        setOffset(new Date(r.serverTime).getTime() - Date.now());
      })
      .catch(() => setInfo(null));
    challengeApi.leaderboard(10).then(setBoard).catch(() => undefined);
  }, []);

  const join = async () => {
    if (!user) return navigate("/register?source=challenge");
    if (user.role !== "user") return toast.info("Challenge talabalar uchun");
    setJoining(true);
    try {
      await challengeApi.join();
      toast.success("Challenge'ga qo'shildingiz! Har kuni ertalab eslatma keladi");
      navigate("/dashboard/challenge");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setJoining(false);
    }
  };

  if (!info) return <PageLoader />;
  const status = info.status;

  return (
    <main>
      <Seo title="AI'siz 14 kunlik challenge" description="14 kun davomida har kuni bitta vazifa: AI'siz kod yozing, kodingizni tushuntiring va intervyuga tayyorlaning." />
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 dot-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,#000_30%,transparent_75%)]" aria-hidden />
        <span className="brand-glow glow-pulse pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[40rem] h-[30rem]" aria-hidden />
        <div className="relative max-w-5xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-16 text-center flex flex-col items-center">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-line shadow-soft text-xs font-semibold text-ink-2 mb-7 rise">
            <span className="relative flex w-2 h-2">
              <span className="absolute inset-0 rounded-full bg-brand animate-ping opacity-60" />
              <span className="relative w-2 h-2 rounded-full bg-brand" />
            </span>
            {info.startAt ? `${formatDate(info.startAt)} — ${formatDate(info.endAt)}` : "Tez orada"}
          </span>
          <h1 className="text-[42px] leading-[1.03] sm:text-6xl lg:text-[72px] font-extrabold tracking-[-0.045em] text-ink text-balance rise">
            AI'siz 14 kun. <span className="tone-2">Intervyuda yiqilmaslik uchun.</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-ink-2 max-w-2xl rise [animation-delay:80ms]">
            AI'dan ko'chirib, asoslarni bilmay qolish oson. 14 kun davomida har kuni bitta vazifani o'zingiz yozasiz va kodingizni tushuntirib berasiz — xuddi texnik
            suhbatdagidek.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 rise [animation-delay:140ms]">
            {status === "upcoming" && info.startAt && (
              <p className="text-[14px] text-muted">
                Startgacha: <ChallengeCountdown to={info.startAt} offset={offset} className="text-ink font-semibold" />
              </p>
            )}
            {status === "running" && <p className="text-[14px] text-brand font-semibold">{info.today}-kun davom etmoqda — hali qo'shilish mumkin</p>}
            {status === "finished" && <p className="text-[14px] text-muted">Challenge yakunlandi. Natijalar va g'oliblar quyida.</p>}

            {status !== "finished" &&
              (user ? (
                <Button size="lg" onClick={join} loading={joining}>
                  Qatnashish <HiOutlineArrowRight size={18} />
                </Button>
              ) : (
                <div className="w-full max-w-xl flex flex-col gap-3">
                  <WaitlistForm source="challenge-page" onDone={(count) => setInfo((i) => (i ? { ...i, waitlist: count } : i))} />
                  <p className="text-[13px] text-muted">
                    yoki{" "}
                    <Link to="/register?source=challenge" className="font-semibold text-brand hover:underline">
                      hoziroq ro'yxatdan o'ting
                    </Link>{" "}
                    — start kuni kabinetingizda ochiladi
                  </p>
                </div>
              ))}
            <p className="text-[13px] text-muted">
              <b className="text-ink tabular-nums">{info.participants}</b> ishtirokchi · <b className="text-ink tabular-nums">{info.waitlist}</b> kishi ro'yxatda
            </p>
          </div>
        </div>
      </section>

      {/* OQIM */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pb-6">
        <Reveal>
          <ol className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {FLOW.map((s, i) => (
              <li key={s} className="reveal-item flex items-center gap-2 sm:gap-3" style={{ "--d": `${i * 120}ms` } as React.CSSProperties}>
                <span className="h-10 px-4 inline-flex items-center gap-2 rounded-full bg-surface border border-line shadow-soft text-[14px] font-semibold text-ink">
                  <span className="w-6 h-6 rounded-full bg-night text-white text-[12px] flex items-center justify-center">{i + 1}</span>
                  {s}
                </span>
                {i < FLOW.length - 1 && <HiOutlineArrowRight className="text-muted" />}
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* QOIDALAR */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RULES.map((r, i) => (
            <Reveal key={r.title} delay={i * 70}>
              <Card className="p-5 h-full lift">
                <span className="w-11 h-11 rounded-2xl bg-brand-tint text-brand flex items-center justify-center">
                  <r.icon size={22} />
                </span>
                <h3 className="mt-4 text-[16px] font-bold tracking-[-0.015em] text-ink">{r.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{r.text}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* KUNLAR */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-16">
        <Reveal>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Dastur</span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.04em] text-ink">14 kun — 14 mavzu</h2>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[13px] text-muted">
              <HiOutlineCodeBracket /> JavaScript · Node · SQL · HTTP
            </span>
          </div>
          <DaysGrid days={info.days} today={info.today} linkable={false} />
        </Reveal>
      </section>

      {/* REYTING */}
      {board.length > 0 && (
        <section className="max-w-3xl mx-auto px-5 sm:px-8 pb-20">
          <Reveal>
            <Card className="overflow-hidden">
              <div className="px-5 pt-5 pb-3 flex items-center justify-between">
                <h2 className="text-[17px] font-bold text-ink inline-flex items-center gap-2">
                  <HiOutlineTrophy className="text-amber-500" /> Reyting
                </h2>
                <span className="text-[12px] text-muted">tushunish bali + streak</span>
              </div>
              <ChallengeBoard rows={board} compact />
            </Card>
          </Reveal>
        </section>
      )}
    </main>
  );
}
