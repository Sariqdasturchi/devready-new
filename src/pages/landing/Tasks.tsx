import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { HiOutlineClock } from "react-icons/hi2";
import { errorMessage, taskApi } from "../../api/api";
import type { Difficulty, Task } from "../../types/type";
import { DIFFICULTY, TRACKS } from "../../lib/constants";
import { formatDuration, taskMinutes } from "../../lib/format";
import { DifficultyMeter, StackIcon, TaskDemoMedia } from "../../components/task/TaskVisual";
import { TASK_KINDS, taskKind } from "../../lib/taskKind";
import { setTryReturn, track, trackVisit } from "../../lib/track";
import { stackLabel } from "../../components/sandbox/kinds";
import { ErrorState, Modal, PageLoader, Pagination, cx } from "../../components/ui";
import Seo from "../../components/Seo";
import { TaskRequirements, TaskText } from "../../components/TaskText";

/**
 * Ochiq tasklar katalogi: ro'yxatdan o'tmasdan ko'rish va kod yoziladigan tasklarni brauzerda sinab ko'rish.
 * Ro'yxatdan o'tish faqat yechimni tekshiruvga yuborishda so'raladi.
 */
const PAGE_SIZE = 9;

export default function PublicTasks() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<Task | null>(null);
  const active = params.get("track") || "";
  const level = (params.get("level") || "") as Difficulty | "";
  const page = Math.max(1, Number(params.get("page")) || 1);

  useEffect(() => {
    trackVisit();
    track("catalog_view");
    taskApi
      .publicList()
      .then(setTasks)
      .catch((e) => setError(errorMessage(e, "Tasklarni yuklab bo'lmadi")));
  }, []);

  // Batafsil oynasi: ?open=<id> (masalan, dizayn tasklari sinov sahifasidan qaytganda)
  useEffect(() => {
    const id = params.get("open");
    if (id && tasks) setOpen(tasks.find((t) => t._id === id) || null);
  }, [params, tasks]);

  const tracks = useMemo(() => TRACKS.filter((t) => tasks?.some((x) => x.track === t)), [tasks]);
  // Tartib serverdan keladi: Frontend birinchi, keyin "Boshlang'ich" va oson tasklar
  const visible = useMemo(
    () => (tasks || []).filter((t) => (!active || t.track === active) && (!level || t.difficulty === level)),
    [tasks, active, level],
  );

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const goPage = (p: number) => {
    const next = new URLSearchParams(params);
    if (p > 1) next.set("page", String(p));
    else next.delete("page");
    setParams(next);
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const setParam = (key: "track" | "level", v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(key, v);
    else next.delete(key);
    next.delete("open");
    next.delete("page");
    setParams(next, { replace: true });
  };
  const setTrack = (t: string) => setParam("track", t);

  const startWithAccount = (t: Task) => {
    setTryReturn(t._id, t.track);
    navigate("/register");
  };

  return (
    <main>
      <Seo
        title="Suhbat tasklari — ro'yxatdan o'tmasdan sinab ko'ring"
        description="Frontend, Backend (JavaScript, TypeScript, Python), Fullstack va SQL bo'yicha suhbat topshiriqlari. Kod brauzerda ishlaydi va avtomatik testlanadi — hech narsa o'rnatish shart emas."
      />
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-10">
        <h1 className="text-[40px] sm:text-6xl font-extrabold tracking-[-0.045em] leading-[1.03] text-ink max-w-3xl text-balance">
          Suhbat tasklarini hoziroq sinab ko'ring.
        </h1>
        <p className="mt-5 text-lg text-ink-2 max-w-2xl leading-relaxed">
          Junior intervyularda beriladigan masalalar. Taskni oching, AI'siz kod yozing va testlarni ishga tushiring — hammasi brauzerda. Natija yoqsa, ro'yxatdan o'tib
          kodingizni tushuntirasiz va mentor yoki AI bahosini olasiz.
        </p>
      </section>

      <section id="katalog" className="max-w-6xl mx-auto px-5 sm:px-8 pb-24 scroll-mt-24">
        <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Yo'nalish">
          {["", ...tracks].map((t) => (
            <button
              key={t || "all"}
              type="button"
              role="tab"
              aria-selected={active === t}
              onClick={() => setTrack(t)}
              className={cx(
                "h-10 px-4 rounded-full text-[15px] font-medium cursor-pointer border transition-colors",
                active === t ? "bg-ink text-paper border-ink" : "bg-surface text-ink border-line hover:border-ink",
              )}
            >
              {t || "Hammasi"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 -mt-4 mb-8" role="group" aria-label="Qiyinlik">
          <span className="text-[14px] text-muted mr-1">Qiyinlik:</span>
          {(["", "oson", "orta", "qiyin"] as const).map((d) => (
            <button
              key={d || "any"}
              type="button"
              aria-pressed={level === d}
              onClick={() => setParam("level", d)}
              className={cx(
                "h-8 px-3 rounded-full text-[14px] cursor-pointer border transition-colors",
                level === d ? "bg-ink text-paper border-ink" : "bg-surface text-ink-2 border-line hover:border-ink",
              )}
            >
              {d ? DIFFICULTY[d].label : "Har qanday"}
            </button>
          ))}
        </div>

        {error ? (
          <ErrorState message={error} />
        ) : !tasks ? (
          <PageLoader />
        ) : (
          <>
          <p className="mb-4 text-[13px] text-muted tabular-nums">
            {visible.length} ta task{pages > 1 ? ` · ${current}/${pages}-sahifa` : ""}
          </p>
          <ul key={`${active}-${level}-${current}`} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shown.map((t) => {
              const code = !!t.sandbox?.enabled;
              return (
                <li key={t._id} className="group flex flex-col gap-4 rounded-[22px] border border-line/80 bg-surface shadow-soft lift p-5">
                  {t.demo?.url && <TaskDemoMedia demo={t.demo} compact className="-mx-1 -mt-1" />}
                  <div className="flex items-start gap-3">
                    <StackIcon task={t} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted truncate">
                        {t.tags?.includes("Boshlang'ich") ? <span className="text-brand">Boshlang'ich · </span> : taskKind(t.tags) ? <span className="text-brand">{TASK_KINDS[taskKind(t.tags)!]} · </span> : null}
                        {t.track}
                      </p>
                      <h2 className="mt-1 text-[16.5px] font-bold tracking-[-0.015em] text-ink leading-snug group-hover:text-brand transition-colors">{t.title}</h2>
                    </div>
                    <span className="shrink-0 inline-flex items-center h-7 px-2.5 rounded-full bg-mist text-[12px] font-bold text-ink-2 tabular-nums">{t.xp} XP</span>
                  </div>
                  <p className="-mt-1 text-[14px] text-ink-2 leading-relaxed line-clamp-3">{t.description}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-muted">
                    <DifficultyMeter difficulty={t.difficulty} />
                    <span className="inline-flex items-center gap-1">
                      <HiOutlineClock size={14} /> {formatDuration(taskMinutes(t))}
                    </span>
                    <span className="truncate">{code ? stackLabel(t.sandbox) : t.deliverable === "design" ? "Figma + maket" : "GitHub"}</span>
                  </div>
                  <div className="mt-auto pt-4 border-t border-line/80 flex gap-2">
                    {code ? (
                      <Link
                        to={`/try/${t._id}`}
                        className="h-10 px-4 flex-1 inline-flex items-center justify-center rounded-full bg-brand text-white text-sm font-semibold hover:bg-brand-deep transition-colors"
                      >
                        Sinab ko'rish
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setOpen(t)}
                        className="h-10 px-4 flex-1 inline-flex items-center justify-center rounded-full border border-line text-sm font-semibold text-ink hover:border-ink cursor-pointer"
                      >
                        Shartlarni ko'rish
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {!visible.length && <p className="py-16 text-center text-muted">Bu filtr bo'yicha task yo'q.</p>}
          <Pagination page={current} pages={pages} onChange={goPage} className="mt-10" />
          </>
        )}
      </section>

      {open && (
        <Modal
          open
          onClose={() => setOpen(null)}
          title={open.title}
          footer={
            <button
              type="button"
              onClick={() => startWithAccount(open)}
              className="h-11 px-6 rounded-full bg-brand text-white text-sm font-semibold hover:bg-brand-deep cursor-pointer"
            >
              Ro'yxatdan o'tib bajarish
            </button>
          }
        >
          <TaskBriefView id={open._id} fallback={open} />
        </Modal>
      )}
    </main>
  );
}

/** Dizayn/repo tasklari uchun to'liq shartlar */
function TaskBriefView({ id, fallback }: { id: string; fallback: Task }) {
  const [task, setTask] = useState<Task>(fallback);
  useEffect(() => {
    taskApi
      .publicGet(id)
      .then(setTask)
      .catch(() => undefined);
  }, [id]);
  return (
    <div className="flex flex-col gap-4 text-[14px] text-ink-2 leading-relaxed">
      {task.demo?.url && <TaskDemoMedia demo={task.demo} />}
      <TaskText description={task.description} content={task.content} />
      <TaskRequirements items={task.requirements} className="pt-4 border-t border-line" />
      <p className="text-[13px] text-muted">
        {task.deliverable === "design"
          ? "Dizaynni Figma'da chizasiz va maket rasmlarini yuklaysiz — AI yoki mentor baholaydi."
          : "Yechimni GitHub'ga yuklaysiz — AI yoki mentor baholaydi."}
      </p>
    </div>
  );
}
