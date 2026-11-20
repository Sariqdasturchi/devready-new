import { useState } from "react";
import { HiOutlineArrowTopRightOnSquare, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import type { Task } from "../types/type";
import { DIFFICULTY, TRACKS } from "../lib/constants";
import { formatDuration, taskMinutes } from "../lib/format";
import { DifficultyMeter, StackIcon, TaskDemoMedia } from "./task/TaskVisual";
import { Badge, Card, EmptyState, Input, Modal, Select } from "./ui";
import { stackLabel, testCount } from "./sandbox/kinds";
import { TaskRequirements, TaskText } from "./TaskText";
import TaskKindTag from "./TaskKindTag";

/** Tasklarni filtrlash/qidirish (mentor — faqat ko'rish) */
// eslint-disable-next-line react-refresh/only-export-components
export function useTaskFilters(tasks: Task[]) {
  const [search, setSearch] = useState("");
  const [track, setTrack] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const visible = tasks.filter(
    (t) => (!track || t.track === track) && (!difficulty || t.difficulty === difficulty) && t.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const filters = (
    <div className="flex flex-col sm:flex-row gap-2">
      <div className="relative flex-1">
        <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Qidirish..." className="pl-9" />
      </div>
      <Select value={track} onChange={(e) => setTrack(e.target.value)} className="sm:w-44">
        <option value="">Barcha yo'nalishlar</option>
        {TRACKS.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </Select>
      <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="sm:w-36">
        <option value="">Qiyinlik</option>
        {Object.entries(DIFFICULTY).map(([k, v]) => (
          <option key={k} value={k}>
            {v.label}
          </option>
        ))}
      </Select>
    </div>
  );
  return { visible, filters };
}

export function TaskViewModal({ task, onClose }: { task: Task | null; onClose: () => void }) {
  if (!task) return null;
  const diff = DIFFICULTY[task.difficulty] || DIFFICULTY.oson;
  return (
    <Modal open onClose={onClose} title={task.title} size="lg">
      <div className="flex flex-col gap-4 text-sm">
        <div className="flex flex-wrap gap-2">
          <TaskKindTag tags={task.tags} />
          <Badge>{task.track}</Badge>
          <span className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${diff.className}`}>{diff.label}</span>
          <Badge tone="warning">{task.xp} XP</Badge>
          <Badge tone="info">{formatDuration(taskMinutes(task))}</Badge>
          {task.sandbox?.enabled && <Badge tone="violet">Kod muhiti · {stackLabel(task.sandbox)} · {testCount(task.sandbox)} test</Badge>}
          {!task.sandbox?.enabled && task.deliverable === "design" && <Badge tone="violet">Dizayn · Figma</Badge>}
          {!task.isActive && <Badge tone="danger">Nofaol</Badge>}
        </div>
        {task.demo?.url && <TaskDemoMedia demo={task.demo} />}
        <TaskText description={task.description} content={task.content} />
        <TaskRequirements items={task.requirements} className="pt-4 border-t border-line" />
        {[...(task.designTemplates || []), ...(task.exampleLink ? [{ title: "Namuna", url: task.exampleLink }] : [])].map((t, i) => (
          <a key={i} href={t.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-brand hover:underline">
            {t.title} <HiOutlineArrowTopRightOnSquare />
          </a>
        ))}
      </div>
    </Modal>
  );
}

export function TaskTile({ task, onClick, footer }: { task: Task; onClick: () => void; footer?: React.ReactNode }) {
  return (
    <Card className="group p-5 flex flex-col gap-3 lift">
      <button type="button" onClick={onClick} className="text-left flex flex-col gap-3 cursor-pointer flex-1">
        {task.demo?.url && <TaskDemoMedia demo={task.demo} compact />}
        <div className="flex items-start gap-3">
          <StackIcon task={task} size={40} />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted truncate">
              {task.track}
              {task.challengeDay ? ` · Challenge ${task.challengeDay}-kun` : ""}
            </p>
            <p className="mt-0.5 text-sm font-bold text-ink line-clamp-2 group-hover:text-brand transition-colors">{task.title}</p>
          </div>
          {!task.isActive && <Badge tone="danger">Nofaol</Badge>}
        </div>
        <p className="text-xs text-muted line-clamp-2">{task.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
          <DifficultyMeter difficulty={task.difficulty} />
          <span>{task.xp} XP</span>
          <span>{formatDuration(taskMinutes(task))}</span>
          {task.submissionsCount !== undefined && <span>{task.submissionsCount} urinish, {task.approvedCount} qabul</span>}
        </div>
      </button>
      {footer}
    </Card>
  );
}

export function TasksEmpty() {
  return <EmptyState title="Tasklar topilmadi" />;
}
