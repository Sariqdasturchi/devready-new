import { useEffect, useState } from "react";
import {
  HiOutlineAcademicCap,
  HiOutlineBanknotes,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClock,
  HiOutlineCodeBracket,
  HiOutlineEye,
  HiOutlineUserGroup,
} from "react-icons/hi2";
import { ACTIVE_TRACKS, SUPPORT_USERNAME } from "../../lib/constants";
import { mentorTermsApi, type MentorTerms } from "../../api/api";
import { formatPrice } from "../../lib/format";
import Reveal from "../../components/Reveal";
import Seo from "../../components/Seo";
import { breadcrumbs } from "../../lib/seo";
import { cx } from "../../components/ui";

/** Server javob bermaguncha ko'rsatiladigan standart shartlar (backend payoutSettings DEFAULTS bilan bir xil) */
const FALLBACK: MentorTerms = { rates: { oson: 4000, orta: 7000, qiyin: 12000 }, slaHours: 48, payoutDay: 5, minPayout: 50000, bonusPct: 10 };

const ROLE = [
  {
    icon: HiOutlineCodeBracket,
    title: "Suhbatchi ko'zi bilan review",
    text: "Talaba AI'siz yozgan yechimni ochasiz: kod, test natijalari va yozish tarixi bir joyda. Ball qo'yasiz va jamoadagi hamkasbdek izoh yozasiz.",
  },
  {
    icon: HiOutlineChatBubbleLeftRight,
    title: "Tushuntirishni baholaysiz",
    text: "\"Kodingni tushuntir\" bosqichidagi javoblarni ko'rasiz. Talaba kodni o'zi yozib, tushunganmi — suhbatdagidek shuni tekshirasiz.",
  },
  {
    icon: HiOutlineEye,
    title: "Halollik signallari ko'rinadi",
    text: "Nusxa qo'yish urinishlari, tab almashtirishlar va yozish davomiyligi review oynasida ko'rsatiladi. Ko'chirilgan ishni taxmin qilish shart emas.",
  },
  {
    icon: HiOutlineClock,
    title: "O'z vaqtingizda ishlaysiz",
    text: "Band bo'lsangiz, kabinetda \"band\" holatini yoqasiz — yangi tekshiruvlar sizga kelmaydi. Haftasiga bir necha soat yetarli.",
  },
];

const REQUIREMENTS = [
  "Kamida 1,5–2 yillik tijorat tajribasi (middle yoki undan yuqori)",
  "Yo'nalishingiz bo'yicha junior suhbatlarini o'tkazgan yoki o'tgan bo'lish",
  "O'zbek tilida qisqa va aniq izoh yoza olish",
  "Haftasiga kamida 3 soat vaqt",
];

const STEPS = [
  { title: "Ariza", text: "Telegram orqali tajribangiz, yo'nalishingiz va GitHub yoki portfoliongizni yuboring. 1–2 kun ichida javob beramiz." },
  { title: "Sinov review", text: "Bitta haqiqiy talaba yechimini birga ko'rib chiqamiz: izoh uslubi va baholash mezonlarini kelishib olamiz." },
  { title: "Kabinet va shartnoma", text: "Mentor kabineti ochiladi, onlayn shartnomani tasdiqlaysiz. Kirish — telefon raqam va Telegram kod orqali." },
  { title: "Birinchi tekshiruvlar", text: "Yo'nalishingizdagi yechimlar kela boshlaydi. Har bir tekshiruv daromadi kabinetda darhol ko'rinadi." },
];

const FAQ = [
  { q: "Bitta tekshiruv qancha vaqt oladi?", a: "Odatda 10–20 daqiqa: testlar natijasi va AI tahlili tayyor turadi, siz asosiy e'tiborni kod sifati va tushuntirishga qaratasiz." },
  { q: "Talaba bilan alohida gaplashishim kerakmi?", a: "Yo'q. Barcha muloqot izoh orqali bo'ladi. Xohlasangiz, kuchli talabalarni o'zingiz jamoangizga taklif qilishingiz mumkin." },
  { q: "To'lov qanday o'tkaziladi?", a: "Har bir tekshiruv summasi kabinetdagi \"Daromad\" bo'limida yig'iladi va oyiga bir marta kartangizga o'tkaziladi." },
  { q: "Ish o'rnim bilan to'qnash kelmaydimi?", a: "DevReady'da mentorlik — erkin jadvaldagi qo'shimcha ish. Bandlik va tekshiruvlar sonini o'zingiz boshqarasiz." },
];

