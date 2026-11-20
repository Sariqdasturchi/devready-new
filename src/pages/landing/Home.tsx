import { Link } from "react-router-dom";
import HeroTask from "../../components/home/HeroTask";
import TestRunDemo from "../../components/home/TestRunDemo";
import PlansGrid from "../../components/home/pricingHome/PlansGrid";
import Reveal from "../../components/Reveal";
import { ACTIVE_TRACKS } from "../../lib/constants";
import Seo from "../../components/Seo";
import { SITE_URL } from "../../lib/seo";

const STEPS = [
  {
    title: "Suhbat taskini oching",
    text: "Junior intervyularda beriladigan masalalar: closure, async, array metodlari, API, SQL. Ro'yxatdan o'tmasdan ham sinab ko'rasiz.",
  },
  {
    title: "AI'siz, taymer bilan yozing",
    text: "Muharrirda nusxa qo'yish (paste) o'chirilgan, vaqt cheklangan — xuddi live-coding suhbatdagidek. Testlar darhol natija ko'rsatadi.",
  },
  {
    title: "Kodingizni tushuntiring",
    text: "Yuborgandan keyin kodingiz bo'yicha 3 ta savol keladi: nega shunday yozdingiz, chekka holatlar, murakkablik. Suhbatchi ham aynan shuni so'raydi.",
  },
  {
    title: "Ikki ball va zaif joylar",
    text: "Kod bali va tushunish bali, qayerda zaif ekaningiz haqida aniq izoh. Xohlasangiz mentor jamoadagi hamkasbdek review qiladi.",
  },
];

const VALUES = [
  {
    title: "AI'dan ko'chirish odati yo'qoladi",
    text: "Paste o'chirilgan, tab almashtirishlar va yozish vaqti hisobga olinadi. Asoslarni o'zingiz yozib o'zlashtirasiz — suhbatda AI bo'lmaydi.",
  },
  {
    title: "Tushuntirishni mashq qilasiz",
    text: "Har bir yechimdan keyin \"kodingni tushuntir\" savollari. Intervyudagi eng qiyin qism — o'z kodini gapirib berish — oddiy odatga aylanadi.",
  },
  {
    title: "Ish beruvchiga ko'rsatadigan isbot",
    text: "Har bir qabul qilingan yechim — baho, test natijasi va izoh bilan ochiq profilingizda. Rezyumeingizga bitta havola qo'yasiz.",
  },
];


