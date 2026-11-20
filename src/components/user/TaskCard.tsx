import { Link } from "react-router-dom";
import { HiOutlineArrowRight, HiOutlineClock, HiOutlineSparkles } from "react-icons/hi2";
import type { UserTask } from "../../types/type";
import { formatDuration, taskMinutes } from "../../lib/format";
import { TASK_KINDS, taskKind } from "../../lib/taskKind";
import { stackLabel } from "../sandbox/kinds";
import { DifficultyMeter, StackIcon, TaskDemoMedia, TaskStatusLine } from "../task/TaskVisual";
import { cx } from "../ui";

export type TaskType = UserTask;

const ACTION: Partial<Record<UserTask["status"], string>> = {
  not_started: "Boshlash",
  in_progress: "Davom ettirish",
  explaining: "Javob yozish",
  approved: "Natija",
  rejected: "Qayta urinish",
  expired: "Qayta boshlash",
};

/**
 * Vazifa kartasi: stek ikonkasi, tur va yo'nalish, qiyinlik o'lchagichi; holat — pastki qatorda ikonka bilan
 * (bajarilayotganda qolgan vaqt chizig'i). Namuna (GIF/video) bo'lsa — kartaning tepasida.
 */
export function TaskCard({ task }: { task: UserTask }) {
  const kind = taskKind(task.tags);
  const active = task.status === "in_progress" || task.status === "explaining";
  return (
    <Link
      to={`/dashboard/tasks/${task._id}`}
      className={cx(
        "group relative rounded-[22px] border bg-surface shadow-soft lift p-5 flex flex-col gap-4",
        active ? "border-brand/40 ring-4 ring-brand/[0.06]" : "border-line/80",
      )}
    >
      {task.demo?.url && <TaskDemoMedia demo={task.demo} compact className="-mx-1 -mt-1" />}

      <div className="flex items-start gap-3">
        <StackIcon task={task} />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted truncate">
            {kind ? <span className={kind === "interview" ? "text-brand" : undefined}>{TASK_KINDS[kind]}</span> : null}
            {kind ? " · " : ""}
            {task.track}
          </p>
          <h3 className="mt-1 text-[16px] font-bold tracking-[-0.015em] text-ink leading-snug line-clamp-2 group-hover:text-brand transition-colors">{task.title}</h3>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-mist text-[12px] font-bold text-ink-2 tabular-nums">
          <HiOutlineSparkles size={13} className="text-brand" /> {task.status === "approved" ? `+${task.earnedXP}` : task.xp}
        </span>
      </div>

      <p className="text-[13.5px] text-muted leading-relaxed line-clamp-2 -mt-1">{task.description}</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-muted">
        <DifficultyMeter difficulty={task.difficulty} />
        <span className="inline-flex items-center gap-1">
          <HiOutlineClock size={14} /> {formatDuration(taskMinutes(task))}
        </span>
        {task.sandbox?.enabled && <span className="truncate">{stackLabel(task.sandbox)}</span>}
      </div>

      <div className="mt-auto pt-4 border-t border-line/80 flex items-center justify-between gap-3">
        <TaskStatusLine task={task} />
        <span className="shrink-0 inline-flex items-center gap-1 text-[13px] font-semibold text-ink-2 group-hover:text-brand transition-colors">
          {ACTION[task.status] || "Ochish"}
          <HiOutlineArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export default TaskCard;