function Earnings({ terms }: { terms: MentorTerms }) {
  const [perWeek, setPerWeek] = useState(15);
  // O'rtacha aralash: 40% oson, 45% o'rta, 15% qiyin
  const avg = terms.rates.oson * 0.4 + terms.rates.orta * 0.45 + terms.rates.qiyin * 0.15;
  const monthly = Math.round((avg * perWeek * 4.3) / 1000) * 1000;
  const hours = Math.round((perWeek * 15) / 60);
  return (
    <div className="rounded-[24px] border border-line/80 bg-surface p-6 sm:p-7 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[14px] font-semibold text-ink">Oylik daromad kalkulyatori</p>
        <span className="text-[12px] text-muted">taxminiy</span>
      </div>
      <label className="mt-6 block">
        <span className="flex items-baseline justify-between text-[14px] text-ink-2">
          Haftasiga tekshiruvlar <b className="text-ink tabular-nums text-lg">{perWeek} ta</b>
        </span>
        <input
          type="range"
          min={5}
          max={40}
          step={1}
          value={perWeek}
          onChange={(e) => setPerWeek(Number(e.target.value))}
          className="mt-3 w-full accent-[var(--color-brand)] cursor-pointer"
          aria-label="Haftasiga tekshiruvlar soni"
        />
      </label>
      <p className="mt-6 text-[44px] leading-none font-extrabold tracking-[-0.04em] text-ink tabular-nums">{formatPrice(monthly).replace(" so'm", "")}</p>
      <p className="mt-1.5 text-[14px] text-muted">
        so'm / oy · haftasiga taxminan {hours} soat
        {terms.bonusPct > 0 ? ` · sifat bonusi bilan +${terms.bonusPct}% gacha` : ""}
      </p>
    </div>
  );
}