export default function Home() {
  return (
    <main>
      <Seo
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "DevReady — texnik suhbatga AI'siz tayyorlaning",
          url: SITE_URL,
          description: "Juniorlarni texnik suhbatga tayyorlaydigan platforma: suhbat tasklarini AI'siz yechish, kodni tushuntirish, mentor va AI bahosi.",
          inLanguage: "uz",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
        }}
      />

      {/* HERO — Noera uslubidagi ikki tusli sarlavha, nuqtali fon va brend nuri */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 dot-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000_30%,transparent_75%)]" aria-hidden />
        <span className="brand-glow glow-pulse pointer-events-none absolute -top-40 right-[-10%] w-[36rem] h-[36rem]" aria-hidden />
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-24 lg:pb-44 grid lg:grid-cols-[1.06fr_0.94fr] gap-14 lg:gap-10 items-center">
          <div className="rise">
            <Link
              to="/challenge"
              className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-line shadow-soft text-xs font-semibold text-ink-2 mb-7 hover:border-brand/40 hover:text-ink transition-colors"
            >
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-brand animate-ping opacity-60" />
                <span className="relative w-2 h-2 rounded-full bg-brand" />
              </span>
              14-dekabr: AI'siz 14 kunlik challenge — ro'yxatga yoziling
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
            </Link>
            <h1 className="text-[44px] leading-[1.02] sm:text-6xl lg:text-[74px] font-extrabold tracking-[-0.045em] text-ink text-balance">
              AI yozib beradi.{" "}
              <span className="tone-2">
                Suhbatda esa{" "}
                <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] dark:from-[#60A5FA] dark:to-[#38BDF8]">
                  siz
                  <span className="fill-in absolute left-0 right-0 -bottom-1 h-[5px] rounded-full bg-brand/25 [animation-delay:500ms]" aria-hidden />
                </span>{" "}
                yozasiz.
              </span>
            </h1>
            <p className="mt-6 text-lg sm:text-[19px] leading-relaxed text-ink-2 max-w-[34rem]">
              Texnik suhbatga tayyorgarlik platformasi. Intervyuda beriladigan tasklarni AI'siz, taymer bilan yechasiz, keyin kodingizni o'z
              so'zingiz bilan tushuntirasiz. Testlar, AI va mentor ikkalasini ham baholaydi.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <Link
                to="/register"
                className="h-[52px] px-7 inline-flex items-center justify-center rounded-full brand-gradient text-white text-base font-semibold hover:opacity-95 hover:-translate-y-0.5 shadow-[0_12px_28px_-10px_rgba(37, 99, 235,0.55)] active:scale-[0.98] transition-all duration-200"
              >
                Bepul boshlash
              </Link>
              <Link
                to="/tasks"
                className="h-[52px] px-7 inline-flex items-center justify-center rounded-full border border-line bg-surface text-ink text-base font-semibold hover:border-brand/40 hover:-translate-y-0.5 apple-shadow active:scale-[0.98] transition-all duration-200"
              >
                Ro'yxatdan o'tmasdan sinab ko'rish
              </Link>
            </div>
            <p className="mt-5 text-sm text-muted">Kod brauzerda ishlaydi, hech narsa o'rnatish shart emas. Free tarifda 10 ta suhbat taski.</p>
          </div>
          <div className="lg:pl-10 rise" style={{ animationDelay: "120ms" }}>
            <div className="float">
              <HeroTask />
            </div>
          </div>
        </div>
      </section>

      {/* YO'NALISHLAR */}
      <section className="border-y border-line/80 bg-surface">
        <Reveal>
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col lg:flex-row lg:items-center gap-6">
            <p className="text-[15px] text-ink-2 lg:w-64 shrink-0">
              {ACTIVE_TRACKS.length} ta yo'nalish bo'yicha suhbat tasklari — o'zingiznikini tanlang.
            </p>
            <ul className="flex flex-wrap gap-2">
              {ACTIVE_TRACKS.map((t) => (
                <li key={t}>
                  <Link
                    to={`/tasks?track=${encodeURIComponent(t)}`}
                    className="h-10 px-4 inline-flex items-center rounded-full bg-paper border border-line text-[14.5px] font-medium text-ink hover:border-brand/50 hover:bg-brand-tint hover:text-brand hover:-translate-y-0.5 transition-all duration-200"
                  >
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* QANDAY ISHLAYDI */}
      <section id="how" className="scroll-mt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 self-start">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Jarayon</span>
            <h2 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05] text-ink">Qanday ishlaydi</h2>
            <p className="mt-5 text-lg text-ink-2 leading-relaxed max-w-md">
              Suhbatdagi kabi: masala, vaqt, kod va savollar. Birinchi taskni boshlash uchun bir necha daqiqa yetadi.
            </p>
          </Reveal>
          <ol className="flex flex-col gap-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 75}>
                <li className="grid grid-cols-[3.25rem_1fr] sm:grid-cols-[4rem_1fr] gap-3 p-6 sm:p-7 rounded-[22px] bg-surface border border-line/80 apple-shadow card-hover">
                  <span className="w-10 h-10 rounded-2xl bg-brand-tint text-brand flex items-center justify-center text-lg font-extrabold tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold tracking-[-0.02em] text-ink">{s.title}</h3>
                    <p className="mt-2 text-base leading-relaxed text-ink-2 max-w-xl">{s.text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* NEGA AMALIYOT */}
      <section className="bg-mist/70 border-y border-line/80">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
          <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
            <Reveal>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Natija</span>
              <h2 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05] text-balance text-ink">
                Suhbatchi kodni emas, uni tushunganingizni tekshiradi.
              </h2>
              <div className="mt-10 flex flex-col gap-7">
                {VALUES.map((v, i) => (
                  <div key={v.title} className="reveal-item max-w-lg pl-4 border-l-2 border-brand/30" style={{ "--d": `${150 + i * 110}ms` } as React.CSSProperties}>
                    <h3 className="text-lg font-bold tracking-[-0.015em] text-ink">{v.title}</h3>
                    <p className="mt-1.5 text-[15.5px] text-ink-2 leading-relaxed">{v.text}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={120}>
              <TestRunDemo />
            </Reveal>
          </div>
        </div>
      </section>

      {/* NARXLAR */}
      <section id="pricing" className="scroll-mt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
          <Reveal>
            <div className="max-w-2xl mb-14">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Tariflar</span>
              <h2 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05] text-ink">Narxlar</h2>
              <p className="mt-5 text-lg text-ink-2 leading-relaxed">
                Bepul boshlang: 10 ta suhbat taski va 14 kunlik challenge bepul. Ko'proq task va mentor review kerak bo'lganda tarifni oshirasiz.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <PlansGrid />
          </Reveal>
        </div>
      </section>

      {/* MENTORLAR */}
      <section className="border-t border-line/80 bg-surface">
        <Reveal>
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-ink">Tajribali dasturchimisiz?</h2>
              <p className="mt-2 text-ink-2 max-w-xl">
                Mentor bo'ling: juniorlarni suhbatga tayyorlang, kod review qiling va har bir tekshiruv uchun daromad oling.
              </p>
            </div>
            <Link
              to="/mentors"
              className="h-12 px-6 inline-flex items-center justify-center rounded-full border border-line bg-paper text-ink font-semibold hover:border-brand hover:text-brand hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 shrink-0"
            >
              Mentor bo'lish
            </Link>
          </div>
        </Reveal>
      </section>

      {/* YAKUNIY CTA */}
      <section className="py-12 sm:py-16 px-5 sm:px-8">
        <Reveal>
          <div className="max-w-6xl mx-auto rounded-[32px] brand-gradient text-white px-7 sm:px-14 py-16 sm:py-20 relative overflow-hidden shadow-[0_30px_80px_-25px_rgba(37, 99, 235,0.5)] flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/12 blur-3xl" />
            <h2 className="relative z-10 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.045em] leading-[1.03] max-w-2xl text-balance">
              Keyingi suhbatga bugundan tayyorlaning.
            </h2>
            <Link
              to="/register"
              className="relative z-10 h-14 px-8 inline-flex items-center justify-center rounded-full bg-white text-brand-700 text-base font-semibold hover:bg-white/95 hover:-translate-y-0.5 shadow-lg active:scale-[0.98] transition-all duration-200 shrink-0"
            >
              Bepul ro'yxatdan o'tish
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