/** Review qanday ko'rinishini ko'rsatuvchi statik namuna */
function ReviewPreview() {
  const rows = [
    { label: "Talablar", v: 34, max: 40 },
    { label: "Ishlashi", v: 22, max: 25 },
    { label: "Kod sifati", v: 15, max: 20 },
    { label: "Tushuntirish", v: 9, max: 15 },
  ];
  return (
    <div className="rounded-[24px] border border-line/80 bg-surface p-6 sm:p-7 shadow-lift">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Frontend · debounce</p>
          <p className="mt-1 text-[17px] font-bold text-ink">Yechim tekshiruvi</p>
        </div>
        <span className="text-3xl font-extrabold tracking-tight text-brand tabular-nums">80</span>
      </div>
      <div className="mt-5 flex flex-col gap-3">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="flex justify-between text-[13px] text-ink-2">
              <span>{r.label}</span>
              <span className="tabular-nums text-muted">
                {r.v}/{r.max}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-mist overflow-hidden">
              <div className="h-full rounded-full bg-brand" style={{ width: `${(r.v / r.max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2 text-[12px]">
        <span className="px-2.5 h-7 inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Paste urinishi: 0</span>
        <span className="px-2.5 h-7 inline-flex items-center rounded-full bg-mist text-ink-2">Tab almashtirish: 1</span>
        <span className="px-2.5 h-7 inline-flex items-center rounded-full bg-mist text-ink-2">Yozish: 14 daqiqa</span>
      </div>
      <p className="mt-5 rounded-2xl bg-mist px-4 py-3 text-[14px] leading-relaxed text-ink-2">
        <b className="text-ink">Mentor izohi:</b> clearTimeout to'g'ri, lekin <code className="font-mono text-[13px]">this</code> yo'qoladi — arrow funksiya o'rniga{" "}
        <code className="font-mono text-[13px]">fn.apply(this, args)</code>. Suhbatda buni albatta so'rashadi.
      </p>
    </div>
  );
}

export default function BecomeMentor() {
  const apply = `https://t.me/${SUPPORT_USERNAME}`;
  const [terms, setTerms] = useState<MentorTerms>(FALLBACK);
  useEffect(() => {
    mentorTermsApi
      .get()
      .then((t) => t?.rates && setTerms(t))
      .catch(() => undefined);
  }, []);

  return (
    <main>
      <Seo
        title="Mentor bo'lish"
        description="Tajribali dasturchimisiz? DevReady'da mentor bo'ling: juniorlarni texnik suhbatga tayyorlang, kod review qiling va har bir tekshiruv uchun daromad oling."
        jsonLd={breadcrumbs([
          { name: "Bosh sahifa", path: "/" },
          { name: "Mentor bo'lish", path: "/mentors" },
        ])}
      />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 dot-grid [mask-image:radial-gradient(ellipse_70%_60%_at_30%_30%,#000_30%,transparent_75%)]" aria-hidden />
        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-14 items-center">
          <div className="rise">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Mentorlar uchun</span>
            <h1 className="mt-4 text-5xl sm:text-6xl lg:text-[68px] font-extrabold tracking-[-0.045em] leading-[1.02] text-ink text-balance">
              Juniorlarni suhbatga tayyorlang. <span className="tone-2">Har bir review uchun daromad oling.</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-ink-2 max-w-xl leading-relaxed">
              DevReady talabalari suhbat tasklarini AI'siz yechib, kodini tushuntiradi. Siz esa haqiqiy suhbatchi kabi baholaysiz — bo'sh vaqtingizda, onlayn.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <a
                href={apply}
                target="_blank"
                rel="noreferrer"
                className="h-[52px] px-7 inline-flex items-center justify-center rounded-full brand-gradient text-white font-semibold hover:opacity-95 hover:-translate-y-0.5 transition-all"
              >
                Telegram orqali ariza yuborish
              </a>
              <a
                href="#daromad"
                className="h-[52px] px-7 inline-flex items-center justify-center rounded-full border border-line bg-surface text-ink font-semibold hover:border-brand/40 hover:-translate-y-0.5 transition-all"
              >
                Qancha ishlash mumkin?
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-muted">
              <li>Yo'nalishlar: {ACTIVE_TRACKS.join(", ")}</li>
              <li>To'lov har oy, kartaga</li>
            </ul>
          </div>
          <div className="rise lg:pl-6" style={{ animationDelay: "120ms" }}>
            <div className="float">
              <ReviewPreview />
            </div>
          </div>
        </div>
      </section>

      {/* NIMA QILASIZ */}
      <section className="border-t border-line/80 bg-surface">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
          <Reveal>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05] text-ink max-w-2xl">Mentor nima qiladi</h2>
          </Reveal>
          <div className="mt-12 grid sm:grid-cols-2 gap-4">
            {ROLE.map((r, i) => (
              <Reveal key={r.title} delay={i * 80}>
                <div className="h-full rounded-[22px] border border-line/80 bg-paper p-6 sm:p-7 lift">
                  <span className="w-11 h-11 rounded-2xl bg-brand-tint text-brand flex items-center justify-center">
                    <r.icon size={22} />
                  </span>
                  <h3 className="mt-5 text-xl font-bold tracking-[-0.02em] text-ink">{r.title}</h3>
                  <p className="mt-2.5 text-[16px] text-ink-2 leading-relaxed">{r.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* DAROMAD */}
      <section id="daromad" className="border-t border-line/80 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-[1fr_1fr] gap-12 lg:gap-16 items-start">
          <Reveal>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">Daromad</span>
            <h2 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05] text-ink">Har bir tekshiruv uchun to'lov</h2>
            <p className="mt-5 text-lg text-ink-2 leading-relaxed">Summa task qiyinligiga qarab belgilanadi va oyiga bir marta kartangizga o'tkaziladi.</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {(["oson", "orta", "qiyin"] as const).map((d) => (
                <div key={d} className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
                  <p className="text-[13px] text-muted">{d === "oson" ? "Oson task" : d === "orta" ? "O'rta task" : "Qiyin task"}</p>
                  <p className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-ink tabular-nums">{formatPrice(terms.rates[d]).replace(" so'm", "")}</p>
                  <p className="text-[12px] text-muted">so'm</p>
                </div>
              ))}
            </div>
            <ul className="mt-7 flex flex-col gap-2.5 text-[16px] text-ink-2 leading-relaxed">
              <li className="flex gap-3">
                <HiOutlineClock className="mt-1 shrink-0 text-brand" /> Tekshiruv {terms.slaHours} soat ichida bajarilsa — to'liq summa.
              </li>
              <li className="flex gap-3">
                <HiOutlineBanknotes className="mt-1 shrink-0 text-brand" /> To'lov har oyning {terms.payoutDay}-sanasida, {formatPrice(terms.minPayout)} dan boshlab.
              </li>
              {terms.bonusPct > 0 && (
                <li className="flex gap-3">
                  <HiOutlineAcademicCap className="mt-1 shrink-0 text-brand" /> Talabalar izohingizni foydali deb baholasa — +{terms.bonusPct}% sifat bonusi.
                </li>
              )}
              <li className="flex gap-3">
                <HiOutlineUserGroup className="mt-1 shrink-0 text-brand" /> Kuchli talabalarni birinchi bo'lib ko'rasiz — jamoangiz uchun kadr topishning qisqa yo'li.
              </li>
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <Earnings terms={terms} />
          </Reveal>
        </div>
      </section>

      {/* TALABLAR + JARAYON */}
      <section className="bg-brand-tint">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-20">
          <Reveal>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05] text-ink">Kimni kutamiz</h2>
            <ul className="mt-8 flex flex-col gap-3.5">
              {REQUIREMENTS.map((r) => (
                <li key={r} className="flex gap-3 text-[16px] text-ink-2 leading-relaxed">
                  <svg viewBox="0 0 16 16" className="w-4 h-4 mt-1.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                  {r}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink">Qabul qanday o'tadi</h2>
            <ol className="mt-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-2 py-6 border-t border-brand/20 last:border-b">
                  <span className="text-2xl font-extrabold text-brand tabular-nums">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-bold text-ink">{s.title}</h3>
                    <p className="mt-1.5 text-ink-2 leading-relaxed">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* SAVOLLAR */}
      <section className="border-t border-line/80">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-20">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.04em] text-ink">Ko'p beriladigan savollar</h2>
          <div className="flex flex-col">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0} className={cx("group border-t border-line py-5", i === FAQ.length - 1 && "border-b")}>
                <summary className="flex items-center justify-between gap-6 cursor-pointer list-none text-lg font-semibold text-ink">
                  {f.q}
                  <span className="w-8 h-8 shrink-0 rounded-full border border-line bg-surface flex items-center justify-center transition-transform group-open:rotate-45" aria-hidden>
                    <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M6 1v10M1 6h10" />
                    </svg>
                  </span>
                </summary>
                <p className="mt-3 text-[16.5px] leading-relaxed text-ink-2 max-w-2xl">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 sm:py-16 px-5 sm:px-8">
        <Reveal>
          <div className="max-w-6xl mx-auto rounded-[32px] brand-gradient text-white px-7 sm:px-14 py-14 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.045em] leading-[1.05] max-w-xl text-balance">Tajribangiz kimningdir birinchi ishiga aylansin.</h2>
              <p className="mt-3 text-white/80">Ariza 2 daqiqa oladi. Savollar bo'lsa — @{SUPPORT_USERNAME}</p>
            </div>
            <a
              href={apply}
              target="_blank"
              rel="noreferrer"
              className="h-14 px-8 inline-flex items-center justify-center rounded-full bg-white text-brand-700 font-semibold hover:-translate-y-0.5 transition-all shrink-0"
            >
              Ariza yuborish
            </a>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
